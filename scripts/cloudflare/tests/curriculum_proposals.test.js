import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { signJwt } from '../functions/lib/auth.js';
import {
  onRequestGet as getProposals,
  onRequestPost as postProposal,
  onRequestPatch as patchProposal,
  onRequestDelete as deleteProposal
} from '../functions/api/curriculum/proposals.js';
import { onRequestGet as exportProposals } from '../functions/api/curriculum/export.js';

describe('Cloudflare Curriculum Proposals & Suggested PRs', () => {
  const secret = 'cf_proposals_test_secret_123';
  const accountId = 'acc_test_educator_001';
  const joinCode = 'OAK-2026';
  const schoolId = 'cls_school_123';

  async function createAuthHeaders() {
    const token = await signJwt({ userId: accountId, role: 'educator' }, secret);
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  function createMockDb() {
    const proposals = [];
    const classroom = {
      id: schoolId,
      owner_id: accountId,
      join_code: joinCode,
      document_json: JSON.stringify({ version: 1, settings: { school: { joinCode } } })
    };

    return {
      prepare(query) {
        return {
          bind(...args) {
            return {
              async first() {
                if (query.includes('FROM accounts WHERE id = ?')) {
                  if (args[0] === accountId) {
                    return { id: accountId, email: 'teacher@school.org', display_name: 'Teacher Jane', role: 'educator' };
                  }
                  return null;
                }
                if (query.includes('FROM classrooms WHERE owner_id = ?') || query.includes('join_code')) {
                  return classroom;
                }
                if (query.includes('SELECT * FROM curriculum_proposals WHERE id = ?')) {
                  return proposals.find(p => p.id === args[0]) || null;
                }
                return null;
              },
              async all() {
                if (query.includes('FROM curriculum_proposals')) {
                  let res = [...proposals];
                  if (query.includes('status = ?')) {
                    const statusArg = args.find(a => ['pending', 'approved', 'rejected'].includes(a));
                    if (statusArg) res = res.filter(p => p.status === statusArg);
                  }
                  return { results: res };
                }
                return { results: [] };
              },
              async run() {
                if (query.includes('INSERT INTO curriculum_proposals')) {
                  const [id, schId, jCode, aId, aPath, title, proposedBy, orig, prop, sum, now1, now2] = args;
                  proposals.push({
                    id,
                    school_id: schId,
                    join_code: jCode,
                    assignment_id: aId,
                    assignment_path: aPath,
                    title,
                    proposed_by: proposedBy,
                    original_content: orig,
                    proposed_content: prop,
                    summary: sum,
                    status: 'pending',
                    created_at: now1,
                    updated_at: now2
                  });
                  return { success: true };
                }
                if (query.includes('UPDATE curriculum_proposals SET status = ?')) {
                  const [status, now, id] = args;
                  const item = proposals.find(p => p.id === id);
                  if (item) {
                    item.status = status;
                    item.updated_at = now;
                  }
                  return { success: true };
                }
                if (query.includes('DELETE FROM curriculum_proposals WHERE id = ?')) {
                  const idx = proposals.findIndex(p => p.id === args[0]);
                  if (idx >= 0) proposals.splice(idx, 1);
                  return { success: true };
                }
                return { success: true };
              }
            };
          }
        };
      }
    };
  }

  test('POST /api/curriculum/proposals submits a proposal using school join code', async () => {
    const db = createMockDb();
    const env = { DB: db, JWT_SECRET: secret };

    const req = new Request('https://open-tutor.pages.dev/api/curriculum/proposals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Classroom-Code': joinCode
      },
      body: JSON.stringify({
        assignmentId: 'curriculum--grade-4--stem--assignments--custom-pc-build',
        assignmentPath: 'curriculum/grade-4/stem/assignments/custom-pc-build.md',
        title: 'Build a Custom PC — Grade 4',
        proposedContent: '# Build a Custom PC\n\n## Questions\n1. What does the CPU do?\n',
        summary: 'Added 5 real questions and answer rubric',
        proposedBy: 'Learner Leo'
      })
    });

    const res = await postProposal({ request: req, env });
    assert.equal(res.status, 201);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.proposal.proposed_by, 'Learner Leo');
    assert.equal(body.proposal.status, 'pending');
    assert.ok(body.proposal.proposed_content.includes('What does the CPU do?'));
  });

  test('GET /api/curriculum/proposals lists proposals for educator', async () => {
    const db = createMockDb();
    const env = { DB: db, JWT_SECRET: secret };
    const authHeaders = await createAuthHeaders();

    // 1. Submit proposal
    const postReq = new Request('https://open-tutor.pages.dev/api/curriculum/proposals', {
      method: 'POST',
      headers: { ...authHeaders },
      body: JSON.stringify({
        assignmentId: 'curriculum--grade-4--stem--assignments--solar-system-tour',
        assignmentPath: 'curriculum/grade-4/stem/assignments/solar-system-tour.md',
        title: 'Solar System Tour',
        proposedContent: '# Solar System Tour\n\nFull questions...',
        proposedBy: 'Teacher Jane'
      })
    });
    await postProposal({ request: postReq, env });

    // 2. Query list
    const getReq = new Request('https://open-tutor.pages.dev/api/curriculum/proposals', {
      headers: { ...authHeaders }
    });
    const res = await getProposals({ request: getReq, env });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.proposals.length, 1);
    assert.equal(body.proposals[0].title, 'Solar System Tour');
  });

  test('PATCH /api/curriculum/proposals approves proposal and export endpoint returns it', async () => {
    const db = createMockDb();
    const env = { DB: db, JWT_SECRET: secret };
    const authHeaders = await createAuthHeaders();

    // 1. Submit
    const postReq = new Request('https://open-tutor.pages.dev/api/curriculum/proposals', {
      method: 'POST',
      headers: { ...authHeaders },
      body: JSON.stringify({
        assignmentId: 'curriculum--grade-4--language-arts--assignments--parts-of-speech-practice',
        assignmentPath: 'curriculum/grade-4/language-arts/assignments/parts-of-speech-practice.md',
        title: 'Parts of Speech Basics',
        proposedContent: '# Parts of Speech Basics\n\nFull lesson content...',
        proposedBy: 'Teacher Jane'
      })
    });
    const postRes = await postProposal({ request: postReq, env });
    const { proposal } = await postRes.json();

    // 2. Approve
    const patchReq = new Request('https://open-tutor.pages.dev/api/curriculum/proposals', {
      method: 'PATCH',
      headers: { ...authHeaders },
      body: JSON.stringify({
        id: proposal.id,
        status: 'approved'
      })
    });
    const patchRes = await patchProposal({ request: patchReq, env });
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.proposal.status, 'approved');

    // 3. Export
    const exportReq = new Request(`https://open-tutor.pages.dev/api/curriculum/export?joinCode=${joinCode}&status=approved`, {
      headers: { 'X-Classroom-Code': joinCode }
    });
    const exportRes = await exportProposals({ request: exportReq, env });
    assert.equal(exportRes.status, 200);
    const exportBody = await exportRes.json();
    assert.equal(exportBody.count, 1);
    assert.equal(exportBody.proposals[0].status, 'approved');
  });
});
