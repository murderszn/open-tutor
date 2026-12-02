import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyClassroom, STORAGE_KEY } from '../src/state/model.js';
import { switchCloudClassroom } from '../src/state/cloudCache.js';

test('switching accounts isolates pending work and preserves the earlier classroom for recovery', () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const legacy = JSON.stringify({ ...emptyClassroom(), notes: { educator: 'Before sign-in' } });
  storage.setItem(STORAGE_KEY, legacy);
  const doc = { ...emptyClassroom(), updatedAt: new Date().toISOString() };
  const a = switchCloudClassroom(storage, doc, 'account/a', { role: 'educator' });
  assert.equal(storage.getItem(STORAGE_KEY + '.cache.legacy'), legacy);
  storage.setItem(STORAGE_KEY, JSON.stringify({ ...a, cloudSave: { scope: 'account/a', pendingId: 'edit' }, notes: { educator: 'Offline edit' } }));
  assert.deepEqual(switchCloudClassroom(storage, doc, 'account/b', null).notes, {});
  assert.equal(switchCloudClassroom(storage, doc, 'account/a', null).notes.educator, 'Offline edit');
});
