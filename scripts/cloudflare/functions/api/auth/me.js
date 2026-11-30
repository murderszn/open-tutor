import { authenticateRequest } from '../../lib/auth.js';

export async function onRequestGet({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  if (!account) {
    return Response.json({ error: 'Authentication required. Please sign in.' }, { status: 401, headers });
  }

  return Response.json({
    user: {
      id: account.id,
      email: account.email,
      displayName: account.display_name,
      role: account.role
    }
  }, { status: 200, headers });
}
