import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequest } from '../functions/api/health.js';

const request = method => new Request('https://open-tutor.pages.dev/api/health', { method });
const database = value => ({ prepare: () => ({ first: async () => ({ value }) }) });

test('health requires the deployed schema and never returns classroom records', async () => {
  const response = await onRequest({ request: request('GET'), env: { DB: database('1') } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(await response.json(), { status: 'ok', database: 'connected', schemaVersion: 1 });
});

test('missing binding, failed queries, and missing migrations return a generic 503', async () => {
  for (const env of [{}, { DB: database('0') }, { DB: { prepare() { throw new Error('private database details'); } } }]) {
    const response = await onRequest({ request: request('GET'), env });
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: 'unavailable', database: 'unavailable' });
  }
});

test('health supports HEAD and rejects writes before querying the database', async () => {
  const head = await onRequest({ request: request('HEAD'), env: { DB: database('1') } });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  const response = await onRequest({ request: request('POST'), env: {} });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'GET, HEAD');
});
