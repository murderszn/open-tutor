import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { signJwt } from '../functions/lib/auth.js';
import { onRequestGet, onRequestPut } from '../functions/api/classroom/index.js';
import { onRequestPost as syncEndpoint, mergeStudentClassroom } from '../functions/api/classroom/sync.js';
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

  function createMockClassroomDb(initialClassroom, onVersionedUpdate) {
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
                  if (query.includes('AND version = ?')) {
                    onVersionedUpdate?.(classroom);
                    if (classroom.version !== args[5]) return { success: true, meta: { changes: 0 } };
                  }
                  classroom.document_json = args[0];
                  classroom.version = args[1];
                  classroom.updated_at = query.includes('AND version = ?') ? args[3] : args[args.length - 2] || args[2];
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

  test('autosave acknowledges the edit, accepts a retry and rejects a stale second device', async () => {
    const updatedAt = new Date().toISOString();
    const doc = { version: 1, students: [], tasks: [], activeStudentId: '', drafts: {}, notes: {}, bookmarks: [], submissions: {}, updatedAt };
    const db = createMockClassroomDb({ id: 'cls_save', document_json: JSON.stringify(doc), version: 1, updated_at: updatedAt });
    const env = { DB: db, JWT_SECRET: secret };
    const headers = await createAuthHeaders();
    const send = (mutationId, text) => syncEndpoint({ env, request: new Request('https://example.com/api/classroom/sync', {
      method: 'POST', headers, body: JSON.stringify({ mutationId, baseUpdatedAt: updatedAt, classroom: { ...doc, notes: { educator: text } } }),
    }) });
    const first = await (await send('first', 'Saved from the scratchpad')).json();
    assert.equal(first.mutationId, 'first');
    assert.equal(first.classroom.notes.educator, 'Saved from the scratchpad');
    assert.notEqual(first.classroom.updatedAt, updatedAt);
    assert.deepEqual(await (await send('first', 'Saved from the scratchpad')).json(), first);
    assert.equal((await send('second', 'Conflicting change')).status, 409);
    const stored = await (await onRequestGet({ env, request: new Request('https://example.com/api/classroom', { headers }) })).json();
    assert.equal(stored.notes.educator, first.classroom.notes.educator);
  });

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

  test('student sync preserves acknowledgement, undo, and newer work across stale devices', async () => {
    const at = minute => `2026-10-14T10:${String(minute).padStart(2, '0')}:00.000Z`;
    const task = { id: 't1', studentId: 's5', title: 'Read', status: 'Pending' };
    const doc = { version: 1, students: [{ id: 's5' }], tasks: [task], submissions: {}, settings: { school: { joinCode: 'OT-8888' } } };
    const ack = { text: '', acknowledged: true, submittedAt: at(1), review: null };
    const completed = { ...doc, tasks: [{ ...task, status: 'Completed' }], submissions: { t1: ack } };
    const undo = { ...doc, tasks: [{ ...task, acknowledgementUndoneAt: at(2) }] };
    const db = createMockClassroomDb({ id: 'cls_3', owner_id: accountId, join_code: 'OT-8888', document_json: JSON.stringify(doc), version: 1, updated_at: at(0) });
    const request = async (classroom, updatedAt) => {
      const req = new Request('https://open-tutor.pages.dev/api/classroom/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Classroom-Code': 'OT-8888' }, body: JSON.stringify({ classroom, clientUpdatedAt: updatedAt }) });
      const result = await syncEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
      assert.equal(result.status, 200);
      return (await result.json()).classroom;
    };
    // The event is newer than the task, even when the classroom document is older.
    const pushed = await request(completed, '2026-10-14T09:00:00Z');
    assert.equal(pushed.tasks[0].status, 'Completed');
    assert.deepEqual(pushed.submissions.t1, ack);
    // Exercise ordering directly: the mock database uses real current time for
    // writes, while the learner's event timestamps are independent of sync time.
    const undone = mergeStudentClassroom(pushed, undo);
    assert.equal(undone.tasks[0].status, 'Pending');
    assert.equal(undone.tasks[0].acknowledgementUndoneAt, at(2));
    assert.equal(undone.submissions.t1, undefined);
    const stale = mergeStudentClassroom(undone, completed);
    assert.equal(stale.tasks[0].status, 'Pending');
    assert.equal(stale.submissions.t1, undefined);
    const reack = { ...completed, submissions: { t1: { ...ack, submittedAt: at(3) } } };
    const again = mergeStudentClassroom(stale, reack);
    assert.equal(again.tasks[0].status, 'Completed');
    assert.equal(again.tasks[0].acknowledgementUndoneAt, undefined);
    assert.equal(again.submissions.t1.submittedAt, at(3));

    const reviewed = { ...doc, tasks: [{ ...task, status: 'Reviewed' }], submissions: { t1: { text: 'real work', submittedAt: at(1), review: { reviewedAt: at(4) } } } };
    const protectedReview = mergeStudentClassroom(reviewed, reack);
    assert.equal(protectedReview.tasks[0].status, 'Reviewed');
    assert.equal(protectedReview.submissions.t1.text, 'real work');
    assert.equal(protectedReview.submissions.t1.review.reviewedAt, at(4));
    const protectedUndo = mergeStudentClassroom(reviewed, { ...undo, tasks: [{ ...task, acknowledgementUndoneAt: at(5) }] });
    assert.equal(protectedUndo.tasks[0].status, 'Reviewed');
    assert.equal(protectedUndo.submissions.t1.text, 'real work');
    const realWork = { ...doc, tasks: [{ ...task, status: 'Submitted' }], submissions: { t1: { text: 'new work', submittedAt: at(6), review: null } } };
    const submitted = mergeStudentClassroom(undone, realWork);
    assert.equal(submitted.tasks[0].status, 'Submitted');
    assert.equal(submitted.tasks[0].acknowledgementUndoneAt, undefined);
    assert.equal(submitted.submissions.t1.text, 'new work');
  });


  test('stale acknowledgement cannot overwrite genuine work or merge unrelated stale state', async () => {
    const serverDoc = {
      students: [{ id: 's1' }],
      tasks: [{ id: 't1', status: 'Pending' }, { id: 't2', status: 'Pending' }],
      submissions: {}, drafts: { t2: { text: 'newer server draft' } }, notes: { t2: 'newer server note' },
      settings: { school: { joinCode: 'OT-8888' } },
    };
    const clientDoc = {
      ...serverDoc,
      tasks: [{ id: 't1', status: 'Completed' }, { id: 't2', status: 'Submitted' }],
      submissions: { t1: { acknowledged: true, text: '', submittedAt: '2026-10-14T10:01:00Z', review: null }, t2: { text: 'unrelated stale work', submittedAt: '2026-10-14T10:02:00Z' } },
      drafts: { t2: { text: 'stale draft' } }, notes: { t2: 'stale note' },
    };
    let concurrentWrite = false;
    const db = createMockClassroomDb({ id: 'cls_4', owner_id: accountId, join_code: 'OT-8888', document_json: JSON.stringify(serverDoc), version: 1, updated_at: '2026-10-14T11:00:00Z' }, row => {
      if (concurrentWrite) return;
      concurrentWrite = true;
      row.version += 1;
      row.document_json = JSON.stringify({ ...serverDoc, notes: { ...serverDoc.notes, s2: 'Saved by another session' } });
    });
    const req = new Request('https://open-tutor.pages.dev/api/classroom/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Classroom-Code': 'OT-8888' }, body: JSON.stringify({ classroom: clientDoc, clientUpdatedAt: '2026-10-14T09:00:00Z' }) });
    const res = await syncEndpoint({ request: req, env: { DB: db, JWT_SECRET: secret } });
    const data = await res.json();
    assert.equal(data.classroom.tasks[0].status, 'Completed');
    assert.equal(data.classroom.tasks[1].status, 'Pending');
    assert.equal(data.classroom.submissions.t2, undefined);
    assert.equal(data.classroom.drafts.t2.text, 'newer server draft');
    assert.equal(data.classroom.notes.t2, 'newer server note');
    assert.equal(data.classroom.notes.s2, 'Saved by another session');

    const genuine = { ...serverDoc, tasks: [{ id: 't1', status: 'Submitted' }], submissions: { t1: { text: 'real work', submittedAt: '2026-10-14T09:00:00Z', review: null } } };
    const merged = mergeStudentClassroom(genuine, clientDoc);
    assert.equal(merged.tasks[0].status, 'Submitted');
    assert.equal(merged.submissions.t1.text, 'real work');
  });

  test('a school-code learner turn-in survives a newer unrelated server update and is readable by the educator', async () => {
    const basis = '2026-10-14T10:00:00Z';
    const submission = { submittedAt: '2026-10-14T10:01:00Z', text: 'A written quiz answer', review: null, files: [{ id: 'file-sample' }] };
    const firstTask = { id: 't1', studentId: 's1', status: 'Pending' };
    const otherTask = { id: 't2', studentId: 's2', status: 'Pending' };
    const serverDoc = {
      students: [{ id: 's1' }, { id: 's2' }], tasks: [firstTask, otherTask],
      submissions: {}, drafts: { t2: 'Newer server draft' }, notes: {},
    };
    const db = createMockClassroomDb({ id: 'cls_4', owner_id: accountId, join_code: 'OT-8888', document_json: JSON.stringify(serverDoc), version: 1, updated_at: '2026-10-14T11:00:00Z' });
    const env = { DB: db, JWT_SECRET: secret };
    const learnerData = {
      students: [{ id: 's1' }], session: { role: 'student', studentId: 's1' },
      tasks: [{ ...firstTask, status: 'Submitted' }, { ...otherTask, status: 'Submitted' }],
      submissions: { t1: submission }, drafts: { t1: 'Saved quiz draft', t2: 'Older browser draft' },
    };
    const learnerRequest = new Request('https://open-tutor.pages.dev/api/classroom/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Classroom-Code': 'OT-8888' }, body: JSON.stringify({ classroom: learnerData, clientUpdatedAt: basis }) });
    const pushed = await (await syncEndpoint({ request: learnerRequest, env })).json();
    assert.equal(pushed.status, 'pushed');
    const educatorHeaders = await createAuthHeaders();
    const educatorRequest = new Request('https://open-tutor.pages.dev/api/classroom', { headers: educatorHeaders });
    const classroom = await (await onRequestGet({ request: educatorRequest, env })).json();
    assert.equal(classroom.tasks[0].status, 'Submitted');
    assert.deepEqual(classroom.submissions.t1, submission);
    assert.deepEqual(classroom.drafts, { t1: 'Saved quiz draft', t2: 'Newer server draft' });
    assert.deepEqual(classroom.students, serverDoc.students);
    const feedback = { score: 1, max: 1, feedback: 'Complete.', reviewedAt: '2026-10-14T10:02:00Z' };
    const reviewRequest = new Request('https://open-tutor.pages.dev/api/classroom/sync', {
      method: 'POST', headers: educatorHeaders, body: JSON.stringify({
        classroom: {
          ...classroom, tasks: [{ ...firstTask, status: 'Completed' }, otherTask],
          submissions: { t1: { ...submission, review: feedback } },
        }, clientUpdatedAt: basis,
      }),
    });
    const reviewed = await (await syncEndpoint({ request: reviewRequest, env })).json();
    assert.equal(reviewed.status, 'pushed');
    assert.equal(reviewed.classroom.tasks[0].status, 'Completed');
    assert.deepEqual(reviewed.classroom.submissions.t1.review, feedback);
  });

  test('a newer write from a pre-import browser must first load the restored schedule', async () => {
    const doc = { scheduleRevision: 'imported', tasks: [{ id: 'restored-lesson' }], students: [{ id: 's1' }] };
    const db = createMockClassroomDb({
      id: 'cls_5', document_json: JSON.stringify(doc), version: 2, updated_at: '2026-10-14T10:00:00Z',
    });
    const env = { DB: db, JWT_SECRET: secret };
    const headers = await createAuthHeaders();
    const body = JSON.stringify({ classroom: { tasks: [], students: [{ id: 's1' }] }, clientUpdatedAt: '2026-10-14T11:00:00Z' });
    const request = new Request('https://open-tutor.pages.dev/api/classroom/sync', { method: 'POST', headers, body });
    const result = await (await syncEndpoint({ request, env })).json();
    assert.equal(result.status, 'pulled');
    assert.deepEqual(result.classroom.tasks, doc.tasks);
    const forced = new Request('https://open-tutor.pages.dev/api/classroom?force=true', { method: 'PUT', headers, body });
    assert.equal((await onRequestPut({ request: forced, env })).status, 409);
  });

});
