import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectSnapshot, isClassroomStorageChange, retainClassroomExportAvailability, writeSnapshotIfUnchanged } from '../src/state/persistence.js';
import { emptyClassroom, validateClassroom } from '../src/state/model.js';

function memoryStorage(initial = null) {
  let raw = initial;
  return {
    getItem() { return raw; },
    setItem(_key, value) { raw = String(value); },
    raw() { return raw; },
  };
}

test('snapshot inspection returns normalized valid data and leaves empty/corrupt snapshots intact', () => {
  const legacy = emptyClassroom();
  legacy.students = [{ id: 'learner-1', nickname: 'Mika', grade: '4', pin: '0123' }];
  legacy.tasks = [
    { id: 'task-1', studentId: 'learner-1', title: 'Math', status: 'Pending' },
    { id: 'task-2', studentId: 'learner-1', title: 'Reading', status: 'Pending' },
  ];
  const raw = JSON.stringify(legacy);
  assert.equal(inspectSnapshot(null, validateClassroom).status, 'empty');
  const good = inspectSnapshot(raw, validateClassroom);
  assert.equal(good.status, 'valid');
  assert.equal(good.data.tasks[1].week, 'Week 1');
  assert.equal(raw, JSON.stringify(legacy));
  assert.equal(inspectSnapshot('{broken json', validateClassroom).status, 'invalid');
});

test('classroom export survives removal/corruption only when a valid in-memory snapshot already exists', () => {
  assert.equal(retainClassroomExportAvailability(false, 'invalid'), false, 'initial corrupt data is still raw-export only');
  assert.equal(retainClassroomExportAvailability(false, 'empty'), false);
  assert.equal(retainClassroomExportAvailability(false, 'valid'), true);
  assert.equal(retainClassroomExportAvailability(true, 'empty'), true, 'a cleared storage key keeps the retained classroom exportable');
  assert.equal(retainClassroomExportAvailability(true, 'invalid'), true, 'corrupt newer storage does not erase a known-good in-memory export');
});

test('classroom storage listener accepts its key and localStorage.clear but ignores unrelated keys', () => {
  const storage = {};
  assert.equal(isClassroomStorageChange({ key: 'opentutor.classroom.v1', storageArea: storage }, storage, 'opentutor.classroom.v1'), true);
  assert.equal(isClassroomStorageChange({ key: null, storageArea: storage }, storage, 'opentutor.classroom.v1'), true);
  assert.equal(isClassroomStorageChange({ key: 'opentutor.sidebar', storageArea: storage }, storage, 'opentutor.classroom.v1'), false);
  assert.equal(isClassroomStorageChange({ key: null, storageArea: {} }, storage, 'opentutor.classroom.v1'), false);
});

test('snapshot compare rejects stale writes and preserves the newer raw value', () => {
  const storage = memoryStorage('{"version":1,"newer":true}');
  const result = writeSnapshotIfUnchanged(storage, 'classroom', '{"version":1,"older":true}', '{"version":1,"write":true}');
  assert.equal(result.status, 'conflict');
  assert.equal(result.actualRaw, '{"version":1,"newer":true}');
  assert.equal(storage.raw(), '{"version":1,"newer":true}');
});

test('snapshot compare writes only when the expected raw snapshot still matches', () => {
  const storage = memoryStorage(null);
  const result = writeSnapshotIfUnchanged(storage, 'classroom', null, '{"version":1}');
  assert.equal(result.status, 'written');
  assert.equal(storage.raw(), '{"version":1}');
});
