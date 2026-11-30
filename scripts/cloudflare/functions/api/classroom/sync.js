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

function mergeStudentClassroom(serverDoc, clientDoc) {
  // Merge tasks: union by task id
  const taskMap = new Map();
  for (const t of (serverDoc.tasks || [])) {
    taskMap.set(t.id, t);
  }
  for (const t of (clientDoc.tasks || [])) {
    if (!taskMap.has(t.id)) {
      // Newly assigned task by student (e.g. Study Ahead)
      taskMap.set(t.id, t);
    } else {
      const existing = taskMap.get(t.id);
      if (t.status === 'Submitted' || (t.status === 'In Progress' && existing.status === 'Pending')) {
        taskMap.set(t.id, { ...existing, status: t.status });
      }
    }
  }

  // Merge submissions (latest submittedAt wins)
  const submissions = { ...(serverDoc.submissions || {}) };
  for (const [taskId, sub] of Object.entries(clientDoc.submissions || {})) {
    const existing = submissions[taskId];
    if (!existing || new Date(sub.submittedAt || 0) >= new Date(existing.submittedAt || 0)) {
      submissions[taskId] = sub;
    }
  }

  // Merge drafts
  const drafts = { ...(serverDoc.drafts || {}), ...(clientDoc.drafts || {}) };

  // Merge notes
  const notes = { ...(serverDoc.notes || {}), ...(clientDoc.notes || {}) };

  return {
    ...serverDoc,
    tasks: Array.from(taskMap.values()),
    submissions,
    drafts,
    notes,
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

export async function onRequestPost({ request, env }) {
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
    let isStudentSession = false;

    if (account) {
      current = await env.DB.prepare(
        'SELECT id, owner_id, document_json, version, updated_at, join_code FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(account.id).first();
    } else if (joinCodeHeader) {
      isStudentSession = true;
      current = await env.DB.prepare(
        'SELECT id, owner_id, document_json, version, updated_at, join_code FROM classrooms WHERE UPPER(join_code) = ? OR document_json LIKE ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(joinCodeHeader, `%"joinCode":"${joinCodeHeader}"%`).first();

      if (!current) {
        return Response.json({ error: 'Classroom matching the provided join code was not found.' }, { status: 404, headers });
      }
    }

    const clientTime = clientUpdatedAt ? new Date(clientUpdatedAt).getTime() : 0;
    const serverTime = current?.updated_at ? new Date(current.updated_at).getTime() : 0;

    // Determine canonical joinCode to persist
    const extractedJoinCode = (
      clientClassroom?.settings?.school?.joinCode ||
      current?.join_code ||
      joinCodeHeader ||
      (clientClassroom.students?.[0]?.id ? `OT-${clientClassroom.students[0].id.slice(-4).toUpperCase()}` : 'OT-1001')
    ).toUpperCase();

    const serverDoc = parseDocument(current?.document_json, account?.display_name);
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
    if (current && clientMissingServerStudents) {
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

    // Client is ahead by > 1s: Push client state into D1
    if (clientTime > serverTime + 1000 || !current) {
      const newVersion = (current?.version || 1) + 1;
      const now = new Date().toISOString();

      let mergedDoc;
      if (isStudentSession && current) {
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
        await env.DB.prepare(
          'UPDATE classrooms SET document_json = ?, version = ?, join_code = ?, updated_at = ? WHERE id = ?'
        ).bind(JSON.stringify(updatedDoc), newVersion, extractedJoinCode, now, current.id).run();
      } else if (account) {
        const newId = `cls_${crypto.randomUUID()}`;
        await env.DB.prepare(
          'INSERT INTO classrooms (id, owner_id, title, settings_json, document_json, version, join_code, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(newId, account.id, `${account.display_name || 'Homeschool'} Classroom`, '{}', JSON.stringify(updatedDoc), newVersion, extractedJoinCode, now).run();
      }

      return Response.json({
        status: 'pushed',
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
