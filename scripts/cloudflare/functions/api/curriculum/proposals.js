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

    if (!classroom) {
      return Response.json({ proposals: [] }, { status: 200, headers });
    }

    const { results } = await env.DB.prepare(
      `SELECT * FROM curriculum_proposals 
       WHERE school_id = ? OR UPPER(join_code) = ? 
       ORDER BY created_at DESC LIMIT 100`
    ).bind(classroom.id, classroom.join_code?.toUpperCase() || joinCode).all();

    return Response.json({ proposals: results || [] }, { status: 200, headers });
  } catch (err) {
    return Response.json({ error: 'Failed to load curriculum proposals.', details: err.message }, { status: 500, headers });
  }
}

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  const body = await request.json().catch(() => ({}));
  const joinCode = (
    request.headers.get('X-Classroom-Code') ||
    body?.joinCode ||
    ''
  ).trim().toUpperCase();

  if (!account && !joinCode) {
    return Response.json({ error: 'Authentication or School Join Code required to propose curriculum changes.' }, { status: 401, headers });
  }

  const {
    assignmentId,
    assignmentPath,
    title,
    proposedContent,
    originalContent = '',
    summary = 'AI-assisted assignment revision',
    proposedBy = account?.display_name || 'Learner',
  } = body;

  if (!assignmentPath || !proposedContent) {
    return Response.json({ error: 'Assignment path and proposed content are required.' }, { status: 400, headers });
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

    const proposalId = `prop_${crypto.randomUUID().slice(0, 8)}`;
    const now = Date.now();
    const effectiveJoinCode = classroom?.join_code || joinCode;
    const effectiveSchoolId = classroom?.id || null;

    await env.DB.prepare(
      `INSERT INTO curriculum_proposals 
       (id, school_id, join_code, assignment_id, assignment_path, title, proposed_by, original_content, proposed_content, summary, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
    ).bind(
      proposalId,
      effectiveSchoolId,
      effectiveJoinCode,
      assignmentId || assignmentPath,
      assignmentPath,
      title || assignmentPath,
      proposedBy,
      originalContent,
      proposedContent,
      summary,
      now,
      now
    ).run();

    const created = await env.DB.prepare(
      'SELECT * FROM curriculum_proposals WHERE id = ?'
    ).bind(proposalId).first();

    return Response.json({
      success: true,
      proposal: created,
      message: 'Assignment proposal successfully submitted for educator review.'
    }, { status: 201, headers });
  } catch (err) {
    return Response.json({ error: 'Failed to save curriculum proposal.', details: err.message }, { status: 500, headers });
  }
}

export async function onRequestPatch({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  const body = await request.json().catch(() => ({}));
  const joinCode = (
    request.headers.get('X-Classroom-Code') ||
    body?.joinCode ||
    ''
  ).trim().toUpperCase();

  if (!account && !joinCode) {
    return Response.json({ error: 'Authentication required to update proposal status.' }, { status: 401, headers });
  }

  const { id, status } = body;
  if (!id || !['pending', 'approved', 'rejected'].includes(status)) {
    return Response.json({ error: 'Valid proposal id and status (pending, approved, rejected) are required.' }, { status: 400, headers });
  }

  try {
    const now = Date.now();
    await env.DB.prepare(
      'UPDATE curriculum_proposals SET status = ?, updated_at = ? WHERE id = ?'
    ).bind(status, now, id).run();

    const updated = await env.DB.prepare(
      'SELECT * FROM curriculum_proposals WHERE id = ?'
    ).bind(id).first();

    return Response.json({ success: true, proposal: updated }, { status: 200, headers });
  } catch (err) {
    return Response.json({ error: 'Failed to update proposal.', details: err.message }, { status: 500, headers });
  }
}

export async function onRequestDelete({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  const url = new URL(request.url);
  const id = url.searchParams.get('id');

  if (!account) {
    return Response.json({ error: 'Educator authentication required to delete proposals.' }, { status: 401, headers });
  }
  if (!id) {
    return Response.json({ error: 'Proposal ID is required.' }, { status: 400, headers });
  }

  try {
    await env.DB.prepare('DELETE FROM curriculum_proposals WHERE id = ?').bind(id).run();
    return Response.json({ success: true, deletedId: id }, { status: 200, headers });
  } catch (err) {
    return Response.json({ error: 'Failed to delete proposal.', details: err.message }, { status: 500, headers });
  }
}
