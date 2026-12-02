import { validateClassroom } from '../../../../../frontend/src/state/model.js';
import { authenticateRequest } from '../../lib/auth.js';

function parseDocument(rawJson, fallbackName) {
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      // Fall through
    }
  }
  return {
    version: 1,
    students: [],
    activeStudentId: '',
    tasks: [],
    submissions: {},
    drafts: {},
    bookmarks: [],
    notes: {},
    educator: fallbackName || '',
    settings: {},
    updatedAt: new Date().toISOString()
  };
}

function timeOf(value) {
  if (typeof value !== 'string' || !value) return 0;
  const time = Date.parse(value);
  return Number.isFinite(time) ? time : 0;
}

function submissionTime(submission) {
  if (!submission) return 0;
  // A genuine educator review is newer evidence than its original submission.
  return Math.max(timeOf(submission.submittedAt), submission.acknowledged ? 0 : timeOf(submission.review?.reviewedAt));
}

export function mergeStudentClassroom(serverDoc, clientDoc) {
  const taskMap = new Map((serverDoc.tasks || []).map(task => [task.id, { ...task }]));
  const submissions = { ...(serverDoc.submissions || {}) };
  const clientSubmissions = clientDoc.submissions || {};

  for (const task of (clientDoc.tasks || [])) {
    const existing = taskMap.get(task.id);
    if (!existing) {
      taskMap.set(task.id, { ...task });
      continue;
    }
    const serverSub = submissions[task.id];
    const clientSub = clientSubmissions[task.id];
    const serverUndo = timeOf(existing.acknowledgementUndoneAt);
    const clientUndo = timeOf(task.acknowledgementUndoneAt);
    const undo = Math.max(serverUndo, clientUndo);

    // A marker is a tombstone for acknowledgements no newer than the undo.
    // It never deletes real submitted work or a genuine review.
    if (undo && (!serverSub || serverSub.acknowledged) && (!clientSub || clientSub.acknowledged)) {
      const latestAck = Math.max(submissionTime(serverSub), submissionTime(clientSub));
      if (undo >= latestAck) {
        delete submissions[task.id];
        taskMap.set(task.id, { ...existing, status: 'Pending', acknowledgementUndoneAt: clientUndo > serverUndo ? task.acknowledgementUndoneAt : existing.acknowledgementUndoneAt });
        continue;
      }
    }

    const clientIsStaleAck = Boolean(clientSub?.acknowledged && undo >= submissionTime(clientSub));
    const acceptedClient = clientSub && !clientIsStaleAck &&
      !(clientSub.acknowledged && serverSub && !serverSub.acknowledged) &&
      (!serverSub || submissionTime(clientSub) > submissionTime(serverSub));
    if (acceptedClient) {
      submissions[task.id] = clientSub;
      const next = { ...existing, status: clientSub.acknowledged ? 'Completed' : 'Submitted' };
      if (timeOf(clientSub.submittedAt) > undo) delete next.acknowledgementUndoneAt;
      taskMap.set(task.id, next);
    } else if (serverSub?.acknowledged && submissionTime(serverSub) > undo) {
      const next = { ...existing, status: 'Completed' };
      delete next.acknowledgementUndoneAt;
      taskMap.set(task.id, next);
    } else if (!clientSub && task.status === 'In Progress' && existing.status === 'Pending' && !undo) {
      taskMap.set(task.id, { ...existing, status: 'In Progress' });
    }
  }

  // New client tasks may bring a first submission; never resurrect an old
  // acknowledgement behind a marker already held by the server.
  for (const [taskId, sub] of Object.entries(clientSubmissions)) {
    if (taskMap.has(taskId) && !submissions[taskId]) {
      const undo = timeOf(taskMap.get(taskId)?.acknowledgementUndoneAt);
      if (!sub.acknowledged || timeOf(sub.submittedAt) > undo) submissions[taskId] = sub;
    }
  }

  return {
    ...serverDoc,
    tasks: Array.from(taskMap.values()),
    submissions,
    drafts: { ...(serverDoc.drafts || {}), ...(clientDoc.drafts || {}) },
    notes: { ...(serverDoc.notes || {}), ...(clientDoc.notes || {}) },
  };
}

