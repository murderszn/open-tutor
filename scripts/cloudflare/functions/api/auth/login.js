import { verifyPassword, signJwt } from '../../lib/auth.js';

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };
  if (!env.JWT_SECRET) return Response.json({ error: 'Account sign-in is unavailable.' }, { status: 503, headers });

  try {
    const body = await request.json().catch(() => ({}));
    const { email, password } = body || {};

    if (!email || !password) {
      return Response.json({ error: 'Email and password are required.' }, { status: 400, headers });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const account = await env.DB.prepare(
      'SELECT id, email, password_hash, display_name, role FROM accounts WHERE email = ? COLLATE NOCASE'
    ).bind(normalizedEmail).first();

    if (!account || !account.password_hash) {
      return Response.json({ error: 'Invalid email or password.' }, { status: 401, headers });
    }

    const isValid = await verifyPassword(password, account.password_hash);
    if (!isValid) {
      return Response.json({ error: 'Invalid email or password.' }, { status: 401, headers });
    }

    const token = await signJwt({ userId: account.id, role: account.role }, env.JWT_SECRET);

    return Response.json({
      token,
      user: {
        id: account.id,
        email: account.email,
        displayName: account.display_name,
        role: account.role
      }
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Server error during sign in.' }, { status: 500, headers });
  }
}
