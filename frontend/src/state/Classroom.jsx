import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { emptyClassroom, newId, reduceClassroom, STORAGE_KEY, validateClassroom } from './model.js';
import { inspectSnapshot, isClassroomStorageChange, retainClassroomExportAvailability, writeSnapshotIfUnchanged } from './persistence.js';
import { isSameSectionNavigation, runGuardedAction } from './editorSync.js';
import { localClassroom } from '../data/content.js';
import { createDemoClassroom } from '../data/demoClassroom.js';
import { mergeLearningCenter, reconcileLocalLearnerPins } from './learningCenter.js';
import { classroomFiles } from '../lib/attachmentMetadata.js';
import { deleteLocalFiles } from '../lib/fileStorage.js';
import { isAuthenticated, isSyncCapable, syncRemoteClassroom, fetchRemoteClassroom, saveRemoteClassroom } from '../lib/api.js';

const Context = createContext(null);
function load(storage = localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw !== null) {
      const inspected = inspectSnapshot(raw, validateClassroom);
      if (inspected.status === 'valid') {
        let loaded = reconcileLocalLearnerPins(inspected.data, localClassroom);
        if (localClassroom && Array.isArray(localClassroom.tasks) && localClassroom.tasks.length > 0) {
          const hasMissingTasks = !loaded.tasks.length ||
            localClassroom.tasks.some(lt => !loaded.tasks.some(t => t.id === lt.id));
          if (hasMissingTasks) {
            try {
              loaded = mergeLearningCenter(loaded, localClassroom);
            } catch {
              /* Preserved current state if merge requires manual educator profile reconciliation */
            }
          }
        }
        if (loaded !== inspected.data) {
          const saved = writeSnapshotIfUnchanged(storage, STORAGE_KEY, raw, JSON.stringify(loaded));
          if (saved.status === 'written') return { data: loaded, error: '', baselineRaw: saved.raw, recoveryRaw: null, blocked: false, canExportCurrentBackup: true };
        }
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
    if (localClassroom) {
      let candidate = localClassroom;
      if (state.students.length) {
        try { candidate = mergeLearningCenter(state, localClassroom); } catch { /* keep localClassroom */ }
      }
      const seeded = validateClassroom({ ...candidate, session: null });
      const raw = JSON.stringify(seeded);
      const saved = writeSnapshotIfUnchanged(storage, STORAGE_KEY, null, raw);
      if (saved.status === 'conflict') return load(storage);
      return { data: seeded, error: '', baselineRaw: saved.raw, recoveryRaw: null, blocked: false, canExportCurrentBackup: true };
    }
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

  function applyBackgroundPull(response, snapshot) {
    if (response?.status !== 'pulled' || !response.classroom || current.current !== snapshot || pendingWork.current.size) return;
    const incoming = {
      ...response.classroom, version: 1,
      session: snapshot.session, activeStudentId: snapshot.activeStudentId,
    };
    const inspected = inspectSnapshot(JSON.stringify(incoming), validateClassroom);
    if (inspected.status !== 'valid') return;
    const restored = reconcileLocalLearnerPins(inspected.data, localClassroom);
    const saved = writeSnapshotIfUnchanged(localStorage, STORAGE_KEY, baselineRaw.current, JSON.stringify(restored));
    if (saved.status !== 'written') return;
    current.current = restored;
    baselineRaw.current = saved.raw;
    setData(restored);
  }

  function triggerRemoteSync(classroomData) {
    if (typeof window === 'undefined' || !isSyncCapable(classroomData)) return;
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    syncTimeoutRef.current = setTimeout(async () => {
      try {
        setRemoteSyncStatus('syncing');
        const res = await syncRemoteClassroom(classroomData, classroomData?.updatedAt);
        if (!res) {
          setRemoteSyncStatus(isAuthenticated() ? 'synced' : 'local');
          return;
        }
        applyBackgroundPull(res, classroomData);
        setRemoteSyncStatus('synced');
      } catch (err) {
        if (err?.isOffline || (typeof navigator !== 'undefined' && !navigator.onLine)) {
          setRemoteSyncStatus('offline');
        } else {
          setRemoteSyncStatus('error');
        }
      }
    }, 1200);
  }

  async function forcePullFromCloud() {
    if (typeof window === 'undefined') return { success: false, error: 'No browser.' };
    setRemoteSyncStatus('syncing');
    try {
      const res = await fetchRemoteClassroom();
      if (!res) throw new Error('Please sign in to your educator account to pull classroom data.');
      const normalized = { ...res, version: 1 };
      const inspected = inspectSnapshot(JSON.stringify(normalized), validateClassroom);
      if (inspected.status !== 'valid') throw new Error(inspected.error || 'Remote classroom data could not be validated.');
      current.current = inspected.data;
      baselineRaw.current = JSON.stringify(inspected.data);
      localStorage.setItem(STORAGE_KEY, baselineRaw.current);
      setData(inspected.data);
      setRemoteSyncStatus('synced');
      return { success: true, count: inspected.data.students?.length || 0, classroom: inspected.data };
    } catch (err) {
      setRemoteSyncStatus('error');
      throw err;
    }
  }

  async function forcePushToCloud() {
    if (typeof window === 'undefined') return { success: false, error: 'No browser.' };
    setRemoteSyncStatus('syncing');
    try {
      const res = await saveRemoteClassroom(current.current, current.current?.updatedAt, true);
      if (!res) throw new Error('Please sign in to your educator account to push classroom data.');
      setRemoteSyncStatus('synced');
      return { success: true, count: current.current.students?.length || 0 };
    } catch (err) {
      setRemoteSyncStatus('error');
      throw err;
    }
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

  function commit(next, restore = false) {
    try {
      if (blocked.current && !restore) throw new Error('Restore a valid backup in Settings before saving new work.');
      const normalized = validateClassroom(next);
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
      if (removedFileIds.length) deleteLocalFiles(removedFileIds).catch(() => { /* Unreferenced blobs can be removed when browser storage is cleared. */ });
      triggerRemoteSync(normalized);
      return true;
    } catch (e) {
      setError(e.message || 'This browser could not save your work. Export a backup and check available storage.');
      return false;
    }
  }

  function dispatch(action) {
    try { return commit(reduceClassroom(current.current, action)); }
    catch (e) { setError(e.message); return false; }
  }

  function restore(value) { return commit(value, true); }
  function loadDemoClassroom() {
    try { return commit(createDemoClassroom(), true); }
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
    function performRemoteSync() {
      if (typeof window === 'undefined' || !navigator.onLine || !isSyncCapable(current.current)) return;
      if (pendingWork.current.size > 0) return;
      setRemoteSyncStatus('syncing');
      const snapshot = current.current;
      syncRemoteClassroom(snapshot, snapshot.updatedAt)
        .then(res => {
          applyBackgroundPull(res, snapshot);
          setRemoteSyncStatus('synced');
        })
        .catch(err => {
          setRemoteSyncStatus(err?.isOffline || !navigator.onLine ? 'offline' : 'error');
        });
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
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('focus', onFocusOrVisible);
      document.removeEventListener('visibilitychange', onFocusOrVisible);
      document.removeEventListener('click', onDocumentClick, true);
    };
  }, []);

  const student = data.students.find(s => s.id === data.activeStudentId);
  return <Context.Provider value={{ data, student, dispatch, error, recoveryRaw, blocked: blocked.current, canExportCurrentBackup, restore, loadDemoClassroom, importLocalClassroom, markUnsaved, pendingEdits, updatePendingText, retryPendingEdit, discardPendingEdit, dispatchWithPendingGuard, remoteSyncStatus, triggerRemoteSync, forcePullFromCloud, forcePushToCloud }}>{children}</Context.Provider>;
}

export const useClassroom = () => useContext(Context);