function mergeStudents(serverStudents = [], clientStudents = []) {
  const map = new Map();
  for (const s of (serverStudents || [])) {
    if (s && s.id) map.set(s.id, s);
  }
  for (const s of (clientStudents || [])) {
    if (s && s.id) {
      if (map.has(s.id)) {
        map.set(s.id, { ...map.get(s.id), ...s });
      } else {
        map.set(s.id, s);
      }
    }
  }
  return Array.from(map.values());
}

function mergeRecentLearnerWork(serverDoc, clientDoc, clientTime) {
  const learnerId = clientDoc.session?.role === 'student' ? clientDoc.session.studentId : null;
  const tasks = (clientDoc.tasks || []).filter(task => {
    const sub = clientDoc.submissions?.[task.id];
    if (timeOf(task.acknowledgementUndoneAt) || sub?.acknowledged) return true;
    return learnerId && task.studentId === learnerId && task.status === 'Submitted' &&
      sub && !sub.review && timeOf(sub.submittedAt) > clientTime;
  });
  if (!tasks.length) return null;

  const submissions = Object.fromEntries(tasks.flatMap(task => {
    const sub = clientDoc.submissions?.[task.id];
    return sub ? [[task.id, sub]] : [];
  }));
  const merged = mergeStudentClassroom(serverDoc, { tasks, submissions });
  for (const task of tasks) {
    const sub = submissions[task.id];
    const draft = clientDoc.drafts?.[task.id];
    if (sub && merged.submissions[task.id] === sub && typeof draft === 'string') merged.drafts[task.id] = draft;
  }
  if (JSON.stringify(merged.tasks) === JSON.stringify(serverDoc.tasks || []) &&
      JSON.stringify(merged.submissions) === JSON.stringify(serverDoc.submissions || {})) return null;
  return merged;
}

function mergeRecentReviews(serverDoc, clientDoc) {
  const submissions = { ...(serverDoc.submissions || {}) };
  const clientTasks = new Map((clientDoc.tasks || []).map(task => [task.id, task]));
  let changed = false;
  const tasks = (serverDoc.tasks || []).map(task => {
    const work = submissions[task.id];
    const candidate = clientDoc.submissions?.[task.id];
    const submittedAt = work?.submittedAt;
    const review = candidate?.review;
    if (!submittedAt || work.acknowledged || candidate?.submittedAt !== submittedAt ||
        timeOf(review?.reviewedAt) <= submissionTime(work)) return task;
    const clientTask = clientTasks.get(task.id);
    if (!clientTask || !['Completed', 'In Progress'].includes(clientTask.status)) return task;
    submissions[task.id] = { ...work, review };
    changed = true;
    return { ...task, status: clientTask.status };
  });
  return changed ? { ...serverDoc, tasks, submissions } : null;
}

function mergeLearnerEdit(server, client, id) {
  const assigned = new Map(server.tasks.map(task => [task.id, task.studentId]));
  const tasks = client.tasks.filter(task => task.studentId === id && (!assigned.has(task.id) || assigned.get(task.id) === id));
  const ids = new Set(tasks.map(task => task.id));
  const ownTasks = records => Object.fromEntries(Object.entries(records || {}).filter(([key]) => ids.has(key)));
  const merged = mergeStudentClassroom(server, {
    tasks, drafts: ownTasks(client.drafts), submissions: ownTasks(client.submissions),
    notes: Object.hasOwn(client.notes, id) ? { [id]: client.notes[id] } : {},
  });
  for (const field of ['preferences', 'readingProfiles']) {
    if (Object.hasOwn(client[field] || {}, id)) merged[field] = { ...server[field], [id]: client[field][id] };
  }
  merged.attachments = { ...server.attachments, ...ownTasks(client.attachments) };
  merged.bookmarks = client.bookmarks;
  const profile = client.students.find(student => student.id === id);
  merged.students = server.students.map(student => student.id === id && profile?.avatar ? { ...student, avatar: profile.avatar } : student);
  return merged;
}

