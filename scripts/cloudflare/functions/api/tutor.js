import { authenticateRequest } from '../lib/auth.js';
import { geminiAnswer, geminiGenerationConfig, normalizeGeminiModel, schoolGeminiModel } from '../../../../frontend/src/lib/geminiModels.js';
import { getAgentSpec } from '../../../../frontend/src/data/agentSpecs.js';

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

  if (!account && !joinCodeHeader) {
    return Response.json({
      error: 'Authentication or School Join Code required to use the AI Tutor.'
    }, { status: 401, headers });
  }

  try {
    let row;
    if (account) {
      row = await env.DB.prepare(
        'SELECT id, ai_config_json, join_code FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(account.id).first();
    } else {
      row = await env.DB.prepare(
        'SELECT id, ai_config_json, join_code FROM classrooms WHERE UPPER(join_code) = ? OR document_json LIKE ? ORDER BY updated_at DESC LIMIT 1'
      ).bind(joinCodeHeader, `%"joinCode":"${joinCodeHeader}"%`).first();
    }

    if (!row) {
      return Response.json({ error: 'School classroom not found.' }, { status: 404, headers });
    }

    let aiConfig = {};
    try {
      aiConfig = JSON.parse(row.ai_config_json || '{}');
    } catch {
      aiConfig = {};
    }

    const apiKey = (aiConfig.apiKey || env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return Response.json({
        error: 'No Gemini API key is configured for this school. An educator can add it in the School Portal or Settings on Cloudflare.',
        needsConfig: true
      }, { status: 400, headers });
    }

    const activeModel = normalizeGeminiModel(body.model || schoolGeminiModel(aiConfig));
    const userPrompt = (body.prompt || '').trim();
    const history = Array.isArray(body.history) ? body.history : [];
    const pageContext = body.pageContext || {};
    const specialist = body.agentId ? getAgentSpec(body.agentId) : null;

    if (!userPrompt && !history.length) {
      return Response.json({ error: 'Prompt is required.' }, { status: 400, headers });
    }

    const readingInfo = pageContext.readingProfile
      ? `\nReading Profile: Level ${pageContext.readingProfile.level} (${pageContext.readingProfile.bandLabel || 'Adaptive'}), Focus Skills: ${(pageContext.readingProfile.focusSkills || []).join(', ') || 'General fluency'}`
      : '';

    const specialistAddendum = specialist
      ? `\n\nActive Specialist Persona — ${specialist.role}:\n${specialist.systemPrompt}`
      : '';

    const systemPrompt = `You are OpenTutor AI Tutor, an inspiring, patient pedagogical guide embedded in the OpenTutor learning platform.
Target Learner: ${pageContext.learnerName || 'Learner'} (Grade ${pageContext.learnerGrade || 'K-12'}, Pacing: ${pageContext.learnerPacing || 'Standard'})${readingInfo}
Current View: ${pageContext.path || '/'}
Page Title: ${pageContext.pageTitle || 'Classroom'}
${pageContext.task ? `Active Assignment:
- Title: ${pageContext.task.title}
- Subject: ${pageContext.task.subject}
- Grade: ${pageContext.task.grade}
- Task Instructions: ${pageContext.task.instructions}
${pageContext.task.draft ? `- Student's Current Draft: "${pageContext.task.draft}"` : ''}` : ''}
${pageContext.scheduleInfo ? `Active Schedule: ${pageContext.scheduleInfo}` : ''}
${pageContext.pageSnippet ? `Visible Page Snippet: ${pageContext.pageSnippet}` : ''}

Pedagogical Directives:
1. Socratic Teaching: Do NOT simply output the final answer or write the whole solution for the student. Provide guided questions, hints, intuitive analogies, and small steps to help them arrive at the answer themselves.
2. Grade-Appropriate Vocabulary: Match the age and grade level of ${pageContext.learnerName || 'the learner'} (Grade ${pageContext.learnerGrade || 'K-12'}). Speak warmly, clearly, and encouragingly.
3. For Educators / Parents: If the prompt is from an educator asking about planning or grading, provide thoughtful rubrics, adaptation ideas, and teaching guidance.
4. Formatting: Keep explanations structured and brief. Use short paragraphs, bullet points, and bold terms where helpful.${specialistAddendum}`;

    const contents = [];
    for (const m of history) {
      if (m.id === 'welcome') continue;
      contents.push({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      });
    }

    if (userPrompt) {
      contents.push({
        role: 'user',
        parts: [{ text: userPrompt }],
      });
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const googleRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: geminiGenerationConfig(activeModel),
      }),
    });

    const resJson = await googleRes.json();

    if (!googleRes.ok) {
      const errMsg = resJson?.error?.message || `Google Gemini API error (${googleRes.status})`;
      return Response.json({ error: errMsg }, { status: googleRes.status, headers });
    }

    const answer = geminiAnswer(resJson);
    if (!answer) {
      return Response.json({ error: 'No answer generated from Gemini. Please try again.' }, { status: 502, headers });
    }

    return Response.json({
      response: answer,
      model: activeModel,
      schoolManaged: true,
      joinCode: row.join_code,
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'AI Tutor request failed: ' + (error?.message || 'Server error') }, { status: 500, headers });
  }
}
