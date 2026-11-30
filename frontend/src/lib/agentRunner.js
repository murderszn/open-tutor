import { orchestrateAgents } from './api.js';
import { getAgentSpec, getWorkflowSpec, selectAutoRoute } from '../data/agentSpecs.js';
import { DEFAULT_GEMINI_MODEL, geminiAnswer, geminiGenerationConfig, normalizeGeminiModel } from './geminiModels.js';

function getLocalGeminiKey() {
  try {
    return localStorage.getItem('gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY || '';
  } catch {
    return '';
  }
}

function getLocalModel() {
  try {
    return normalizeGeminiModel(localStorage.getItem('opentutor.gemini_model') || DEFAULT_GEMINI_MODEL);
  } catch {
    return DEFAULT_GEMINI_MODEL;
  }
}

function resolveRoute(payload) {
  const mode = payload.mode || 'auto';
  if (mode === 'single') {
    const spec = getAgentSpec(payload.agentId) || getAgentSpec('subject-tutor');
    return { mode: 'single', workflowId: null, agentIds: [spec.id], routeReason: `Direct specialist: ${spec.role}.` };
  }
  if (mode === 'workflow') {
    const wf = getWorkflowSpec(payload.workflowId);
    if (wf) return { mode: 'workflow', workflowId: wf.id, agentIds: [...wf.steps], routeReason: `Running workflow: ${wf.name}.` };
  }
  return selectAutoRoute(payload.prompt, {
    submissionText: payload.submissionText,
    learnerContext: payload.learnerContext,
  });
}

function simulateAgentStep(spec, payload, priorSteps) {
  const gradeLabel = payload.grade === 'K' ? 'Kindergarten' : `Grade ${payload.grade || '1'}`;
  const subject = payload.subject || 'Language Arts';
  const learner = payload.learnerContext?.nickname || 'Learner';
  const reading = payload.learnerContext?.readingProfile;
  const readingNote = reading ? ` (Reading Level ${reading.level} · ${reading.bandLabel})` : '';

  switch (spec.id) {
    case 'primer-coach': {
      const focus = reading?.focusSkills?.[0] || 'consonant digraphs & fluent phrasing';
      return `### Primer Coaching Plan for ${learner}${readingNote}\n- **Target Focus:** ${focus}\n- **Sound Warm-Up (3 min):** Tap and blend 4 decodable words slowly (*sh-i-p → ship*, *ch-a-t → chat*, *th-i-n → thin*, *wh-e-n → when*).\n- **Guided Prompt:** *"Before reading aloud, point to the two letters that team up to make one new sound. What sound do they make together?"*\n- **Comprehension Check:** Ask ${learner} to retell the main event in one sentence using *first* and *then*.`;
    }
    case 'curriculum-creator': {
      const focusHandoff = priorSteps.length ? `Building directly on ${priorSteps[0].role}'s diagnostic focus:` : `Aligned to ${gradeLabel} ${subject}:`;
      return `### ${gradeLabel} ${subject} — Mini-Lesson Draft\n*${focusHandoff}*\n\n- **Objective:** ${learner} will apply core concepts from "${payload.prompt || 'today’s topic'}" and explain one example with evidence.\n- **Worked Example 1:** Model the step aloud using concrete objects or a 3-sentence passage.\n- **Worked Example 2:** Compare a correct example with a common slip and ask *"What changed?"*\n- **Independent Practice (15 min):** Complete 3 scaffolded items (oral, paper, or digital response).\n\n#### Teacher Key & Misconception Note\n- Look for explanation in the learner's own words rather than memorized guessing. Re-model Example 1 if two consecutive items miss.`;
    }
    case 'resource-finder':
      return `### Kid-Safe Resource Pack (${gradeLabel} · ${subject})\n- **Summary:** Free, no-account references selected for ${gradeLabel} adults to preview before sharing.\n- **Focused Queries:** \`Khan Academy ${gradeLabel} ${subject}\`, \`PBS LearningMedia ${subject} ${gradeLabel}\`, \`ReadWorks decodable passage ${gradeLabel}\`\n- **Offline / No-Account Path:** Use the matching OpenTutor repository guide under \`resources/\` plus paper flashcards or household manipulatives.\n- **Task Mapping:** Pair the Guided Practice step with one 3-minute visual reference and an oral check-in.`;
    case 'lesson-planner':
      return `### 4-Day Pacing Plan (${gradeLabel} · ${subject})\n| Day | Session | Concrete Task | Educator Check |\n|---|---|---|---|\n| Day 1 | 20 min | Explicit model + Worked Example 1 | Learner explains the key rule aloud |\n| Day 2 | 20 min | Guided practice + resource check | Check 2 items for accuracy before moving on |\n| Day 3 | 20 min | Independent transfer task / Primer read-aloud | Review saved draft or voice accuracy |\n| Day 4 | 15 min | Quick check + revision | Mark Complete or assign 1 targeted follow-up |`;
    case 'assessment-grader': {
      const work = String(payload.submissionText || '').trim();
      const wordCount = work ? work.split(/\s+/).length : 0;
      const score = wordCount >= 25 ? 8.5 : wordCount >= 10 ? 7.5 : 6.0;
      const needsRev = wordCount < 15 ? 'yes' : 'no';
      return `### Evidence Review — ${payload.taskTitle || 'Submitted Work'}\n- **Evidence Reviewed:** ${wordCount ? `${wordCount} words submitted by ${learner}.` : 'Short/partial response provided.'}\n- **Criterion 1 (Concept & Accuracy):** Addresses the prompt directly; reasoning can be strengthened by naming one concrete example from the lesson.\n- **Criterion 2 (Clarity):** Key claim is understandable.\n- **Unknowns:** Check oral explanation or scratch work if completed on paper.\n\nSCORE: ${score}/10\nRECOMMEND_REVISION: ${needsRev}\nNEXT_STEP: Ask ${learner} to add one specific example supporting their main idea before marking complete.`;
    }
    case 'teachers-aide':
      return `### Socratic Follow-Up Prompt for ${learner}\n> *"You're off to a solid start! Look closely at your main claim: what one example or detail from the passage proves why your answer works? Try explaining that part out loud in one sentence."*`;
    case 'report-card':
      return `### Private Progress Brief — ${learner} (${gradeLabel})\n- **Reading & Literacy:** ${reading ? `Currently at Reading Level **${reading.level}** (${reading.bandLabel}, ${reading.lexileBand}) across ${reading.sessions?.length || 0} recorded Primer sessions.` : 'Ready for baseline Primer reading check.'}\n- **Next Teaching Step:** Continue short 15-minute daily sessions pairing decodable read-alouds with 1-sentence oral or written retells.`;
    case 'subject-tutor':
    default:
      return `### Concept Guide (${gradeLabel} · ${subject})\n- **The Hook:** Every big skill starts with one small pattern you can spot in everyday life.\n- **Core Analogy:** Think of "${payload.prompt || subject}" like building with labeled LEGO bricks — each small piece snaps into place to make the bigger idea.\n- **Quick Check:** Can you explain in your own words what the first step does before we try an example together?`;
  }
}

async function runDirectGeminiSequence(localKey, route, payload) {
  const modelId = normalizeGeminiModel(payload.model || getLocalModel());
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent?key=${encodeURIComponent(localKey)}`;
  const steps = [];

  for (const id of route.agentIds.slice(0, 3)) {
    const spec = getAgentSpec(id);
    if (!spec) continue;
    const handoffText = steps.length
      ? `\n\nPrevious Agent Handoffs:\n${steps.map((s, i) => `Step ${i + 1} (${s.role}):\n${s.output.slice(0, 2000)}`).join('\n\n')}`
      : '';
    const userText = `Grade: ${payload.grade || 'K-12'}\nSubject: ${payload.subject || 'General'}\n${payload.taskTitle ? `Task: ${payload.taskTitle}\n` : ''}${payload.submissionText ? `Submission:\n${payload.submissionText}\n` : ''}Request: ${payload.prompt || 'Assist educator'}${handoffText}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: spec.systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userText }] }],
        generationConfig: geminiGenerationConfig(modelId),
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message || `Gemini API error (${res.status})`);
    const output = geminiAnswer(json);
    if (!output) throw new Error(`Agent ${spec.role} returned an empty reply.`);
    steps.push({ agentId: spec.id, role: spec.role, badge: spec.badge, output });
  }

  return buildResult(route, modelId, steps, false);
}

