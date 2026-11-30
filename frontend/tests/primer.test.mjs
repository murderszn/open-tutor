import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bandForLevel,
  computeNextReadingLevel,
  computeWordAccuracy,
  scoreComprehension,
  selectRecommendedPassage,
} from '../src/lib/primerEngine.js';
import { PRIMER_PASSAGES } from '../src/data/primerPassages.js';
import { emptyClassroom, reduceClassroom, validateClassroom } from '../src/state/model.js';
import { createDemoClassroom } from '../src/data/demoClassroom.js';
import { selectAutoRoute } from '../src/data/agentSpecs.js';

test('primerEngine computes word accuracy and flags struggled words', () => {
  const expected = 'Seth walks down the thin sand path by the sea.';
  const exact = computeWordAccuracy(expected, 'Seth walks down the thin sand path by the sea');
  assert.equal(exact.accuracy, 100);
  assert.deepEqual(exact.struggledWords, []);

  const missed = computeWordAccuracy(expected, 'Seth walks down the sand path by the sea');
  assert.equal(missed.accuracy, 90);
  assert.ok(missed.struggledWords.includes('thin'));

  const selfCheck = computeWordAccuracy(expected, '', ['thin', 'path']);
  assert.equal(selfCheck.accuracy, 80);
  assert.deepEqual(selfCheck.struggledWords, ['thin', 'path']);
});

test('primerEngine scores comprehension checks and retell keywords', () => {
  const passage = PRIMER_PASSAGES[2];
  const full = scoreComprehension(
    passage,
    { q1: 1, q2: 2 },
    'Seth saw a ship and put a pink shell in his chest for mom.'
  );
  assert.equal(full.score, 100);
  assert.equal(full.correctCount, 2);
  assert.ok(full.retellMatchedKeywords.length >= 2);
});

test('primerEngine advances reading level smoothly based on accuracy and comprehension', () => {
  const up = computeNextReadingLevel(1.3, 94, 90);
  assert.equal(up.nextLevel, 1.6);
  assert.equal(up.levelDelta, 0.3);
  assert.equal(up.status, 'level-up');

  const steady = computeNextReadingLevel(1.3, 75, 70);
  assert.equal(steady.nextLevel, 1.3);
  assert.equal(steady.status, 'steady');

  const down = computeNextReadingLevel(1.3, 50, 40);
  assert.equal(down.nextLevel, 1.1);
  assert.equal(down.status, 'scaffold');
  assert.equal(bandForLevel(down.nextLevel).gradeLabel, 'Grade 1');
});

test('selectRecommendedPassage picks closest unread passage for learner level', () => {
  const rec = selectRecommendedPassage({ level: 1.4, sessions: [] }, PRIMER_PASSAGES);
  assert.equal(rec.id, 'g1-digraph-ship-shell');

  const afterRead = selectRecommendedPassage(
    { level: 1.6, sessions: [{ passageId: 'g1-digraph-ship-shell' }] },
    PRIMER_PASSAGES
  );
  assert.equal(afterRead.id, 'g1-long-vowel-kite');
});

test('model validates and updates readingProfiles while preserving backwards compatibility', () => {
  assert.doesNotThrow(() => validateClassroom(emptyClassroom()));

  let state = validateClassroom({
    ...emptyClassroom(),
    students: [{ id: 'stu-1', nickname: 'Maya', grade: '1', pin: '1234', avatar: 'avatar-18', pacing: 'Standard' }],
    activeStudentId: 'stu-1',
  });

  state = reduceClassroom(state, {
    type: 'record-primer-session',
    studentId: 'stu-1',
    nextLevel: 1.5,
    bandLabel: 'Early Decodable Fluency',
    lexileBand: '200L–340L',
    masteredSkills: ['Consonant Digraphs (sh, ch, th)'],
    focusSkills: [],
    session: {
      id: 'sess-1',
      at: '2026-11-30T12:00:00.000Z',
      passageId: 'g1-digraph-ship-shell',
      passageTitle: 'The Shell by the Ship',
      band: 1.3,
      accuracy: 92,
      comprehension: 88,
      readAloudUsed: true,
      struggledWords: ['chest'],
      levelDelta: 0.2,
    },
  });

  assert.equal(state.readingProfiles['stu-1'].level, 1.5);
  assert.equal(state.readingProfiles['stu-1'].sessions.length, 1);

  const afterDelete = reduceClassroom(state, { type: 'delete-student', id: 'stu-1' });
  assert.equal(afterDelete.readingProfiles['stu-1'], undefined);
});

test('createDemoClassroom returns a valid v1 classroom with Primer growth history', () => {
  const demo = createDemoClassroom();
  assert.doesNotThrow(() => validateClassroom(demo));
  assert.equal(demo.students.length, 2);
  assert.equal(demo.readingProfiles['demo-learner-maya'].sessions.length, 3);
});

test('agentSpecs selectAutoRoute routes grading, literacy sprints, and lesson launches', () => {
  const gradeRoute = selectAutoRoute('Please score this submission and write a parent progress report', {
    submissionText: 'Fractions need equal denominators before adding.',
  });
  assert.equal(gradeRoute.workflowId, 'grade-and-report');
  assert.deepEqual(gradeRoute.agentIds, ['assessment-grader', 'teachers-aide', 'report-card']);

  const literacyRoute = selectAutoRoute('Build a 1-week phonics reading sprint for digraphs');
  assert.equal(literacyRoute.workflowId, 'literacy-sprint');
  assert.deepEqual(literacyRoute.agentIds, ['primer-coach', 'curriculum-creator', 'lesson-planner']);

  const launchRoute = selectAutoRoute('Design a new lesson on solar ovens for Grade 4');
  assert.equal(launchRoute.workflowId, 'lesson-launch');
  assert.deepEqual(launchRoute.agentIds, ['curriculum-creator', 'resource-finder', 'lesson-planner']);
});