async function savePendingEdit({ env, current, account, clientClassroom, body, headers }) {
  const conflict = () => Response.json({ error: 'Another device saved changes. Your edits are still on this device.' }, { status: 409, headers });
  if (!current) return conflict();
  const server = parseDocument(current.document_json, account?.display_name);
  const receipt = classroom => Response.json({ status: 'pushed', mutationId: body.mutationId, classroom }, { headers });
  if (server.lastMutationId === body.mutationId) return receipt({ ...server, updatedAt: current.updated_at });
  if (current.updated_at !== body.baseUpdatedAt || (server.scheduleRevision && server.scheduleRevision !== clientClassroom.scheduleRevision)) return conflict();
  let document;
  try {
    const client = validateClassroom(clientClassroom);
    if (account) {
      document = client;
    } else {
      const id = client.session?.studentId;
      if (!id || client.session?.role !== 'student' || !server.students.some(student => student.id === id)) {
        return Response.json({ error: 'Choose your learner profile before editing.' }, { status: 403, headers });
      }
      document = mergeLearnerEdit(server, client, id);
    }
    const joinCode = current.join_code || server.settings?.school?.joinCode || 'OT-' + crypto.randomUUID().replaceAll('-', '').toUpperCase();
    const updatedAt = new Date(Math.max(Date.now(), Date.parse(current.updated_at) + 1)).toISOString();
    document = validateClassroom({ ...document, session: null, lastMutationId: body.mutationId, updatedAt,
      settings: { ...document.settings, school: { ...document.settings?.school, joinCode } } });
  } catch (error) {
    return Response.json({ error: error.message || 'Invalid classroom edit.' }, { status: 400, headers });
  }
  const result = await env.DB.prepare(
    'UPDATE classrooms SET document_json = ?, version = ?, join_code = ?, updated_at = ? WHERE id = ? AND version = ?'
  ).bind(JSON.stringify(document), current.version + 1, document.settings.school.joinCode, document.updatedAt, current.id, current.version).run();
  if (result.meta?.changes === 0) return conflict();
  return receipt(document);
}

