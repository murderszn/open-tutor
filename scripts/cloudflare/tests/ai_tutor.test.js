import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { signJwt } from '../functions/lib/auth.js';
import {
  onRequestGet as getAiConfig,
  onRequestPost as postAiConfig,
  onRequestDelete as deleteAiConfig,
} from '../functions/api/classroom/ai-config.js';
import { onRequestPost as tutorEndpoint } from '../functions/api/tutor.js';

describe('Cloudflare School AI Tutor & Edge Security', () => {
  const secret = 'cf_ai_test_secret_456';
  const educatorId = 'acc_test_educator_999';

  async function createAuthHeaders() {
    const token = await signJwt({ userId: educatorId, role: 'educator' }, secret);
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  function createMockDb(initialClassroom) {
    let classroom = initialClassroom ? { ...initialClassroom } : null;

    return {
      prepare(query) {
        return {
          bind(...args) {
            return {
              async first() {
                if (query.includes('RETURNING json_extract')) {
                  const config = JSON.parse(classroom.ai_config_json);
                  if (!config.apiKey && !args[4]) return null;
                  classroom.ai_config_json = JSON.stringify({ ...config, model: args[0], modelSelected: true });
                  return { api_key: config.apiKey };
                }
                if (query.includes('FROM accounts WHERE id = ?')) {
                  if (args[0] === educatorId) {
                    return { id: educatorId, email: 'principal@academy.org', display_name: 'Principal Vance', role: 'educator' };
                  }
                  return null;
                }
                if (query.includes('FROM classrooms WHERE owner_id = ?')) {
                  return classroom;
                }
                if (query.includes('FROM classrooms WHERE UPPER(join_code) = ?') || query.includes('joinCode')) {
                  return classroom;
                }
                return null;
              },
              async run() {
                if (query.includes('UPDATE classrooms SET ai_config_json = ?')) {
                  classroom.ai_config_json = args[0];
                  return { success: true };
                }
                if (query.includes("UPDATE classrooms SET ai_config_json = '{}'")) {
                  classroom.ai_config_json = '{}';
                  return { success: true };
                }
                return { success: true };
              },
            };
          },
        };
      },
    };
  }

  test('POST /api/classroom/ai-config saves Gemini key on Cloudflare and returns masked key', async () => {
    const headers = await createAuthHeaders();
    const db = createMockDb({
      id: 'cls_ai_1',
      owner_id: educatorId,
      join_code: 'OT-AI01',
      ai_config_json: '{}',
    });

    const req = new Request('https://open-tutor.pages.dev/api/classroom/ai-config', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        apiKey: 'AIzaSyA1234567890ABCDEFGHJKLMNOPQR',
        model: 'gemini-3.8-flash',
      }),
    });

    const res = await postAiConfig({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'success');
    assert.equal(data.configured, true);
    assert.equal(data.model, 'gemini-3.8-flash');
    assert.equal(data.maskedKey, 'AIzaSy...OPQR'); // Masked, secret is not exposed
  });

  test('Educators can save a new model without replacing the school key', async () => {
    const headers = await createAuthHeaders();
    const db = createMockDb({
      id: 'cls_ai_1',
      ai_config_json: JSON.stringify({ apiKey: 'test-school-key', model: 'gemini-4.0-argon' }),
    });
    const env = { DB: db, JWT_SECRET: secret };
    const url = 'https://open-tutor.pages.dev/api/classroom/ai-config';
    const load = () => getAiConfig({ request: new Request(url, { headers }), env });
    assert.equal((await (await load()).json()).model, 'gemini-4-argon');

    const response = await postAiConfig({
      request: new Request(url, { method: 'POST', headers, body: JSON.stringify({ model: 'gemini-3.8-flash' }) }),
      env,
    });
    assert.equal(response.status, 200);
    const saved = await (await load()).json();
    assert.equal(saved.model, 'gemini-3.8-flash');
    assert.equal(saved.maskedKey, 'test-s...-key');
  });

  test('Tutor sends the selected Gemini 4 model and displays only its answer', async t => {
    const headers = await createAuthHeaders();
    const env = {
      DB: createMockDb({ id: 'cls_ai_1', ai_config_json: '{"apiKey":"test-school-key"}' }),
      JWT_SECRET: secret,
    };
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({
      candidates: [{ content: { parts: [
        { thought: true, text: 'Thinking summary' },
        { text: 'Try drawing ' },
        { text: 'a fraction bar.' },
      ] } }],
    }));
    const request = model => new Request('https://open-tutor.pages.dev/api/tutor', {
      method: 'POST',
      headers,
      body: JSON.stringify({ prompt: 'Can I get a hint?', model }),
    });
    const response = await tutorEndpoint({ request: request('gemini-4-carbon'), env });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).response, 'Try drawing a fraction bar.');
    const [url, options] = fetchMock.mock.calls[0].arguments;
    assert.equal(new URL(url).pathname, '/v1beta/models/gemini-4-carbon:generateContent');
    const { generationConfig } = JSON.parse(options.body);
    assert.equal(generationConfig.thinkingConfig.thinkingLevel, 'low');
    assert.equal(generationConfig.temperature, undefined);

    env.DB = createMockDb({
      id: 'cls_ai_1',
      ai_config_json: '{"model":"gemini-3.8-flash","apiKey":"test-school-key"}',
    });
    env.GEMINI_API_KEY = 'test-project-key';
    const defaultResponse = await tutorEndpoint({ request: request(), env });
    assert.equal((await defaultResponse.json()).model, 'gemini-4-hydrogen');
    const defaultUrl = new URL(fetchMock.mock.calls[1].arguments[0]);
    assert.equal(defaultUrl.pathname, '/v1beta/models/gemini-4-hydrogen:generateContent');
    assert.equal(fetchMock.mock.calls[1].arguments[1].headers['x-goog-api-key'], 'test-school-key');

    env.DB = createMockDb({ id: 'cls_ai_1', ai_config_json: '{}' });
    const projectResponse = await tutorEndpoint({ request: request(), env });
    assert.equal((await projectResponse.json()).model, 'gemini-4-hydrogen');
    assert.equal(fetchMock.mock.calls[2].arguments[1].headers['x-goog-api-key'], 'test-project-key');
  });

  test('Tutor retries high demand and uses Flash for one turn without changing the configured model', async t => {
    const headers = await createAuthHeaders();
    const env = {
      DB: createMockDb({ id: 'cls_ai_1', ai_config_json: '{"apiKey":"test-school-key","model":"gemini-4-hydrogen"}' }),
      JWT_SECRET: secret,
    };
    const models = [];
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      assert.equal(options.headers['x-goog-api-key'], 'test-school-key');
      const { contents } = JSON.parse(options.body);
      assert.deepEqual(contents, [{ role: 'user', parts: [{ text: 'Can I get a hint?' }] }]);
      models.push(new URL(url).pathname.split('/').pop().split(':')[0]);
      if (models.length <= 2) return Response.json({ error: { message: 'High demand' } }, { status: 503 });
      return Response.json({ candidates: [{ content: { parts: [{ text: 'Draw a bar first.' }] } }] });
    });
    const request = () => new Request('https://open-tutor.pages.dev/api/tutor', {
      method: 'POST', headers, body: JSON.stringify({ prompt: 'Can I get a hint?' }),
    });
    const res = await tutorEndpoint({ request: request(), env });
    assert.equal(res.status, 200);
    assert.deepEqual(models, ['gemini-4-hydrogen', 'gemini-4-hydrogen', 'gemini-3.8-flash']);
    const { response, model, requestedModel } = await res.json();
    assert.deepEqual({ response, model, requestedModel }, { response: 'Draw a bar first.', model: 'gemini-3.8-flash', requestedModel: 'gemini-4-hydrogen' });
    await tutorEndpoint({ request: request(), env });
    assert.equal(models.at(-1), 'gemini-4-hydrogen');
  });

  test('Tutor keeps a busy response retryable and leaves a quota error intact', async t => {
    const headers = await createAuthHeaders();
    const env = { DB: createMockDb({ id: 'cls_ai_1', ai_config_json: '{"apiKey":"test-school-key"}' }), JWT_SECRET: secret };
    const request = () => new Request('https://open-tutor.pages.dev/api/tutor', {
      method: 'POST', headers, body: JSON.stringify({ prompt: 'Can I get a hint?' }),
    });
    let status = 503;
    const fetchMock = t.mock.method(globalThis, 'fetch', async () => Response.json({ error: { message: 'Upstream report' } }, { status, headers: { 'Retry-After': '20' } }));
    const busy = await tutorEndpoint({ request: request(), env });
    assert.equal(busy.status, 503);
    assert.equal((await busy.json()).code, 'GEMINI_BUSY');
    assert.equal(fetchMock.mock.callCount(), 2);
    status = 429;
    const quota = await tutorEndpoint({ request: request(), env });
    assert.equal(quota.status, 429);
    assert.equal((await quota.json()).error, 'Upstream report');
    assert.equal(fetchMock.mock.callCount(), 3);
  });

  test('GET /api/classroom/ai-config returns masked key for educator and hides key for student', async () => {
    const authHeaders = await createAuthHeaders();
    const db = createMockDb({
      id: 'cls_ai_1',
      owner_id: educatorId,
      join_code: 'OT-AI01',
      ai_config_json: JSON.stringify({
        apiKey: 'AIzaSyA1234567890ABCDEFGHJKLMNOPQR',
        model: 'gemini-3.8-flash',
      }),
    });

    // 1. Educator request
    const eduReq = new Request('https://open-tutor.pages.dev/api/classroom/ai-config', {
      method: 'GET',
      headers: authHeaders,
    });
    const eduRes = await getAiConfig({ request: eduReq, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(eduRes.status, 200);
    const eduData = await eduRes.json();
    assert.equal(eduData.configured, true);
    assert.equal(eduData.maskedKey, 'AIzaSy...OPQR');

    // 2. Student request (using school code only)
    const studentReq = new Request('https://open-tutor.pages.dev/api/classroom/ai-config', {
      method: 'GET',
      headers: { 'X-Classroom-Code': 'OT-AI01' },
    });
    const studentRes = await getAiConfig({ request: studentReq, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(studentRes.status, 200);
    const studentData = await studentRes.json();
    assert.equal(studentData.configured, true);
    assert.equal(studentData.model, 'gemini-4-hydrogen');
    assert.equal(studentData.maskedKey, null); // Student never receives any key characters
  });

  test('POST /api/tutor rejects unauthenticated requests without join code', async () => {
    const db = createMockDb({ id: 'cls_1', ai_config_json: '{}' });
    const req = new Request('https://open-tutor.pages.dev/api/tutor', {
      method: 'POST',
      body: JSON.stringify({ prompt: 'Help me with fractions' }),
    });

    const res = await tutorEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 401);
  });

  test('POST /api/tutor returns helpful error when school has no key configured', async () => {
    const db = createMockDb({
      id: 'cls_1',
      join_code: 'OT-NOKEY',
      ai_config_json: '{}',
    });

    const req = new Request('https://open-tutor.pages.dev/api/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Classroom-Code': 'OT-NOKEY',
      },
      body: JSON.stringify({
        prompt: 'Help me understand photosynthesis',
        joinCode: 'OT-NOKEY',
      }),
    });

    const res = await tutorEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.needsConfig, true);
    assert.ok(data.error.includes('No Gemini API key is configured for this school'));
  });
});
