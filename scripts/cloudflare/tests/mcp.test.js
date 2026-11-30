import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { onRequestGet as mcpGet, onRequestPost as mcpPost } from '../functions/api/mcp.js';

async function hashKey(raw) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

describe('Cloudflare MCP Endpoint (/api/mcp)', () => {
  test('GET /api/mcp returns discovery metadata and 6 tools', async () => {
    const res = await mcpGet();
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.name, 'opentutor-mcp');
    assert.equal(data.tools.length, 6);
  });

  test('POST /api/mcp rejects unauthorized requests', async () => {
    const req = new Request('https://open-tutor.pages.dev/api/mcp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
    });
    const res = await mcpPost({ request: req, env: { DB: { prepare: () => ({ bind: () => ({ first: async () => null }) }) } } });
    assert.equal(res.status, 401);
  });

  test('authenticates with ot_live_sk_ master key and runs list_learners, assign_task, and record_reading_session', async () => {
    const rawKey = 'ot_live_sk_test_master_key_123456';
    const keyHash = await hashKey(rawKey);
    const initialDoc = {
      version: 1,
      students: [{ id: 'stu-1', nickname: 'Maya', grade: '1', pin: '1234', pacing: 'Standard' }],
      activeStudentId: 'stu-1',
      tasks: [],
      submissions: {},
      drafts: {},
      bookmarks: [],
      notes: {},
      settings: {
        school: {
          joinCode: 'DEMO-2026',
          apiKeys: [{ id: 'key_1', name: 'Claude', prefix: 'ot_live_sk_test...', hash: keyHash }],
        },
      },
    };
    const row = {
      id: 'cls_mcp_1',
      owner_id: 'acc_1',
      join_code: 'DEMO-2026',
      version: 1,
      updated_at: '2026-11-30T00:00:00.000Z',
      document_json: JSON.stringify(initialDoc),
    };
    const proposals = [];

    const db = {
      prepare(query) {
        return {
          bind(...args) {
            return {
              async first() {
                if (query.includes('WHERE document_json LIKE ?')) {
                  return row.document_json.includes(args[0].replace(/%/g, '')) ? row : null;
                }
                return null;
              },
              async run() {
                if (query.includes('UPDATE classrooms SET document_json')) {
                  row.document_json = args[0];
                  row.version = args[1];
                  row.updated_at = args[2];
                }
                if (query.includes('INSERT INTO curriculum_proposals')) {
                  proposals.push({ id: args[0], path: args[4], title: args[5] });
                }
                return { success: true };
              },
            };
          },
        };
      },
    };

    const callRpc = (method, params) => mcpPost({
      request: new Request('https://open-tutor.pages.dev/api/mcp', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${rawKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 42, method, params }),
      }),
      env: { DB: db },
    });

    const listRes = await (await callRpc('tools/call', { name: 'list_learners', arguments: {} })).json();
    assert.equal(listRes.result.structuredContent.learners[0].nickname, 'Maya');

    const assignRes = await (await callRpc('tools/call', {
      name: 'assign_task',
      arguments: { studentId: 'stu-1', title: 'Read Ship & Shell', subject: 'Language Arts' },
    })).json();
    assert.equal(assignRes.result.structuredContent.assigned, true);
    assert.equal(JSON.parse(row.document_json).tasks.length, 1);

    const readingRes = await (await callRpc('tools/call', {
      name: 'record_reading_session',
      arguments: {
        studentId: 'stu-1',
        passageId: 'g1-digraph-ship-shell',
        passageTitle: 'The Shell by the Ship',
        accuracy: 93,
        comprehension: 90,
        nextLevel: 1.6,
        bandLabel: 'Developing Reader',
      },
    })).json();
    assert.equal(readingRes.result.structuredContent.recorded, true);
    assert.equal(JSON.parse(row.document_json).readingProfiles['stu-1'].level, 1.6);

    const propRes = await (await callRpc('tools/call', {
      name: 'propose_curriculum',
      arguments: {
        assignmentPath: 'curriculum/grade-1/language-arts/lessons/digraphs-and-decodable-reading.md',
        title: 'Digraphs Lesson',
        proposedContent: '# Lesson\nContent',
      },
    })).json();
    assert.equal(propRes.result.structuredContent.proposed, true);
    assert.equal(proposals.length, 1);
  });
});