export async function onRequestPost({ request, env }, attempt = 0) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  const body = await request.json().catch(() => ({}));
  const { classroom: clientClassroom, clientUpdatedAt } = body || {};

  if (!clientClassroom || typeof clientClassroom !== 'object') {
    return Response.json({ error: 'Classroom data is required for sync.' }, { status: 400, headers });
  }

  const autosave = Object.hasOwn(body, 'mutationId');
  if (autosave && (typeof body.mutationId !== 'string' || !body.mutationId || body.mutationId.length > 100 || !body.baseUpdatedAt)) {
    return Response.json({ error: 'Open your classroom before saving edits.' }, { status: 400, headers });
  }
  if (autosave && !account && (request.headers.has('Authorization') || !request.headers.get('X-Classroom-Code'))) {
    return Response.json({ error: 'Sign in or join your school again.' }, { status: 401, headers });
  }
  const joinCodeHeader = (
    request.headers.get('X-Classroom-Code') ||
    body?.joinCode ||
    clientClassroom?.settings?.school?.joinCode ||
    ''
  ).trim().toUpperCase();

  if (!account && !joinCodeHeader) {
    return Response.json({ error: 'Authentication or valid Classroom Code required. Please sign in or join with a school code.' }, { status: 401, headers });
  }

  try {
    let current;
    let isStudentSession = clientClassroom.session?.role === 'student';

    if (account) {
      current = await env.DB.prepare(
        'SELECT id, owner_id, document_json, version, updated_at, join_code FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(account.id).first();
    } else if (joinCodeHeader) {
      isStudentSession = true;
      current = await env.DB.prepare(
        'SELECT id, owner_id, document_json, version, updated_at, join_code FROM classrooms WHERE UPPER(join_code) = ? OR (join_code IS NULL AND UPPER(json_extract(document_json, \'$.settings.school.joinCode\')) = ?) ORDER BY updated_at DESC LIMIT 1'
      ).bind(joinCodeHeader, joinCodeHeader).first();

      if (!current) {
        return Response.json({ error: 'Classroom matching the provided join code was not found.' }, { status: 404, headers });
      }
    }

    if (autosave) return await savePendingEdit({ env, current, account, clientClassroom, body, headers });
    const clientTime = clientUpdatedAt ? new Date(clientUpdatedAt).getTime() : 0;
    const serverTime = current?.updated_at ? new Date(current.updated_at).getTime() : 0;

    // Determine canonical joinCode to persist
    const extractedJoinCode = (
      current?.join_code ||
      clientClassroom?.settings?.school?.joinCode ||
      joinCodeHeader ||
      (clientClassroom.students?.[0]?.id ? `OT-${clientClassroom.students[0].id.slice(-4).toUpperCase()}` : 'OT-1001')
    ).toUpperCase();

    const serverDoc = parseDocument(current?.document_json, account?.display_name);
    const staleSchedule = serverDoc.scheduleRevision &&
      serverDoc.scheduleRevision !== clientClassroom.scheduleRevision;
    const workMerge = current && (isStudentSession
      ? mergeRecentLearnerWork(serverDoc, clientClassroom, clientTime)
      : mergeRecentReviews(serverDoc, clientClassroom));
    if (staleSchedule && !workMerge) {
      return Response.json({
        status: 'pulled',
        classroom: { ...serverDoc, updatedAt: current.updated_at },
      }, { status: 200, headers });
    }
    const serverHasContent = Boolean(serverDoc.students?.length || serverDoc.tasks?.length);
    const clientHasContent = Boolean(clientClassroom.students?.length || clientClassroom.tasks?.length);

    // Safeguard: If server already has students/tasks and client is empty, ALWAYS pull server state
    if (current && serverHasContent && !clientHasContent) {
      serverDoc.version = 1;
      serverDoc.updatedAt = current.updated_at;
      return Response.json({
        status: 'pulled',
        classroom: serverDoc
      }, { status: 200, headers });
    }

    // Multi-device sync: If server has students that the client is missing, merge and pull
    const clientMissingServerStudents = (serverDoc.students || []).some(
      s => !(clientClassroom.students || []).some(c => c.id === s.id)
    );
    if (current && clientMissingServerStudents && !workMerge) {
      const mergedStudents = mergeStudents(serverDoc.students, clientClassroom.students);
      const mergedDoc = {
        ...serverDoc,
        version: 1,
        students: mergedStudents,
        updatedAt: current.updated_at,
      };
      return Response.json({
        status: 'pulled',
        classroom: mergedDoc
      }, { status: 200, headers });
    }

    // Task events can be newer than their own server record even when an
    // unrelated update gives the server a newer classroom timestamp.
    const clientAhead = clientTime > serverTime + 1000;
    if (clientAhead || !current || workMerge) {
      const newVersion = (current?.version || 1) + 1;
      const now = new Date().toISOString();

      let mergedDoc;
      if (workMerge && (staleSchedule || !clientAhead)) {
        mergedDoc = workMerge;
      } else if (isStudentSession && current) {
        mergedDoc = mergeStudentClassroom(serverDoc, clientClassroom);
      } else if (current) {
        // Educator push: merge students with server so students created on other devices are preserved
        const mergedStudents = mergeStudents(serverDoc.students, clientClassroom.students);
        mergedDoc = { ...clientClassroom, students: mergedStudents };
      } else {
        mergedDoc = { ...clientClassroom };
      }

      const updatedDoc = {
        ...mergedDoc,
        version: 1,
        updatedAt: now,
        settings: {
          ...(mergedDoc.settings || {}),
          school: {
            ...(mergedDoc.settings?.school || {}),
            joinCode: extractedJoinCode,
          }
        }
      };

      if (current) {
        const saved = await env.DB.prepare(
          'UPDATE classrooms SET document_json = ?, version = ?, join_code = ?, updated_at = ? WHERE id = ? AND version = ?'
        ).bind(JSON.stringify(updatedDoc), newVersion, extractedJoinCode, now, current.id, current.version).run();
        if (saved.meta?.changes === 0) {
          if (attempt >= 2) return Response.json({ error: 'The classroom is changing on another device. OpenTutor will retry the sync.' }, { status: 409, headers });
          return onRequestPost({ request: new Request(request.url, { method: 'POST', headers: request.headers, body: JSON.stringify(body) }), env }, attempt + 1);
        }
      } else if (account) {
        const newId = `cls_${crypto.randomUUID()}`;
        await env.DB.prepare(
          'INSERT INTO classrooms (id, owner_id, title, settings_json, document_json, version, join_code, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(newId, account.id, `${account.display_name || 'Homeschool'} Classroom`, '{}', JSON.stringify(updatedDoc), newVersion, extractedJoinCode, now).run();
      }

      return Response.json({
        status: staleSchedule ? 'pulled' : 'pushed',
        classroom: updatedDoc
      }, { status: 200, headers });
    }

    // Server is ahead by > 1s: Return server state to client
    if (serverTime > clientTime + 1000) {
      serverDoc.updatedAt = current.updated_at;
      return Response.json({
        status: 'pulled',
        classroom: serverDoc
      }, { status: 200, headers });
    }

    // Already in sync
    serverDoc.updatedAt = current.updated_at;
    return Response.json({
      status: 'synced',
      classroom: serverDoc
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to sync classroom data: ' + (error?.message || 'Unknown error') }, { status: 500, headers });
  }
}
