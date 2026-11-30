import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { signJwt } from '../functions/lib/auth.js';
import { onRequestPost as orchestrateEndpoint, parseSuggestedReview } from '../functions/api/agents/orchestrate.js';

describe('Cloudflare Multi-Agent Orchestrator (/api/agents/orchestrate)', () => {
  const secret = 'cf_orchestrate_secret_789';
  const educatorId = 'acc_edu_orch_1';

  async function createAuthHeaders() {
    const token = await signJwt({ userId: educatorId, role: 'educator' }, secret);
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }

  function createMockDb(classroom) {
    return {
      prepare(query) {
        return {
          bind(...args) {
            return {
              async first() {
                if (query.includes('FROM accounts WHERE id = ?')) {
                  return args[0] === educatorId
                    ? { id: educatorId, email: 'edu@academy.org', display_name: 'Jordan', role: 'educator' }
                    : null;
                }
                if (query.includes('FROM classrooms')) return classroom;
                return null;
              },
            };
          },
        };
      },
    };
  }

  test('rejects unauthenticated requests without join code', async () => {
    const req = new Request('https://open-tutor.pages.dev/api/agents/orchestrate', {
      method: 'POST',
      body: JSON.stringify({ prompt: 'Design a lesson' }),
    });
    const res = await orchestrateEndpoint({
      request: req,
      env: { DB: createMockDb({ id: 'cls_1', ai_config_json: '{}' }), JWT_SECRET: secret },
    });
    assert.equal(res.status, 401);
  });

  test('chains lesson-launch workflow sequentially and passes prior agent output downstream', async t => {
    const headers = await createAuthHeaders();
    const env = {
      DB: createMockDb({ id: 'cls_1', join_code: 'DEMO-2026', ai_config_json: '{"apiKey":"test-school-key"}' }),
      JWT_SECRET: secret,
    };

    let callIndex = 0;
    const fetchMock = t.mock.method(globalThis, 'fetch', async (_url, options) => {
      callIndex++;
      const parsed = JSON.parse(options.body);
      const userPrompt = parsed.contents[0].parts[0].text;
      if (callIndex === 1) {
        return Response.json({ candidates: [{ content: { parts: [{ text: 'UNIQUE_LESSON_MARKER: Digraph Lesson' }] } }] });
      }
      if (callIndex === 2) {
        assert.ok(userPrompt.includes('UNIQUE_LESSON_MARKER: Digraph Lesson'));
        return Response.json({ candidates: [{ content: { parts: [{ text: 'UNIQUE_RESOURCE_MARKER: PBS Reading' }] } }] });
      }
      assert.ok(userPrompt.includes('UNIQUE_RESOURCE_MARKER: PBS Reading'));
      return Response.json({ candidates: [{ content: { parts: [{ text: 'Weekly Plan Ready' }] } }] });
    });

    const req = new Request('https://open-tutor.pages.dev/api/agents/orchestrate', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        mode: 'workflow',
        workflowId: 'lesson-launch',
        grade: '1',
        subject: 'Language Arts',
        prompt: 'Teach sh and ch digraphs',
      }),
    });

    const res = await orchestrateEndpoint({ request: req, env });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(fetchMock.mock.calls.length, 3);
    assert.equal(data.steps.length, 3);
    assert.deepEqual(data.steps.map(s => s.agentId), ['curriculum-creator', 'resource-finder', 'lesson-planner']);
    assert.ok(data.finalOutput.includes('Step 1: Curriculum Architect'));
  });

  test('assessment-grader parses structured suggestedReview metadata', async t => {
    const headers = await createAuthHeaders();
    const env = {
      DB: createMockDb({ id: 'cls_1', join_code: 'DEMO-2026', ai_config_json: '{"apiKey":"test-school-key"}' }),
      JWT_SECRET: secret,
    };

    t.mock.method(globalThis, 'fetch', async () => Response.json({
      candidates: [{
        content: {
          parts: [{
            text: 'Clear explanation of common denominators.\n\nSCORE: 8.5/10\nRECOMMEND_REVISION: no\nNEXT_STEP: Try one 3-fraction challenge problem.',
          }],
        },
      }],
    }));

    const req = new Request('https://open-tutor.pages.dev/api/agents/orchestrate', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        mode: 'single',
        agentId: 'assessment-grader',
        grade: '5',
        subject: 'Math',
        taskTitle: 'Fraction Scaling',
        submissionText: 'I multiplied 2/3 by 3/2 to get 1 cup.',
        prompt: 'Evaluate submission',
      }),
    });

    const res = await orchestrateEndpoint({ request: req, env });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.suggestedReview.score, 8.5);
    assert.equal(data.suggestedReview.max, 10);
    assert.equal(data.suggestedReview.recommendRevision, false);
    assert.ok(data.suggestedReview.nextStep.includes('3-fraction'));
  });

  test('parseSuggestedReview clamps score to max', () => {
    const parsed = parseSuggestedReview('Evidence looks solid.\nSCORE: 15/10\nRECOMMEND_REVISION: yes\nNEXT_STEP: Add citation.');
    assert.equal(parsed.score, 10);
    assert.equal(parsed.recommendRevision, true);
  });
});
