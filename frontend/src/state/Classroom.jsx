import { openCloudDocument } from './cloudCache.js';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { emptyClassroom, newId, reduceClassroom, STORAGE_KEY, validateClassroom } from './model.js';
import { inspectSnapshot, isClassroomStorageChange, retainClassroomExportAvailability, writeSnapshotIfUnchanged } from './persistence.js';
import { isSameSectionNavigation, runGuardedAction } from './editorSync.js';
import { localClassroom } from '../data/content.js';
import { createDemoClassroom } from '../data/demoClassroom.js';
import { mergeLearningCenter } from './learningCenter.js';
import { classroomFiles } from '../lib/attachmentMetadata.js';
import { deleteLocalFiles, uploadPendingFiles } from '../lib/fileStorage.js';
import { getActiveJoinCode, getCloudScope, isSyncCapable, syncRemoteClassroom, fetchRemoteClassroom, joinClassroomWithCode } from '../lib/api.js';

const Context = createContext(null);
function load(storage = localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const inspected = inspectSnapshot(raw, validateClassroom);
      if (inspected.status === 'valid') {
        return { data: inspected.data, error: '', baselineRaw: raw, recoveryRaw: null, blocked: false, canExportCurrentBackup: true };
      }
      return {
        data: emptyClassroom(),
        error: 'Saved classroom data could not be read. It has not been changed. Export the preserved snapshot or restore a valid backup in Settings.',
        baselineRaw: raw,
        recoveryRaw: raw,
        blocked: true,
        canExportCurrentBackup: false,
      };
    }
    const state = emptyClassroom();
    const legacy = JSON.parse(storage.getItem('opentutor.students') || '[]');
    state.students = (Array.isArray(legacy) ? legacy : []).filter(s => s.nickname && s.grade && /^\d{4}$/.test(s.pin)).map(s => ({ ...s, id: s.id || newId() }));
    state.activeStudentId = state.students[0]?.id || '';
    if (typeof window !== 'undefined' && window.location.hash.includes('demo=1')) {
      const demo = createDemoClassroom();
      const raw = JSON.stringify(demo);
      const saved = writeSnapshotIfUnchanged(storage, STORAGE_KEY, null, raw);
      if (saved.status === 'conflict') return load(storage);
      return { data: demo, error: '', baselineRaw: saved.raw, recoveryRaw: null, blocked: false, canExportCurrentBackup: true };
    }
    return { data: validateClassroom(state), error: '', baselineRaw: null, recoveryRaw: null, blocked: false, canExportCurrentBackup: true };
  } catch {
    let baselineRaw;
    try { baselineRaw = storage.getItem(STORAGE_KEY); } catch { /* Storage access itself is unavailable. */ }
    return { data: emptyClassroom(), error: 'Saved classroom data could not be read or storage is unavailable. Export or restore a valid backup before saving new work.', baselineRaw, recoveryRaw: baselineRaw || null, blocked: true, canExportCurrentBackup: false };
  }
}

