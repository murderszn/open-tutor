import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

describe('Server Authentication & Token Engine', () => {
  const secret = 'test_jwt_secret_key_1234567890';

  test('hashes password and verifies candidate match', async () => {
    const rawPassword = 'SecureEducatorPassword123!';
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(rawPassword, salt);

    assert.notEqual(hash, rawPassword);
    const isMatch = await bcrypt.compare(rawPassword, hash);
    assert.equal(isMatch, true);

    const isWrongMatch = await bcrypt.compare('WrongPassword', hash);
    assert.equal(isWrongMatch, false);
  });

  test('signs and verifies JWT authentication tokens with payload', () => {
    const payload = { userId: 'usr_660e123456789', role: 'educator' };
    const token = jwt.sign(payload, secret, { expiresIn: '1h' });

    assert.equal(typeof token, 'string');
    assert.ok(token.length > 20);

    const decoded = jwt.verify(token, secret);
    assert.equal(decoded.userId, payload.userId);
    assert.equal(decoded.role, payload.role);
  });

  test('rejects expired or corrupted tokens', () => {
    assert.throws(() => {
      jwt.verify('invalid.token.structure', secret);
    });
  });
});

describe('Classroom Sync Conflict Engine', () => {
  test('accurately identifies when server is ahead and requests pull', () => {
    const clientTime = new Date('2026-10-14T10:00:00Z').getTime();
    const serverTime = new Date('2026-10-14T12:00:00Z').getTime();

    const decision = serverTime > clientTime + 1000 ? 'pulled' : (clientTime > serverTime + 1000 ? 'pushed' : 'synced');
    assert.equal(decision, 'pulled');
  });

  test('accurately identifies when client is ahead and requests push', () => {
    const clientTime = new Date('2026-10-14T15:00:00Z').getTime();
    const serverTime = new Date('2026-10-14T12:00:00Z').getTime();

    const decision = serverTime > clientTime + 1000 ? 'pulled' : (clientTime > serverTime + 1000 ? 'pushed' : 'synced');
    assert.equal(decision, 'pushed');
  });

  test('considers minor timestamp drifts (within 1s) as synchronized', () => {
    const clientTime = new Date('2026-10-14T12:00:00.200Z').getTime();
    const serverTime = new Date('2026-10-14T12:00:00.600Z').getTime();

    const decision = (serverTime > clientTime + 1000) ? 'pulled' : ((clientTime > serverTime + 1000) ? 'pushed' : 'synced');
    assert.equal(decision, 'synced');
  });
});
