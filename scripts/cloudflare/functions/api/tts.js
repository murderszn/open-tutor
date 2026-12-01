import { authenticateRequest } from '../lib/auth.js';

const ALLOWED_VOICES = new Set(['Charon', 'Kore', 'Aoede', 'Puck', 'Leda', 'Fenrir']);
const TTS_MODELS = ['gemini-2.5-flash-preview-tts', 'gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview'];

function normalizeVoice(rawVoice) {
  if (typeof rawVoice !== 'string') return 'Charon';
  const match = [...ALLOWED_VOICES].find(v => v.toLowerCase() === rawVoice.trim().toLowerCase());
  return match || 'Charon';
}

function buildSpeechPrompt(text, style = 'story') {
  if (style === 'phonics') {
    return `Speak this word and short decoding hint slowly, warmly, and clearly for a young reader. Speak ONLY the text:\n\n${text}`;
  }
  if (style === 'lesson' || style === 'document') {
    return `Read this learning material aloud clearly, warmly, and naturally at a comfortable study pace. Speak ONLY the text:\n\n${text}`;
  }
  return `Read this short learning passage aloud in a warm, natural, unhurried storytelling voice with clear pronunciation and brief pauses between sentences. Speak ONLY the text:\n\n${text}`;
}

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  const account = await authenticateRequest(request, env);
  const body = await request.json().catch(() => ({}));
  const joinCodeHeader = (
    request.headers.get('X-Classroom-Code') ||
    body?.joinCode ||
    ''
  ).trim().toUpperCase();

  const rawText = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!rawText) {
    return Response.json({ error: 'Text is required for speech synthesis.' }, { status: 400, headers });
  }
  const text = rawText.slice(0, 2500);
  const voice = normalizeVoice(body?.voice);
  const style = typeof body?.style === 'string' ? body.style : 'story';
  const envKey = (env?.GEMINI_API_KEY || '').trim();

  if (!account && !joinCodeHeader && !envKey) {
    return Response.json({
      error: 'Authentication or School Join Code required to use natural voice synthesis.',
    }, { status: 401, headers });
  }

  try {
    let row = null;
    if (env?.DB) {
      if (account) {
        row = await env.DB.prepare(
          'SELECT id, ai_config_json, join_code FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
        ).bind(account.id).first();
      } else if (joinCodeHeader) {
        row = await env.DB.prepare(
          'SELECT id, ai_config_json, join_code FROM classrooms WHERE UPPER(join_code) = ? OR (join_code IS NULL AND UPPER(json_extract(document_json, \'$.settings.school.joinCode\')) = ?) ORDER BY updated_at DESC LIMIT 1'
        ).bind(joinCodeHeader, joinCodeHeader).first();
      }
    }

    let aiConfig = {};
    if (row?.ai_config_json) {
      try {
        aiConfig = JSON.parse(row.ai_config_json);
      } catch {
        aiConfig = {};
      }
    }

    const apiKey = (aiConfig.apiKey || envKey).trim();
    if (!apiKey) {
      return Response.json({
        error: 'No Gemini API key is configured for natural voice synthesis.',
        needsConfig: true,
      }, { status: 400, headers });
    }

    const payload = JSON.stringify({
      contents: [{ parts: [{ text: buildSpeechPrompt(text, style) }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    let lastStatus = 502;
    let lastError = 'Gemini TTS request failed.';

    for (const model of TTS_MODELS) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const googleRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });

      const resJson = await googleRes.json().catch(() => ({}));
      if (!googleRes.ok) {
        lastStatus = googleRes.status;
        lastError = resJson?.error?.message || `Gemini TTS error (${googleRes.status})`;
        if (googleRes.status === 404 || googleRes.status === 400 || googleRes.status === 429 || googleRes.status >= 500) {
          continue;
        }
        return Response.json({ error: lastError }, { status: lastStatus, headers });
      }

      const parts = resJson?.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find(part => part?.inlineData?.data)?.inlineData;
      if (!audioPart?.data) {
        lastError = `Empty audio payload from ${model}`;
        continue;
      }

      const mimeType = audioPart.mimeType || 'audio/L16;codec=pcm;rate=24000';
      const rateMatch = /rate=(\d+)/i.exec(mimeType);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;

      return Response.json({
        audioBase64: audioPart.data,
        mimeType,
        sampleRate,
        voice,
        model,
        schoolManaged: true,
      }, { status: 200, headers });
    }

    return Response.json({ error: lastError }, { status: lastStatus, headers });
  } catch (error) {
    return Response.json(
      { error: `Natural voice request failed: ${error?.message || 'Server error'}` },
      { status: 500, headers }
    );
  }
}