export function ClassroomProvider({ children }) {
  const [initial] = useState(load);
  const [data, setData] = useState(initial.data);
  const [error, setError] = useState(initial.error);
  const [recoveryRaw, setRecoveryRaw] = useState(initial.recoveryRaw);
  const [canExportCurrentBackup, setCanExportCurrentBackup] = useState(initial.canExportCurrentBackup);
  const [pendingEdits, setPendingEdits] = useState([]);
  const [remoteSyncStatus, setRemoteSyncStatus] = useState('idle');
  const current = useRef(data);
  const baselineRaw = useRef(initial.baselineRaw);
  const blocked = useRef(initial.blocked);
  const canExportCurrentBackupRef = useRef(initial.canExportCurrentBackup);
  const pendingWork = useRef(new Map());
  const syncTimeoutRef = useRef(null);

  const inFlight = useRef(false);

  async function performRemoteSync() {
    const snapshot = current.current;
    const scope = getCloudScope();
    if (inFlight.current || blocked.current || pendingWork.current.size || !isSyncCapable(snapshot)) return;
    if (snapshot.cloudSave?.scope && snapshot.cloudSave.scope !== scope) return;
    if (!navigator.onLine) { setRemoteSyncStatus('offline'); return; }
    inFlight.current = true;
    const mutationId = snapshot.cloudSave?.pendingId;
    setRemoteSyncStatus('syncing');
    try {
      let remote;
      if (mutationId) {
        await uploadPendingFiles(snapshot, scope);
        if (scope !== getCloudScope()) return;
        const result = await syncRemoteClassroom(snapshot, mutationId);
        if (result?.mutationId !== mutationId || result.status !== 'pushed') throw new Error('The server did not acknowledge this edit.');
        remote = result.classroom;
      } else {
        remote = scope.startsWith('account/') ? await fetchRemoteClassroom() : (await joinClassroomWithCode(getActiveJoinCode())).classroom;
      }
      if (scope !== getCloudScope() || blocked.current || pendingWork.current.size) return;
      const latest = current.current;
      if (latest !== snapshot && (!mutationId || latest.cloudSave?.scope !== scope || latest.updatedAt !== snapshot.updatedAt)) return;
      const acknowledged = openCloudDocument(remote, scope, latest);
      const next = latest === snapshot || latest.cloudSave?.pendingId === mutationId ? acknowledged
        : { ...latest, updatedAt: acknowledged.updatedAt };
      const raw = JSON.stringify(next);
      if (raw !== baselineRaw.current) {
        if (!snapshot.cloudSave && baselineRaw.current) {
          localStorage.setItem(STORAGE_KEY + '.cache.legacy', baselineRaw.current);
        }
        const saved = writeSnapshotIfUnchanged(localStorage, STORAGE_KEY, baselineRaw.current, raw);
        if (saved.status !== 'written') return;
        baselineRaw.current = saved.raw;
        current.current = next;
        setData(next);
      }
      setRemoteSyncStatus(next.cloudSave?.pendingId ? 'syncing' : 'synced');
      if (next.cloudSave?.pendingId) triggerRemoteSync(next);
    } catch (err) {
      if (scope === getCloudScope()) setRemoteSyncStatus(err?.status === 409 ? 'conflict' : err?.isOffline || !navigator.onLine ? 'offline' : 'error');
    } finally {
      inFlight.current = false;
    }
  }

  async function useCloudVersion(snapshot) {
    const scope = getCloudScope();
    const remote = scope.startsWith('account/') ? await fetchRemoteClassroom() : (await joinClassroomWithCode(getActiveJoinCode())).classroom;
    if (getCloudScope() !== scope || current.current !== snapshot || pendingWork.current.size) throw new Error('Your classroom changed. Try again.');
    const next = openCloudDocument(remote, scope, snapshot);
    const saved = writeSnapshotIfUnchanged(localStorage, STORAGE_KEY, baselineRaw.current, JSON.stringify(next));
    if (saved.status !== 'written') throw new Error('Another tab updated your work. Try again.');
    current.current = next;
    baselineRaw.current = saved.raw;
    setData(next);
    setRemoteSyncStatus('synced');
  }

  function triggerRemoteSync(classroomData) {
    if (!isSyncCapable(classroomData)) { setRemoteSyncStatus('local'); return; }
    clearTimeout(syncTimeoutRef.current);
    setRemoteSyncStatus(navigator.onLine ? 'syncing' : 'offline');
    syncTimeoutRef.current = setTimeout(performRemoteSync, 500);
  }

  function reconcileRaw(raw) {
    baselineRaw.current = raw;
    if (raw === null) {
      blocked.current = true;
      setRecoveryRaw(null);
      setError('Classroom storage changed or was cleared in another tab. Your current view is preserved. Export it or restore a backup before saving again.');
      return false;
    }
    const inspected = inspectSnapshot(raw, validateClassroom);
    if (inspected.status !== 'valid') {
      const available = retainClassroomExportAvailability(canExportCurrentBackupRef.current, inspected.status);
      canExportCurrentBackupRef.current = available;
      setCanExportCurrentBackup(available);
      blocked.current = true;
      setRecoveryRaw(raw);
      setError('Newer classroom data could not be read. It remains untouched. Export the preserved snapshot or restore a valid backup in Settings.');
      return false;
    }
    current.current = inspected.data;
    canExportCurrentBackupRef.current = true;
    setCanExportCurrentBackup(true);
    setData(inspected.data);
    blocked.current = false;
    setRecoveryRaw(null);
    setError('Classroom data changed in another tab. The latest saved version is loaded; retry any work that was not saved.');
    return true;
  }

  function commit(next, restore = false, changesDocument = true) {
    try {
      if (blocked.current && !restore) throw new Error('Restore a valid backup in Settings before saving new work.');
      let normalized = validateClassroom(next);
      if (isSyncCapable(normalized) && changesDocument) {
        const scope = getCloudScope();
        if (current.current.cloudSave?.scope !== scope) throw new Error('Open your cloud classroom before editing.');
        normalized = { ...normalized, updatedAt: current.current.updatedAt, cloudSave: { scope, pendingId: newId(), writer: normalized.session } };
      }
      const raw = JSON.stringify(normalized);
      const result = writeSnapshotIfUnchanged(localStorage, STORAGE_KEY, baselineRaw.current, raw);
      if (result.status === 'conflict') {
        reconcileRaw(result.actualRaw);
        if (result.actualRaw !== null && inspectSnapshot(result.actualRaw, validateClassroom).status === 'valid') {
          setError('Another tab saved newer work first. The latest version is loaded; your typed work is still here. Retry your save.');
        }
        return false;
      }
      baselineRaw.current = result.raw;
      const retainedFileIds = new Set(classroomFiles(normalized).map(file => file.id));
      const removedFileIds = classroomFiles(current.current).filter(file => !retainedFileIds.has(file.id)).map(file => file.id);
      current.current = normalized;
      setData(normalized);
      blocked.current = false;
      canExportCurrentBackupRef.current = true;
      setCanExportCurrentBackup(true);
      setRecoveryRaw(null);
      setError('');
      if (removedFileIds.length && normalized.settings?.school?.joinCode !== 'DEMO-2026') deleteLocalFiles(removedFileIds).catch(() => { /* Unreferenced blobs can be removed when browser storage is cleared. */ });
      triggerRemoteSync(normalized);
      return true;
    } catch (e) {
      setError(e.message || 'This browser could not save your work. Export a backup and check available storage.');
      return false;
    }
  }

  function dispatch(action) {
    try { return commit(reduceClassroom(current.current, action), false, !['select', 'session'].includes(action.type)); }
    catch (e) { setError(e.message); return false; }
  }

  function restore(value) { return commit(value, true); }
  function loadDemoClassroom() {
    try {
      if (baselineRaw.current && current.current.settings?.school?.joinCode !== 'DEMO-2026') {
        localStorage.setItem(STORAGE_KEY + '.cache.' + (current.current.cloudSave?.scope || 'legacy'), baselineRaw.current);
      }
      return commit(createDemoClassroom(), true);
    }
    catch (e) { setError(e.message); return false; }
  }
  function importLocalClassroom() {
    try {
      if (!localClassroom) throw new Error('No local learning-center import is available.');
      return commit(mergeLearningCenter(current.current, localClassroom));
    } catch (e) { setError(e.message); return false; }
  }
  function syncPendingEdits() {
    setPendingEdits([...pendingWork.current.entries()].map(([id, edit]) => ({ id, ...edit })));
  }
  function markUnsaved(id, unsaved, edit = {}) {
    if (unsaved) pendingWork.current.set(id, { ...pendingWork.current.get(id), ...edit });
    else pendingWork.current.delete(id);
    syncPendingEdits();
  }
  function updatePendingText(id, text) {
    const edit = pendingWork.current.get(id);
    if (edit) markUnsaved(id, true, { ...edit, text });
  }
  function retryPendingEdit(id) {
    const edit = pendingWork.current.get(id);
    if (!edit) return false;
    const action = edit.kind === 'draft'
      ? { type: 'draft', id: edit.taskId, text: edit.text }
      : { type: 'note', id: edit.noteId, text: edit.text };
    const saved = dispatch(action);
    if (saved) markUnsaved(id, false);
    return saved;
  }
  function discardPendingEdit(id) {
    markUnsaved(id, false);
  }
  function dispatchWithPendingGuard(action, message) {
    const succeeded = runGuardedAction({
      pending: pendingWork.current,
      confirm: prompt => window.confirm(prompt),
      run: () => dispatch(action),
      message,
    });
    syncPendingEdits();
    return succeeded;
  }

  useEffect(() => {
    function onStorage(event) {
      if (!isClassroomStorageChange(event, localStorage, STORAGE_KEY)) return;
      reconcileRaw(event.newValue);
    }
    function hasPendingWork() { return pendingWork.current.size > 0; }
    function confirmLeave(message) {
      if (!hasPendingWork()) return true;
      if (!window.confirm(message)) return false;
      pendingWork.current.clear();
      syncPendingEdits();
      return true;
    }
    function onBeforeUnload(event) {
      if (!hasPendingWork()) return;
      event.preventDefault();
      event.returnValue = '';
    }
    function onDocumentClick(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || link.target === '_blank' || link.hasAttribute('download') || link.getAttribute('href') === '#app-main') return;
      let url;
      try { url = new URL(link.href, window.location.href); } catch { return; }
      if (url.href === window.location.href) return;
      if (isSameSectionNavigation(window.location.href, url.href)) return;
      if (url.origin === window.location.origin && !confirmLeave('Some work could not be saved. Leave this page and discard the text still on screen?')) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }
    function onFocusOrVisible() {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        performRemoteSync();
      }
    }

    function onOnline() {
      if (isSyncCapable(current.current)) performRemoteSync();
    }

    // Initial mount sync
    performRemoteSync();

    // Heartbeat: sync every 15 seconds while tab is active to pull work across devices
    const heartbeatTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        performRemoteSync();
      }
    }, 15000);

    window.addEventListener('storage', onStorage);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('online', onOnline);
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    document.addEventListener('click', onDocumentClick, true);
    return () => {
      clearInterval(heartbeatTimer);
      clearTimeout(syncTimeoutRef.current);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      document.removeEventListener('click', onDocumentClick, true);
    };
  }, []);

  const student = data.students.find(s => s.id === data.activeStudentId);
  return <Context.Provider value={{ data, student, dispatch, error, recoveryRaw, blocked: blocked.current, canExportCurrentBackup, restore, loadDemoClassroom, importLocalClassroom, markUnsaved, pendingEdits, updatePendingText, retryPendingEdit, discardPendingEdit, dispatchWithPendingGuard, remoteSyncStatus, performRemoteSync, useCloudVersion }}>{children}</Context.Provider>;
}

export const useClassroom = () => useContext(Context);
