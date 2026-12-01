import { authenticateRequest } from '../../lib/auth.js';
import { geminiAnswer, geminiGenerationConfig, normalizeGeminiModel, schoolGeminiModel } from '../../../../../frontend/src/lib/geminiModels.js';
import { getAgentSpec, getWorkflowSpec, selectAutoRoute } from '../../../../../frontend/src/data/agentSpecs.js';

export function parseSuggestedReview(text, defaultMax = 10) {
  if (!text || typeof text !== 'string') return null;
  const scoreMatch = text.match(/SCORE:\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/i);
  const revMatch = text.match(/RECOMMEND_REVISION:\s*(yes|no|true|false)/i);
  const nextStepMatch = text.match(/NEXT_STEP:\s*(.+)/i);
  if (!scoreMatch && !revMatch && !nextStepMatch) return null;

  const max = scoreMatch ? Number(scoreMatch[2]) || defaultMax : defaultMax;
  const rawScore = scoreMatch ? Number(scoreMatch[1]) : null;
  const score = rawScore !== null && Number.isFinite(rawScore) ? Math.min(Math.max(0, rawScore), max) : null;
  const recommendRevision = revMatch ? /^(yes|true)$/i.test(revMatch[1]) : false;
  const nextStep = nextStepMatch ? nextStepMatch[1].trim() : '';

  return {
    score,
    max,
    recommendRevision,
    nextStep,
    feedback: text.replace(/\n?(?:SCORE|RECOMMEND_REVISION|NEXT_STEP):.*$/gim, '').trim(),
  };
}

function buildAgentUserMessage({
  prompt,
  grade,
  subject,
  learnerContext,
  taskTitle,
  rubric,
  submissionText,
  handoffs,
}) {
  const parts = [];
  if (grade) parts.push(`Target Grade: ${grade === 'K' ? 'Kindergarten' : `Grade ${grade}`}`);
  if (subject) parts.push(`Subject: ${subject}`);
  if (learnerContext) {
    const { nickname, grade: learnerGrade, pacing, readingProfile } = learnerContext;
    const readingNote = readingProfile
      ? ` · Reading Level: ${readingProfile.level} (${readingProfile.bandLabel || 'Adaptive'}) · Focus skills: ${(readingProfile.focusSkills || []).join(', ') || 'none recorded'}`
      : '';
    parts.push(`Learner Context: ${nickname || 'Learner'} (Grade ${learnerGrade || grade || 'K-12'}, Pace: ${pacing || 'Standard'}${readingNote})`);
  }
  if (taskTitle) parts.push(`Assignment / Task: ${taskTitle}`);
  if (rubric) parts.push(`Rubric / Criteria:\n${rubric}`);
  if (submissionText) parts.push(`Submitted Learner Work:\n"""\n${submissionText}\n"""`);
  parts.push(`Educator / Learner Request:\n${prompt}`);

  if (handoffs.length > 0) {
    const summaryBlock = handoffs
      .map((h, i) => `### Handoff ${i + 1} from ${h.role} (${h.agentId}):\n${h.output.slice(0, 2400)}`)
      .join('\n\n');
    parts.push(`Previous Agent Outputs (build directly on these without repeating them verbatim):\n\n${summaryBlock}`);
  }

  return parts.join('\n\n');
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

  if (!account && !joinCodeHeader) {
    return Response.json({
      error: 'Authentication or School Join Code required to orchestrate agents.',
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
        'SELECT id, ai_config_json, join_code FROM classrooms WHERE UPPER(join_code) = ? OR (join_code IS NULL AND UPPER(json_extract(document_json, \'$.settings.school.joinCode\')) = ?) ORDER BY updated_at DESC LIMIT 1'
      ).bind(joinCodeHeader, joinCodeHeader).first();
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
        error: 'No Gemini API key is configured for this school. Add it in Settings or School Portal.',
        needsConfig: true,
      }, { status: 400, headers });
    }

    const prompt = String(body.prompt || '').trim();
    if (!prompt && !body.submissionText) {
      return Response.json({ error: 'Prompt or submission text is required.' }, { status: 400, headers });
    }

    const activeModel = normalizeGeminiModel(body.model || schoolGeminiModel(aiConfig));
    const requestedMode = body.mode || 'auto';

    let resolvedMode = requestedMode;
    let resolvedWorkflowId = body.workflowId || null;
    let routeReason = '';
    let agentIds = [];

    if (requestedMode === 'single') {
      const spec = getAgentSpec(body.agentId);
      if (!spec) {
        return Response.json({ error: `Unknown specialist agent "${body.agentId}".` }, { status: 400, headers });
      }
      agentIds = [spec.id];
      routeReason = `Direct invocation of ${spec.role}.`;
    } else if (requestedMode === 'workflow') {
      const wf = getWorkflowSpec(body.workflowId);
      if (!wf) {
        return Response.json({ error: `Unknown workflow "${body.workflowId}".` }, { status: 400, headers });
      }
      agentIds = [...wf.steps];
      resolvedWorkflowId = wf.id;
      routeReason = `Running workflow: ${wf.name}.`;
    } else {
      const route = selectAutoRoute(prompt, {
        submissionText: body.submissionText,
        learnerContext: body.learnerContext,
      });
      resolvedMode = route.mode;
      resolvedWorkflowId = route.workflowId || null;
      agentIds = route.agentIds;
      routeReason = route.routeReason;
    }

    const steps = [];
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(activeModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    for (const id of agentIds.slice(0, 3)) {
      const spec = getAgentSpec(id);
      if (!spec) continue;

      const userMessage = buildAgentUserMessage({
        prompt: prompt || `Review submission for ${body.taskTitle || 'assignment'}`,
        grade: body.grade,
        subject: body.subject,
        learnerContext: body.learnerContext,
        taskTitle: body.taskTitle,
        rubric: body.rubric,
        submissionText: body.submissionText,
        handoffs: steps,
      });

      const googleRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: spec.systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userMessage }] }],
          generationConfig: geminiGenerationConfig(activeModel),
        }),
      });

      const resJson = await googleRes.json();
      if (!googleRes.ok) {
        const errMsg = resJson?.error?.message || `Google Gemini API error (${googleRes.status})`;
        return Response.json({ error: errMsg, failedAgent: spec.id, completedSteps: steps }, { status: googleRes.status, headers });
      }

      const output = geminiAnswer(resJson);
      if (!output) {
        return Response.json({ error: `Agent ${spec.role} returned an empty response.` }, { status: 502, headers });
      }

      steps.push({
        agentId: spec.id,
        role: spec.role,
        badge: spec.badge,
        output,
      });
    }

    const graderStep = steps.find(s => s.agentId === 'assessment-grader');
    const suggestedReview = graderStep ? parseSuggestedReview(graderStep.output) : null;
    const finalOutput = steps.length === 1
      ? steps[0].output
      : steps.map((s, idx) => `## Step ${idx + 1}: ${s.role}\n\n${s.output}`).join('\n\n---\n\n');

    return Response.json({
      mode: resolvedMode,
      workflowId: resolvedWorkflowId,
      routeReason,
      model: activeModel,
      schoolManaged: true,
      joinCode: row.join_code,
      steps,
      finalOutput,
      suggestedReview,
    }, { status: 200, headers });
  } catch (error) {
    return Response.json({ error: 'Orchestration failed: ' + (error?.message || 'Server error') }, { status: 500, headers });
  }
}
