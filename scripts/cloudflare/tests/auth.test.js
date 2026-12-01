import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { hashPassword, verifyPassword, signJwt, verifyJwt } from '../functions/lib/auth.js';
import { onRequestPost as registerEndpoint } from '../functions/api/auth/register.js';
import { onRequestPost as loginEndpoint } from '../functions/api/auth/login.js';

const testSecret = 'cf_test_secret_1234567890_super_safe';

describe('Cloudflare Web Crypto Authentication', () => {
  test('PBKDF2 hashes password and verifies valid/invalid passwords', async () => {
    const rawPassword = 'EducatorMasterPassword#2026';
    const hash = await hashPassword(rawPassword);

    assert.ok(hash.includes(':'));
    assert.equal(await verifyPassword(rawPassword, hash), true);
    assert.equal(await verifyPassword('WrongPassword123', hash), false);
  });

  test('HMAC-SHA256 signs and verifies JWT tokens', async () => {
    const payload = { userId: 'acc_test123', role: 'educator' };
    const token = await signJwt(payload, testSecret);

    assert.equal(typeof token, 'string');
    assert.equal(token.split('.').length, 3);

    const verified = await verifyJwt(token, testSecret);
    assert.equal(verified.userId, payload.userId);
    assert.equal(verified.role, payload.role);
    assert.ok(verified.exp > Math.floor(Date.now() / 1000));
  });

  test('rejects tampered JWT tokens', async () => {
    const token = await signJwt({ userId: 'acc_tamper' }, testSecret);
    const tampered = token.slice(0, -5) + 'xxxxx';

    await assert.rejects(async () => {
      await verifyJwt(tampered, testSecret);
    });
  });
});

describe('Cloudflare Auth API Endpoints', () => {
  function createMockDb() {
    const accounts = new Map();
    const classrooms = new Map();

    return {
      prepare(query) {
        return {
          bind(...args) {
            return {
              async first() {
                if (query.includes('FROM accounts WHERE email = ?')) {
                  const email = args[0]?.toLowerCase();
                  return accounts.get(email) || null;
                }
                return null;
              },
              async run() {
                return { success: true };
              }
            };
          }
        };
      },
      async batch(statements) {
        // Mock transaction batch
        return [];
      }
    };
  }

  test('register endpoint validates minimum password length', async () => {
    const req = new Request('https://open-tutor.pages.dev/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email: 'teacher@test.com', password: '123' })
    });
    const res = await registerEndpoint({ request: req, env: { DB: createMockDb(), JWT_SECRET: testSecret } });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.ok(data.error.includes('6 characters'));
  });

  test('login endpoint rejects invalid credentials', async () => {
    const req = new Request('https://open-tutor.pages.dev/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'nonexistent@test.com', password: 'password123' })
    });
    const res = await loginEndpoint({ request: req, env: { DB: createMockDb(), JWT_SECRET: testSecret } });
    assert.equal(res.status, 401);
  });
});
