import { hashPassword, signJwt } from '../../lib/auth.js';

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };
  if (!env.JWT_SECRET) return Response.json({ error: 'Account registration is unavailable.' }, { status: 503, headers });

  try {
    const body = await request.json().catch(() => ({}));
    const { email, password, displayName } = body || {};

    if (!email || typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email)) {
      return Response.json({ error: 'A valid email address is required.' }, { status: 400, headers });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return Response.json({ error: 'Password must be at least 6 characters long.' }, { status: 400, headers });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await env.DB.prepare(
      'SELECT id FROM accounts WHERE email = ? COLLATE NOCASE'
    ).bind(normalizedEmail).first();

    if (existing) {
      return Response.json({ error: 'An account with this email already exists.' }, { status: 409, headers });
    }

    const passwordHash = await hashPassword(password);
    const accountId = `acc_${crypto.randomUUID()}`;
    const classroomId = `cls_${crypto.randomUUID()}`;
    const name = (displayName && typeof displayName === 'string') ? displayName.trim() : normalizedEmail.split('@')[0];

    const joinCode = 'OT-' + crypto.randomUUID().replaceAll('-', '').toUpperCase();
    const initialClassroom = {
      version: 1,
      students: [],
      activeStudentId: '',
      tasks: [],
      submissions: {},
      drafts: {},
      bookmarks: [],
      notes: {},
      educator: name,
      settings: { school: { joinCode } },
      updatedAt: new Date().toISOString()
    };

    // Insert account and initial classroom in a batch transaction
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO accounts (id, auth_subject, email, password_hash, display_name, role) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(accountId, normalizedEmail, normalizedEmail, passwordHash, name, 'educator'),
      env.DB.prepare(
        'INSERT INTO classrooms (id, owner_id, title, settings_json, document_json, version, updated_at, join_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(classroomId, accountId, `${name}'s Classroom`, '{}', JSON.stringify(initialClassroom), 1, initialClassroom.updatedAt, joinCode)
    ]);

    const token = await signJwt({ userId: accountId, role: 'educator' }, env.JWT_SECRET);

    return Response.json({
      token,
      user: {
        id: accountId,
        email: normalizedEmail,
        displayName: name,
        role: 'educator'
      }
    }, { status: 201, headers });
  } catch (error) {
    return Response.json({ error: 'Server error while registering account.' }, { status: 500, headers });
  }
}