function parseReview(text) {
  if (!text) return null;
  const scoreMatch = text.match(/SCORE:\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/i);
  const revMatch = text.match(/RECOMMEND_REVISION:\s*(yes|no|true|false)/i);
  const nextStepMatch = text.match(/NEXT_STEP:\s*(.+)/i);
  if (!scoreMatch && !revMatch && !nextStepMatch) return null;
  const max = scoreMatch ? Number(scoreMatch[2]) || 10 : 10;
  const rawScore = scoreMatch ? Number(scoreMatch[1]) : null;
  return {
    score: rawScore !== null && Number.isFinite(rawScore) ? Math.min(Math.max(0, rawScore), max) : null,
    max,
    recommendRevision: revMatch ? /^(yes|true)$/i.test(revMatch[1]) : false,
    nextStep: nextStepMatch ? nextStepMatch[1].trim() : '',
    feedback: text.replace(/\n?(?:SCORE|RECOMMEND_REVISION|NEXT_STEP):.*$/gim, '').trim(),
  };
}

function buildResult(route, model, steps, isSimulated) {
  const graderStep = steps.find(s => s.agentId === 'assessment-grader');
  return {
    mode: route.mode,
    workflowId: route.workflowId || null,
    routeReason: route.routeReason,
    model,
    isSimulated,
    steps,
    finalOutput: steps.length === 1
      ? steps[0].output
      : steps.map((s, i) => `## Step ${i + 1}: ${s.role}\n\n${s.output}`).join('\n\n---\n\n'),
    suggestedReview: graderStep ? parseReview(graderStep.output) : null,
  };
}

/**
 * Execute an orchestrated single or multi-agent request:
 * 1) Cloudflare /api/agents/orchestrate
 * 2) Direct Gemini API if local key exists
 * 3) Transparent interactive Sandbox Preview so YC/demo users never hit a dead end
 */
export async function runAgents(payload) {
  try {
    const cloudRes = await orchestrateAgents(payload);
    if (cloudRes?.steps?.length) {
      return { ...cloudRes, isSimulated: false };
    }
  } catch {
    // Fall back to direct Gemini key or interactive sandbox preview
  }

  const route = resolveRoute(payload);
  const localKey = getLocalGeminiKey();
  if (localKey) {
    try {
      return await runDirectGeminiSequence(localKey, route, payload);
    } catch {
      // Fall through to sandbox preview if key is invalid or offline
    }
  }

  const steps = [];
  for (const id of route.agentIds.slice(0, 3)) {
    const spec = getAgentSpec(id);
    if (!spec) continue;
    const output = simulateAgentStep(spec, payload, steps);
    steps.push({ agentId: spec.id, role: spec.role, badge: spec.badge, output });
  }
  return buildResult(route, 'sandbox-preview', steps, true);
}
