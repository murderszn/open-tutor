import { authenticateRequest } from '../lib/auth.js';

const PROTOCOL_VERSION = '2024-11-05';

export const MCP_TOOLS = [
  {
    name: 'list_learners',
    description: 'List enrolled learners in the classroom with grade, pacing, and Primer reading level.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_learning_plan',
    description: 'Get scheduled tasks and completion status for a learner (or all learners).',
    inputSchema: {
      type: 'object',
      properties: {
        studentId: { type: 'string', description: 'Optional learner ID to filter tasks.' },
      },
    },
  },
  {
    name: 'assign_task',
    description: 'Assign a new learning task to a learner within their grade track.',
    inputSchema: {
      type: 'object',
      required: ['studentId', 'title'],
      properties: {
        studentId: { type: 'string' },
        title: { type: 'string' },
        subject: { type: 'string' },
        week: { type: 'string' },
        minutes: { type: 'number' },
        instructions: { type: 'string' },
      },
    },
  },
  {
    name: 'get_submissions',
    description: 'Retrieve learner submissions and educator review status.',
    inputSchema: {
      type: 'object',
      properties: {
        studentId: { type: 'string' },
      },
    },
  },
  {
    name: 'propose_curriculum',
    description: 'Submit an AI-authored assignment revision or lesson proposal for educator review.',
    inputSchema: {
      type: 'object',
      required: ['assignmentPath', 'proposedContent'],
      properties: {
        assignmentId: { type: 'string' },
        assignmentPath: { type: 'string' },
        title: { type: 'string' },
        proposedContent: { type: 'string' },
        summary: { type: 'string' },
        proposedBy: { type: 'string' },
      },
    },
  },
  {
    name: 'record_reading_session',
    description: 'Record a Primer reading assessment session and update the learner’s reading level.',
    inputSchema: {
      type: 'object',
      required: ['studentId', 'passageTitle', 'accuracy', 'comprehension'],
      properties: {
        studentId: { type: 'string' },
        passageId: { type: 'string' },
        passageTitle: { type: 'string' },
        accuracy: { type: 'number' },
        comprehension: { type: 'number' },
        nextLevel: { type: 'number' },
        bandLabel: { type: 'string' },
        lexileBand: { type: 'string' },
        struggledWords: { type: 'array', items: { type: 'string' } },
      },
    },
  },
];

