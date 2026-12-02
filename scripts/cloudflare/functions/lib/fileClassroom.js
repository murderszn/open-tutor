import { authenticateRequest } from './auth.js';

export async function fileClassroom(request, env) {
  if (request.headers.has('Authorization')) {
    const account = await authenticateRequest(request, env);
    return account && env.DB.prepare('SELECT id FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1').bind(account.id).first();
  }
  const code = request.headers.get('X-Classroom-Code')?.trim().toUpperCase();
  if (!/^OT-[A-F0-9]{32}$/.test(code || '')) return null;
  return env.DB.prepare('SELECT id FROM classrooms WHERE join_code = ?').bind(code).first();
}
