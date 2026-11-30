import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { AVATARS, DEFAULT_AVATAR, getAvatar } from '../src/data/avatars.js';
import { emptyClassroom, validateClassroom } from '../src/state/model.js';

test('all 32 offered avatars have distinct delivered WebP artwork', async () => {
  assert.equal(AVATARS.length, 32);
  assert.equal(new Set(AVATARS.map(avatar => avatar.id)).size, 32);
  const hashes = new Set();
  for (const avatar of AVATARS) {
    const file = await readFile(new URL(`../public/${avatar.path}`, import.meta.url));
    assert.equal(file.toString('ascii', 0, 4), 'RIFF');
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
    hashes.add(createHash('sha256').update(file).digest('hex'));
  }
  assert.equal(hashes.size, 32);
});

test('legacy backups keep their saved IDs while displaying delivered image avatars', () => {
  for (const legacy of ['🦊', '🐼', '🦁', '🐸', '🦉', '🐙']) {
    const data = { ...emptyClassroom(), students: [{ id: 'test', nickname: 'Test', grade: '4', pin: '1234', avatar: legacy }], activeStudentId: 'test' };
    assert.equal(validateClassroom(JSON.parse(JSON.stringify(data))).students[0].avatar, legacy);
    assert(AVATARS.includes(getAvatar(legacy)));
  }
  for (const value of [undefined, 'constructor', '__proto__', 'https://example.test/image.webp']) {
    assert.equal(getAvatar(value).id, DEFAULT_AVATAR);
  }
});