async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function parseDocument(rawJson) {
  try {
    const parsed = JSON.parse(rawJson || '{}');
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {
    // ignore malformed document
  }
  return {
    version: 1,
    students: [],
    activeStudentId: '',
    tasks: [],
    submissions: {},
    drafts: {},
    bookmarks: [],
    notes: {},
    assignmentOverrides: {},
  };
}

async function authenticateMcpRequest(request, env) {
  const authHeader = request.headers.get('Authorization') || request.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  if (token.startsWith('ot_live_sk_')) {
    const hashHex = await sha256Hex(token);
    const row = await env.DB.prepare(
      'SELECT id, owner_id, join_code, document_json, version, updated_at FROM classrooms WHERE document_json LIKE ? ORDER BY updated_at DESC LIMIT 1'
    ).bind(`%${hashHex}%`).first();
    if (!row) return null;
    const doc = parseDocument(row.document_json);
    const keys = doc?.settings?.school?.apiKeys;
    if (!Array.isArray(keys) || !keys.some(k => k && k.hash === hashHex)) {
      return null;
    }
    return { row, doc, authType: 'mcp-key' };
  }

  const account = await authenticateRequest(request, env);
  if (!account) return null;
  const row = await env.DB.prepare(
    'SELECT id, owner_id, join_code, document_json, version, updated_at FROM classrooms WHERE owner_id = ? ORDER BY updated_at DESC LIMIT 1'
  ).bind(account.id).first();
  if (!row) return null;
  return { row, doc: parseDocument(row.document_json), authType: 'educator-jwt' };
}

function jsonRpcResult(id, result, headers, status = 200) {
  return Response.json({ jsonrpc: '2.0', id: id ?? null, result }, { status, headers });
}

function jsonRpcError(id, code, message, headers, status = 400) {
  return Response.json({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, { status, headers });
}

async function persistClassroomDoc(env, row, doc) {
  const now = new Date().toISOString();
  const nextVersion = (row.version || 1) + 1;
  const updatedDoc = { ...doc, version: 1, updatedAt: now };
  await env.DB.prepare(
    'UPDATE classrooms SET document_json = ?, version = ?, updated_at = ? WHERE id = ?'
  ).bind(JSON.stringify(updatedDoc), nextVersion, now, row.id).run();
  return updatedDoc;
}

async function callTool(name, args = {}, auth, env) {
  const { row, doc } = auth;
  const students = Array.isArray(doc.students) ? doc.students : [];
  const tasks = Array.isArray(doc.tasks) ? doc.tasks : [];
  const submissions = doc.submissions || {};
  const readingProfiles = doc.readingProfiles || {};

  switch (name) {
    case 'list_learners': {
      return {
        learners: students.map(s => ({
          id: s.id,
          nickname: s.nickname,
          grade: s.grade,
          pacing: s.pacing || 'Flexible',
          readingProfile: readingProfiles[s.id] || null,
        })),
      };
    }

    case 'get_learning_plan': {
      const filtered = args.studentId ? tasks.filter(t => t.studentId === args.studentId) : tasks;
      return {
        count: filtered.length,
        tasks: filtered,
      };
    }

    case 'assign_task': {
      const learner = students.find(s => s.id === args.studentId);
      if (!learner) throw new Error(`Learner "${args.studentId}" not found.`);
      if (!args.title || !String(args.title).trim()) throw new Error('Task title is required.');
      const task = {
        id: `task_${crypto.randomUUID().slice(0, 8)}`,
        studentId: learner.id,
        title: String(args.title).trim(),
        subject: String(args.subject || 'Language Arts').trim(),
        week: String(args.week || 'Week 1').trim(),
        minutes: Number.isFinite(Number(args.minutes)) ? Math.min(480, Math.max(1, Number(args.minutes))) : 25,
        status: 'Pending',
        due: '',
        ...(args.instructions ? { instructions: String(args.instructions) } : {}),
      };
      doc.tasks = [...tasks, task];
      await persistClassroomDoc(env, row, doc);
      return { assigned: true, task };
    }

    case 'get_submissions': {
      const items = tasks
        .filter(t => (!args.studentId || t.studentId === args.studentId) && submissions[t.id])
        .map(t => ({
          taskId: t.id,
          studentId: t.studentId,
          title: t.title,
          subject: t.subject,
          status: t.status,
          submission: submissions[t.id],
        }));
      return { count: items.length, submissions: items };
    }

    case 'propose_curriculum': {
      if (!args.assignmentPath || !args.proposedContent) {
        throw new Error('assignmentPath and proposedContent are required.');
      }
      const proposalId = `prop_${crypto.randomUUID().slice(0, 8)}`;
      const now = Date.now();
      await env.DB.prepare(
        `INSERT INTO curriculum_proposals
         (id, school_id, join_code, assignment_id, assignment_path, title, proposed_by, original_content, proposed_content, summary, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`
      ).bind(
        proposalId,
        row.id,
        row.join_code || doc?.settings?.school?.joinCode || '',
        args.assignmentId || args.assignmentPath,
        args.assignmentPath,
        args.title || args.assignmentPath,
        args.proposedBy || 'MCP Agent',
        '',
        args.proposedContent,
        args.summary || 'Proposed via OpenTutor MCP server',
        now,
        now
      ).run();
      return { proposed: true, proposalId, status: 'pending' };
    }

    case 'record_reading_session': {
      const learner = students.find(s => s.id === args.studentId);
      if (!learner) throw new Error(`Learner "${args.studentId}" not found.`);
      const current = readingProfiles[learner.id] || {
        level: learner.grade === 'K' ? 0.5 : Number(learner.grade) || 1.0,
        bandLabel: 'Developing Reader',
        lexileBand: '150L–350L',
        masteredSkills: [],
        focusSkills: [],
        sessions: [],
      };
      const nextLevel = Number.isFinite(Number(args.nextLevel)) ? Number(args.nextLevel) : current.level;
      const session = {
        id: `primer_${crypto.randomUUID().slice(0, 8)}`,
        at: new Date().toISOString(),
        passageId: String(args.passageId || 'custom'),
        passageTitle: String(args.passageTitle || 'Guided Reading'),
        band: current.level,
        accuracy: Math.min(100, Math.max(0, Number(args.accuracy) || 0)),
        comprehension: Math.min(100, Math.max(0, Number(args.comprehension) || 0)),
        readAloudUsed: true,
        struggledWords: Array.isArray(args.struggledWords) ? args.struggledWords.map(String) : [],
        levelDelta: Number((nextLevel - current.level).toFixed(1)),
      };
      const updatedProfile = {
        ...current,
        level: nextLevel,
        bandLabel: args.bandLabel || current.bandLabel,
        lexileBand: args.lexileBand || current.lexileBand,
        sessions: [...(current.sessions || []), session],
      };
      doc.readingProfiles = { ...readingProfiles, [learner.id]: updatedProfile };
      await persistClassroomDoc(env, row, doc);
      return { recorded: true, readingProfile: updatedProfile, session };
    }

    default:
      throw new Error(`Unknown MCP tool "${name}".`);
  }
}

export async function onRequestGet() {
  return Response.json({
    name: 'opentutor-mcp',
    version: '1.0.0',
    protocolVersion: PROTOCOL_VERSION,
    endpoint: '/api/mcp',
    tools: MCP_TOOLS,
  }, {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

export async function onRequestPost({ request, env }) {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  let rpc;
  try {
    rpc = await request.json();
  } catch {
    return jsonRpcError(null, -32700, 'Parse error: invalid JSON.', headers, 400);
  }

  const { id = null, method, params = {} } = rpc || {};
  const auth = await authenticateMcpRequest(request, env);
  if (!auth) {
    return jsonRpcError(id, -32001, 'Unauthorized: valid School Master API key (ot_live_sk_...) or Educator Bearer token required.', headers, 401);
  }

  try {
    if (method === 'initialize') {
      return jsonRpcResult(id, {
        protocolVersion: PROTOCOL_VERSION,
        serverInfo: { name: 'opentutor-mcp', version: '1.0.0' },
        capabilities: { tools: {} },
      }, headers);
    }

    if (method === 'tools/list') {
      return jsonRpcResult(id, { tools: MCP_TOOLS }, headers);
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      if (!toolName) return jsonRpcError(id, -32602, 'Tool name is required.', headers, 400);
      const output = await callTool(toolName, params?.arguments || {}, auth, env);
      return jsonRpcResult(id, {
        content: [{ type: 'text', text: JSON.stringify(output, null, 2) }],
        structuredContent: output,
      }, headers);
    }

    return jsonRpcError(id, -32601, `Method not found: ${method}`, headers, 404);
  } catch (error) {
    return jsonRpcError(id, -32000, error?.message || 'MCP execution error.', headers, 400);
  }
}
