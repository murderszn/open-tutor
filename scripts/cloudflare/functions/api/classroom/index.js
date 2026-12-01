import { authenticateRequest } from '../../lib/auth.js';

function normalizeClassroomDocument(rawJson, fallbackName) {
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      // Fall through to fallback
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

export async function onRequestGet({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  if (!account) {
    return Response.json({ error: 'Authentication required. Please sign in.' }, { status: 401, headers });
  }

  try {
    let row = await env.DB.prepare(
      'SELECT id, title, document_json, version, updated_at FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
    ).bind(account.id).first();

    if (!row) {
      const newId = `cls_${crypto.randomUUID()}`;
      const initialDoc = normalizeClassroomDocument(null, account.display_name);
      const now = new Date().toISOString();
      await env.DB.prepare(
        'INSERT INTO classrooms (id, owner_id, title, settings_json, document_json, version, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(newId, account.id, `${account.display_name || 'Homeschool'} Classroom`, '{}', JSON.stringify(initialDoc), 1, now).run();

      row = { id: newId, document_json: JSON.stringify(initialDoc), version: 1, updated_at: now };
    }

    const doc = normalizeClassroomDocument(row.document_json, account.display_name);
    doc.version = 1;
    doc.updatedAt = row.updated_at || doc.updatedAt;

    return Response.json(doc, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to retrieve classroom data.' }, { status: 500, headers });
  }
}

export async function onRequestPut({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  if (!account) {
    return Response.json({ error: 'Authentication required. Please sign in.' }, { status: 401, headers });
  }

  try {
    const url = new URL(request.url);
    const force = url.searchParams.get('force') === 'true';
    const body = await request.json().catch(() => ({}));
    const payload = body?.classroom || body;
    const lastKnownUpdatedAt = body?.lastKnownUpdatedAt || request.headers.get('If-Unmodified-Since');

    if (!payload || typeof payload !== 'object') {
      return Response.json({ error: 'Valid classroom data object is required.' }, { status: 400, headers });
    }

    const current = await env.DB.prepare(
      'SELECT id, document_json, version, updated_at, join_code FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
    ).bind(account.id).first();

    const serverDoc = normalizeClassroomDocument(current?.document_json, account.display_name);
    if (serverDoc.scheduleRevision && serverDoc.scheduleRevision !== payload.scheduleRevision) {
      return Response.json({
        error: 'Cloud has a newer schedule. Use Sync now before uploading from this device.',
        serverClassroom: { ...serverDoc, updatedAt: current.updated_at }
      }, { status: 409, headers });
    }

    if (current && !force && lastKnownUpdatedAt && current.updated_at) {
      const clientTime = new Date(lastKnownUpdatedAt).getTime();
      const serverTime = new Date(current.updated_at).getTime();
      if (serverTime - clientTime > 1000) {
        const serverDoc = normalizeClassroomDocument(current.document_json, account.display_name);
        serverDoc.updatedAt = current.updated_at;
        return Response.json({
          error: 'Conflict: Classroom data has been updated on another device.',
          serverClassroom: serverDoc
        }, { status: 409, headers });
      }
    }

    const newVersion = (current?.version || 1) + 1;
    const now = new Date().toISOString();
    const updatedDoc = {
      ...payload,
      version: 1,
      updatedAt: now
    };
    if (current?.join_code) {
      updatedDoc.settings = {
        ...payload.settings,
        school: { ...payload.settings?.school, joinCode: current.join_code },
      };
    }

    if (current) {
      await env.DB.prepare(
        'UPDATE classrooms SET document_json = ?, version = ?, updated_at = ? WHERE id = ?'
      ).bind(JSON.stringify(updatedDoc), newVersion, now, current.id).run();
    } else {
      const newId = `cls_${crypto.randomUUID()}`;
      await env.DB.prepare(
        'INSERT INTO classrooms (id, owner_id, title, settings_json, document_json, version, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(newId, account.id, `${account.display_name || 'Homeschool'} Classroom`, '{}', JSON.stringify(updatedDoc), newVersion, now).run();
    }

    return Response.json(updatedDoc, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to save classroom data.' }, { status: 500, headers });
  }
}
