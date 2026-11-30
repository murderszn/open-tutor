import test from 'node:test';
import assert from 'node:assert/strict';
import { nextUpgrade, startUpgrade, completeUpgrade } from '../scripts/upgrade-loop.mjs';
const fixture = () => ({ upgrades: ['U01', 'U02'].map(id => ({ id, status: 'pending', evidence: [] })) });
test('upgrade queue prevents skipping work or starting overlapping workers', () => {
  const queue = fixture();
  assert.throws(() => startUpgrade(queue, 'U02'), /serial/);
  startUpgrade(queue, 'U01');
  assert.equal(nextUpgrade(queue).id, 'U01');
  assert.throws(() => startUpgrade(queue, 'U02'), /serial/);
  assert.equal(queue.upgrades[1].status, 'pending');
});
test('completion requires current verification and concrete evidence before advancing', () => {
  const queue = fixture();
  const item = startUpgrade(queue, 'U01');
  assert.throws(() => completeUpgrade(queue, 'U01', 'current', 'Tested'), /Verify/);
  item.verification = { fingerprint: 'current' };
  assert.throws(() => completeUpgrade(queue, 'U01', 'old', 'Tested'), /Verify/);
  assert.throws(() => completeUpgrade(queue, 'U01', 'current', ' '), /evidence/);
  completeUpgrade(queue, 'U01', 'current', 'Round-trip and invalid backup tests passed');
  assert.equal(nextUpgrade(queue).id, 'U02');
  const second = startUpgrade(queue, 'U02');
  second.verification = { fingerprint: 'second' };
  completeUpgrade(queue, 'U02', 'second', 'Two-tab behavior verified');
  assert.equal(nextUpgrade(queue), undefined);
});
