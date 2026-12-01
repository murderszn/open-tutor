import { authenticateRequest } from '../../lib/auth.js';

export async function onRequestGet({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const url = new URL(request.url);
  const account = await authenticateRequest(request, env);
  const joinCode = (
    request.headers.get('X-Classroom-Code') ||
    url.searchParams.get('joinCode') ||
    ''
  ).trim().toUpperCase();

  if (!account && !joinCode) {
    return Response.json({ error: 'Authentication or School Join Code required.' }, { status: 401, headers });
  }

  try {
    let classroom;
    if (account) {
      classroom = await env.DB.prepare(
        'SELECT id, join_code FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(account.id).first();
    } else {
      classroom = await env.DB.prepare(
        'SELECT id, join_code FROM classrooms WHERE UPPER(join_code) = ? OR (join_code IS NULL AND UPPER(json_extract(document_json, \'$.settings.school.joinCode\')) = ?) ORDER BY updated_at DESC LIMIT 1'
      ).bind(joinCode, joinCode).first();
    }

    const filterStatus = url.searchParams.get('status') || 'approved'; // default export approved proposals
    let query = `SELECT * FROM curriculum_proposals WHERE (school_id = ? OR UPPER(join_code) = ?)`;
    const params = [classroom?.id || '', classroom?.join_code?.toUpperCase() || joinCode];

    if (filterStatus !== 'all') {
      query += ` AND status = ?`;
      params.push(filterStatus);
    }
    query += ` ORDER BY created_at ASC`;

    const { results } = await env.DB.prepare(query).bind(...params).all();

    return Response.json({
      school: classroom?.join_code || joinCode,
      exportedAt: new Date().toISOString(),
      count: results?.length || 0,
      proposals: results || [],
    }, { status: 200, headers });
  } catch (err) {
    return Response.json({ error: 'Export failed', details: err.message }, { status: 500, headers });
  }
}
