import { authenticateRequest } from '../../lib/auth.js';
import { normalizeGeminiModel, schoolGeminiModel } from '../../../../../frontend/src/lib/geminiModels.js';

function maskApiKey(key) {
  if (!key || typeof key !== 'string') return '';
  const trimmed = key.trim();
  if (trimmed.length <= 8) return '********';
  return `${trimmed.slice(0, 6)}...${trimmed.slice(-4)}`;
}

export async function onRequestGet({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  const joinCodeHeader = (request.headers.get('X-Classroom-Code') || '').trim().toUpperCase();

  if (!account && !joinCodeHeader) {
    return Response.json({ error: 'Authentication or valid Classroom Code required.' }, { status: 401, headers });
  }

  try {
    let row;
    if (account) {
      row = await env.DB.prepare(
        'SELECT id, ai_config_json, join_code FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(account.id).first();
    } else {
      row = await env.DB.prepare(
        'SELECT id, ai_config_json, join_code FROM classrooms WHERE UPPER(join_code) = ? OR (join_code IS NULL AND UPPER(json_extract(document_json, \'$.settings.school.joinCode\')) = ?) ORDER BY updated_at DESC LIMIT 1'
      ).bind(joinCodeHeader, joinCodeHeader).first();
    }

    if (!row) {
      return Response.json({ error: 'Classroom not found.' }, { status: 404, headers });
    }

    let aiConfig = {};
    try {
      aiConfig = JSON.parse(row.ai_config_json || '{}');
    } catch {
      aiConfig = {};
    }

    const effectiveKey = aiConfig.apiKey || env.GEMINI_API_KEY || '';
    const configured = Boolean(effectiveKey && effectiveKey.trim());
    const model = schoolGeminiModel(aiConfig);

    return Response.json({
      configured,
      model,
      maskedKey: account && configured ? maskApiKey(effectiveKey) : null,
      isSchoolLevel: true,
      joinCode: row.join_code || joinCodeHeader,
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to read AI config: ' + (error?.message || 'Database error') }, { status: 500, headers });
  }
}

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  if (!account) {
    return Response.json({ error: 'Educator authentication required to configure school AI.' }, { status: 401, headers });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const apiKey = (body.apiKey || '').trim();
    const model = normalizeGeminiModel(body.model);

    const row = await env.DB.prepare(
      'SELECT id, ai_config_json FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
    ).bind(account.id).first();

    if (!row) {
      return Response.json({ error: 'Classroom not found for educator.' }, { status: 404, headers });
    }

    if (!apiKey) {
      const updated = await env.DB.prepare(
        `UPDATE classrooms
         SET ai_config_json = json_set(COALESCE(ai_config_json, '{}'),
           '$.model', ?, '$.modelSelected', json('true'), '$.updatedAt', ?, '$.updatedBy', ?)
         WHERE id = ? AND (
           length(trim(COALESCE(json_extract(ai_config_json, '$.apiKey'), ''))) > 0 OR ? = 1
         )
         RETURNING json_extract(ai_config_json, '$.apiKey') AS api_key`
      ).bind(model, new Date().toISOString(), account.id, row.id, env.GEMINI_API_KEY?.trim() ? 1 : 0).first();
      if (!updated) {
        return Response.json({ error: 'API key is required.' }, { status: 400, headers });
      }
      return Response.json({
        status: 'success',
        configured: true,
        model,
        maskedKey: maskApiKey(updated.api_key || env.GEMINI_API_KEY),
      }, { status: 200, headers });
    }

    const updatedConfig = {
      apiKey,
      model,
      modelSelected: true,
      updatedAt: new Date().toISOString(),
      updatedBy: account.id,
    };

    await env.DB.prepare(
      'UPDATE classrooms SET ai_config_json = ? WHERE id = ?'
    ).bind(JSON.stringify(updatedConfig), row.id).run();

    return Response.json({
      status: 'success',
      configured: true,
      model,
      maskedKey: maskApiKey(apiKey),
      message: 'School AI Tutor configured and securely stored on Cloudflare.',
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to update AI config: ' + (error?.message || 'Database error') }, { status: 500, headers });
  }
}

export async function onRequestDelete({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  if (!account) {
    return Response.json({ error: 'Educator authentication required.' }, { status: 401, headers });
  }

  try {
    const row = await env.DB.prepare(
      'SELECT id FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
    ).bind(account.id).first();

    if (row) {
      await env.DB.prepare(
        "UPDATE classrooms SET ai_config_json = '{}' WHERE id = ?"
      ).bind(row.id).run();
    }

    return Response.json({
      status: 'success',
      configured: false,
      message: 'School AI Tutor key removed from Cloudflare.',
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Failed to clear AI config: ' + (error?.message || 'Database error') }, { status: 500, headers });
  }
}
