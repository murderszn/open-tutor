import test from 'node:test';
import assert from 'node:assert/strict';
import { isSameSectionNavigation, reconcileEditorValue, routeFocusKey, runGuardedAction } from '../src/state/editorSync.js';

test('clean editor adopts incoming saved text, but own autosave updates do not look remote', () => {
  const update = reconcileEditorValue({ localValue: 'new answer', previousSavedValue: 'old answer', incomingSavedValue: 'new answer', hasFailedSave: false });
  assert.deepEqual(update, { localValue: 'new answer', previousSavedValue: 'new answer', changed: true, conflict: false });

  const remote = reconcileEditorValue({ localValue: 'old answer', previousSavedValue: 'old answer', incomingSavedValue: 'from another tab', hasFailedSave: false });
  assert.equal(remote.localValue, 'from another tab');
  assert.equal(remote.conflict, false);
});

test('failed local text is retained when a different saved value arrives and equal values reconcile cleanly', () => {
  const conflict = reconcileEditorValue({ localValue: 'my unsaved answer', previousSavedValue: 'old answer', incomingSavedValue: 'newer remote answer', hasFailedSave: true });
  assert.equal(conflict.localValue, 'my unsaved answer');
  assert.equal(conflict.conflict, true);

  const same = reconcileEditorValue({ localValue: 'same answer', previousSavedValue: 'old answer', incomingSavedValue: 'same answer', hasFailedSave: true });
  assert.equal(same.localValue, 'same answer');
  assert.equal(same.conflict, false);
});

test('guarded session changes preserve pending markers on cancel or failed write, clear only after success', () => {
  const pending = new Map([['draft:task-1', { text: 'Keep me' }]]);
  let runCount = 0;
  const cancelled = runGuardedAction({ pending, confirm: () => false, run: () => { runCount += 1; return true; }, message: 'discard?' });
  assert.equal(cancelled, false);
  assert.equal(runCount, 0);
  assert.equal(pending.size, 1);

  const failed = runGuardedAction({ pending, confirm: () => true, run: () => false, message: 'discard?' });
  assert.equal(failed, false);
  assert.equal(pending.size, 1);

  const succeeded = runGuardedAction({ pending, confirm: () => true, run: () => true, message: 'discard?' });
  assert.equal(succeeded, true);
  assert.equal(pending.size, 0);
});

test('same-document section navigation ignores section value and query key order only', () => {
  const current = 'https://example.test/classroom/?mode=local#/document?path=resources/guide.md&filter=all&section=intro';
  const next = 'https://example.test/classroom/?mode=local#/document?section=materials&filter=all&path=resources%2Fguide.md';
  assert.equal(isSameSectionNavigation(current, next), true);

  const withoutSection = 'https://example.test/classroom/?mode=local#/document?path=resources/guide.md&filter=all';
  assert.equal(isSameSectionNavigation(current, withoutSection), true);

  const duplicateValuesReordered = 'https://example.test/classroom/?mode=local#/document?path=resources/guide.md&tag=two&tag=one&section=materials';
  const duplicateValuesCurrent = 'https://example.test/classroom/?mode=local#/document?path=resources/guide.md&tag=one&tag=two&section=intro';
  assert.equal(isSameSectionNavigation(duplicateValuesCurrent, duplicateValuesReordered), false);
});

test('section navigation still guards route, document, non-section query, origin, and outer URL changes', () => {
  const current = 'https://example.test/classroom/#/document?path=resources/guide.md&section=intro';
  for (const next of [
    'https://example.test/classroom/#/library?path=resources/guide.md&section=intro',
    'https://example.test/classroom/#/document?path=resources/other.md&section=intro',
    'https://example.test/classroom/#/document?path=resources/guide.md&mode=edit&section=intro',
    'https://elsewhere.test/classroom/#/document?path=resources/guide.md&section=materials',
    'https://example.test/other/#/document?path=resources/guide.md&section=materials',
  ]) assert.equal(isSameSectionNavigation(current, next), false, next);
});

test('document focus key changes with document path but ignores section-only navigation', () => {
  assert.equal(routeFocusKey({ pathname: '/document', search: '?path=resources%2Fguide.md&section=intro' }), '/document?path=resources/guide.md');
  assert.equal(routeFocusKey({ pathname: '/document', search: '?section=materials&path=resources%2Fguide.md' }), '/document?path=resources/guide.md');
  assert.notEqual(routeFocusKey({ pathname: '/document', search: '?path=resources%2Fother.md' }), '/document?path=resources/guide.md');
  assert.equal(routeFocusKey({ pathname: '/library', search: '?subject=math' }), '/library');
});
