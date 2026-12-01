function parseDocument(rawJson) {
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed === 'object') return parsed;
    } catch {
      // Fall through
    }
  }
  return null;
}

export async function onRequestGet({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const url = new URL(request.url);
  const code = (url.searchParams.get('code') || '').trim().toUpperCase();

  if (!code) {
    return Response.json({ error: 'Join code is required.' }, { status: 400, headers });
  }

  try {
    const row = await env.DB.prepare(
      'SELECT id, owner_id, title, document_json, version, updated_at, join_code FROM classrooms WHERE UPPER(join_code) = ? OR (join_code IS NULL AND UPPER(json_extract(document_json, \'$.settings.school.joinCode\')) = ?) ORDER BY updated_at DESC LIMIT 1'
    ).bind(code, code).first();

    if (!row) {
      return Response.json({
        error: 'No school or classroom found for this code. Please check the code with your educator.'
      }, { status: 404, headers });
    }

    const doc = parseDocument(row.document_json);
    if (!doc) {
      return Response.json({ error: 'Corrupt classroom data in cloud.' }, { status: 500, headers });
    }

    doc.updatedAt = row.updated_at || doc.updatedAt;
    doc.session = null;

    // Extract school branding summary
    const school = doc.settings?.school || {};
    const schoolName = school.name || row.title || 'Homeschool Academy';

    return Response.json({
      status: 'success',
      classroom: doc,
      joinCode: row.join_code || code,
      schoolName,
      schoolMotto: school.motto || '',
      schoolEmblem: school.emblem || '🏛️',
      bannerId: school.bannerId || 'academy',
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to find classroom: ' + (error?.message || 'Database error') }, { status: 500, headers });
  }
}

export async function onRequestPost(context) {
  const { request } = context;
  try {
    const body = await request.json().catch(() => ({}));
    const code = (body?.code || '').trim().toUpperCase();
    if (code) {
      const url = new URL(request.url);
      url.searchParams.set('code', code);
      return onRequestGet({ ...context, request: new Request(url) });
    }
  } catch {
    // Fall through
  }
  return onRequestGet(context);
}
