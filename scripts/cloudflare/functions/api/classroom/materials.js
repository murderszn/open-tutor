import { authenticateRequest } from '../../lib/auth.js';

const headers = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
};

export async function onRequestGet({ request, env }) {
  const path = new URL(request.url).searchParams.get('path');
  if (!path?.startsWith('jfd/') || path.length > 1024 ||
      path.split('/').some(segment => !segment || segment.startsWith('.')) || /[\\\x00-\x1f]/.test(path)) {
    return Response.json({ error: 'Invalid material path.' }, { status: 400, headers });
  }

  const code = request.headers.get('X-Classroom-Code')?.trim().toUpperCase();
  const account = await authenticateRequest(request, env);
  if (!account && !/^OT-[A-F0-9]{32}$/.test(code || '')) {
    return Response.json({ error: 'Join your school to open this material.' }, { status: 403, headers });
  }

  const classroom = account
    ? await env.DB.prepare('SELECT id FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1').bind(account.id).first()
    : await env.DB.prepare('SELECT id FROM classrooms WHERE join_code = ?').bind(code).first();
  const material = classroom && await env.DB.prepare(
    'SELECT body FROM classroom_materials WHERE classroom_id = ? AND path = ?'
  ).bind(classroom.id, path).first();
  if (!material) return Response.json({ error: 'Material unavailable.' }, { status: 404, headers });

  const markdown = /\.md$/i.test(path);
  return new Response(material.body, {
    headers: {
      ...headers,
      'Content-Type': markdown ? 'text/plain; charset=utf-8' : 'application/octet-stream',
      ...(markdown ? {} : { 'Content-Disposition': 'attachment' }),
    }
  });
}
