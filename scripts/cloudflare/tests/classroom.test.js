import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { signJwt } from '../functions/lib/auth.js';
import { onRequestGet, onRequestPut } from '../functions/api/classroom/index.js';
import { onRequestPost as syncEndpoint } from '../functions/api/classroom/sync.js';
import { onRequestGet as joinEndpoint } from '../functions/api/classroom/join.js';

describe('Cloudflare Classroom API & D1 Sync Engine', () => {
  const secret = 'cf_classroom_test_secret_123';
  const accountId = 'acc_test_educator_001';

  async function createAuthHeaders() {
    const token = await signJwt({ userId: accountId, role: 'educator' }, secret);
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  function createMockClassroomDb(initialClassroom) {
    let classroom = initialClassroom ? { ...initialClassroom } : null;

    return {
      prepare(query) {
        return {
          bind(...args) {
            return {
              async first() {
                if (query.includes('FROM accounts WHERE id = ?')) {
                  if (args[0] === accountId) {
                    return { id: accountId, email: 'teacher@school.org', display_name: 'Teacher Jane', role: 'educator' };
                  }
                  return null;
                }
                if (query.includes('FROM classrooms WHERE owner_id = ?')) {
                  return classroom;
                }
                if (query.includes('join_code') || query.includes('joinCode')) {
                  return classroom;
                }
                return null;
              },
              async run() {
                if (query.includes('UPDATE classrooms SET')) {
                  classroom.document_json = args[0];
                  classroom.version = args[1];
                  classroom.updated_at = args[args.length - 2] || args[2];
                  if (args.length >= 4) classroom.join_code = args[2];
                  return { success: true };
                }
                if (query.includes('INSERT INTO classrooms')) {
                  classroom = {
                    id: args[0],
                    owner_id: args[1],
                    title: args[2],
                    document_json: args[4],
                    version: args[5],
                    updated_at: args[6]
                  };
                  return { success: true };
                }
                return { success: true };
              }
            };
          }
        };
      }
    };
  }

  test('GET /api/classroom returns existing classroom document', async () => {
    const headers = await createAuthHeaders();
    const storedDoc = {
      version: 1,
      students: [{ id: 's1', nickname: 'Alex', grade: '3' }],
      tasks: [],
      updatedAt: '2026-10-14T10:00:00Z'
    };
    const db = createMockClassroomDb({
      id: 'cls_1',
      owner_id: accountId,
      document_json: JSON.stringify(storedDoc),
      version: 1,
      updated_at: storedDoc.updatedAt
    });

    const req = new Request('https://open-tutor.pages.dev/api/classroom', { headers });
    const res = await onRequestGet({ request: req, env: { DB: db, JWT_SECRET: secret } });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.students.length, 1);
    assert.equal(data.students[0].nickname, 'Alex');
  });

  test('PUT /api/classroom detects concurrency conflict when server is newer', async () => {
    const headers = await createAuthHeaders();
    const serverTime = '2026-10-14T12:00:00Z';
    const clientTime = '2026-10-14T11:00:00Z'; // Client is 1 hour stale

    const db = createMockClassroomDb({
      id: 'cls_1',
      owner_id: accountId,
      document_json: JSON.stringify({ version: 2, students: [], tasks: [] }),
      version: 2,
      updated_at: serverTime
    });

    const payload = {
      classroom: { version: 1, students: [], tasks: [] },
      lastKnownUpdatedAt: clientTime
    };

    const req = new Request('https://open-tutor.pages.dev/api/classroom', {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload)
    });

    const res = await onRequestPut({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 409);
    const data = await res.json();
    assert.ok(data.error.includes('Conflict'));
  });

  test('POST /api/classroom/sync pulls newer data when server is ahead', async () => {
    const headers = await createAuthHeaders();
    const serverTime = '2026-10-14T15:00:00Z';
    const clientTime = '2026-10-14T12:00:00Z';

    const db = createMockClassroomDb({
      id: 'cls_1',
      owner_id: accountId,
      document_json: JSON.stringify({ version: 2, students: [{ id: 's2', nickname: 'Maya', grade: '5' }] }),
      version: 2,
      updated_at: serverTime
    });

    const req = new Request('https://open-tutor.pages.dev/api/classroom/sync', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        classroom: { version: 1, students: [] },
        clientUpdatedAt: clientTime
      })
    });

    const res = await syncEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'pulled');
    assert.equal(data.classroom.students[0].nickname, 'Maya');
  });

  test('POST /api/classroom/sync pushes client data when client is ahead', async () => {
    const headers = await createAuthHeaders();
    const serverTime = '2026-10-14T12:00:00Z';
    const clientTime = '2026-10-14T16:00:00Z';

    const db = createMockClassroomDb({
      id: 'cls_1',
      owner_id: accountId,
      document_json: JSON.stringify({ version: 1, students: [] }),
      version: 1,
      updated_at: serverTime
    });

    const req = new Request('https://open-tutor.pages.dev/api/classroom/sync', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        classroom: { version: 2, students: [{ id: 's3', nickname: 'Liam', grade: '1' }] },
        clientUpdatedAt: clientTime
      })
    });

    const res = await syncEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'pushed');
    assert.equal(data.classroom.students[0].nickname, 'Liam');
  });

  test('GET /api/classroom/join returns classroom by join code without educator login', async () => {
    const doc = {
      version: 1,
      students: [{ id: 's4', nickname: 'Zara', grade: '4' }],
      tasks: [],
      settings: { school: { name: 'Acorn Academy', joinCode: 'OT-9999' } }
    };
    const db = createMockClassroomDb({
      id: 'cls_2',
      owner_id: accountId,
      join_code: 'OT-9999',
      title: 'Acorn Academy',
      document_json: JSON.stringify(doc),
      version: 1,
      updated_at: '2026-10-14T10:00:00Z'
    });

    const req = new Request('https://open-tutor.pages.dev/api/classroom/join?code=OT-9999');
    const res = await joinEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'success');
    assert.equal(data.schoolName, 'Acorn Academy');
    assert.equal(data.classroom.students[0].nickname, 'Zara');
  });

  test('POST /api/classroom/sync allows student sync using X-Classroom-Code header without auth token', async () => {
    const serverDoc = {
      version: 1,
      students: [{ id: 's5', nickname: 'Noah', grade: '2' }],
      tasks: [{ id: 't1', studentId: 's5', title: 'Math Addition', status: 'Pending' }],
      submissions: {},
      settings: { school: { joinCode: 'OT-8888' } }
    };
    const db = createMockClassroomDb({
      id: 'cls_3',
      owner_id: accountId,
      join_code: 'OT-8888',
      document_json: JSON.stringify(serverDoc),
      version: 1,
      updated_at: '2026-10-14T09:00:00Z'
    });

    // Student completed a task and submits it from a tablet
    const studentDoc = {
      ...serverDoc,
      tasks: [{ id: 't1', studentId: 's5', title: 'Math Addition', status: 'Submitted' }],
      submissions: { t1: { text: 'Answers: 4, 8, 12', submittedAt: '2026-10-14T11:00:00Z' } }
    };

    const req = new Request('https://open-tutor.pages.dev/api/classroom/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Classroom-Code': 'OT-8888'
      },
      body: JSON.stringify({
        classroom: studentDoc,
        clientUpdatedAt: '2026-10-14T11:00:00Z',
        joinCode: 'OT-8888'
      })
    });

    const res = await syncEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'pushed');
    assert.equal(data.classroom.tasks[0].status, 'Submitted');
    assert.ok(data.classroom.submissions.t1);
  });
});
