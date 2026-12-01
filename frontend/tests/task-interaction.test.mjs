import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { classifyTaskInteraction, inferArtifactHint } from '../src/lib/taskInteraction.js';
import { createDemoClassroom } from '../src/data/demoClassroom.js';
import { reduceClassroom, validateClassroom } from '../src/state/model.js';

test('classifyTaskInteraction routes Math, Chess/Bible/YouTube, and hands-on/starter tasks accurately', () => {
  const mathMode = classifyTaskInteraction({ subject: 'Math', title: '10 problems on decimals' }, null, '5');
  assert.equal(mathMode.mode, 'math-mc');

  const chessMode = classifyTaskInteraction({ subject: 'Chess', title: 'Chess: Play one full game of chess today.' }, null, '8');
  assert.equal(chessMode.mode, 'acknowledge');
  assert.equal(chessMode.ackKind, 'chess');

  const bibleMode = classifyTaskInteraction({ subject: 'Bible', title: "Bible: This week's scripture — Joshua 1:9" }, null, '5');
  assert.equal(bibleMode.mode, 'acknowledge');
  assert.equal(bibleMode.ackKind, 'bible');

  const youtubeMode = classifyTaskInteraction({ subject: 'YouTube', title: "YouTube: Film, edit, and post today's video." }, null, '5');
  assert.equal(youtubeMode.mode, 'acknowledge');
  assert.equal(youtubeMode.ackKind, 'youtube');

  const oralMode = classifyTaskInteraction({ subject: 'Language Arts', title: 'Language Arts Block: Audiobook listening — listen to 20 minutes.' }, null, '5');
  assert.equal(oralMode.mode, 'acknowledge');

  const starterMode = classifyTaskInteraction({ subject: 'Language Arts', title: 'Fact vs Opinion Workshop — read 6 statements.' }, null, '5');
  assert.equal(starterMode.mode, 'quiz');
  assert.ok(starterMode.starterContent && starterMode.starterContent.items.length === 6);

  const legacyMode = classifyTaskInteraction({ subject: 'Math', title: 'Weekly Math Quiz: Save in the quizzes folder.' }, null, '8');
  assert.equal(legacyMode.mode, 'math-mc');
  assert.equal(legacyMode.hasLegacyFolderNote, true);

  const handsOnMode = classifyTaskInteraction({ subject: 'STEM', title: 'STEM Block: Draw a forest food chain diagram.' }, null, '5');
  assert.equal(handsOnMode.mode, 'activity');
  assert.equal(handsOnMode.needsSketchPad, true);
  assert.equal(handsOnMode.isHandsOnOrOffline, true);
});

test('classroom acknowledge and unacknowledge actions update completion and pass validation cleanly', () => {
  const base = createDemoClassroom();
  const leoChess = base.tasks.find(t => t.id === 'demo-task-leo-3');
  assert.ok(leoChess, 'expected demo Chess task for Leo');

  const acked = reduceClassroom(base, {
    type: 'acknowledge',
    id: leoChess.id,
    note: 'Practiced Italian Game and spotted a knight fork.',
    at: '2026-12-01T18:00:00.000Z',
  });
  const updatedTask = acked.tasks.find(t => t.id === leoChess.id);
  assert.equal(updatedTask.status, 'Completed');
  assert.equal(acked.submissions[leoChess.id].acknowledged, true);
  assert.match(acked.submissions[leoChess.id].text, /knight fork/);
  assert.ok(validateClassroom(acked));

  const reverted = reduceClassroom(acked, { type: 'unacknowledge', id: leoChess.id });
  const revertedTask = reverted.tasks.find(t => t.id === leoChess.id);
  assert.equal(revertedTask.status, 'Pending');
  assert.equal(reverted.submissions[leoChess.id], undefined);
});

const catalog = JSON.parse(readFileSync(new URL('../src/data/catalog.generated.json', import.meta.url), 'utf8'));

test('catalog metadata distinguishes artifacts from ordinary quizzes and lessons', () => {
  const examples = [
    ['curriculum/grade-4/math/assignments/triangle-spotting-field-lab.md', 'activity'],
    ['curriculum/grade-10/math/units/unit-02-congruence-and-triangle-reasoning/project.md', 'activity'],
    ['curriculum/grade-7/math/assignments/probability-game-lab.md', 'math-mc'],
    ['curriculum/grade-5/stem/assignments/scratch-game-challenge.md', 'activity'],
    ['curriculum/grade-5/stem/assignments/earth-spheres-investigation.md', 'activity'],
    ['curriculum/grade-5/stem/quizzes/earth-spheres-check-in-scratch-variables-scorekeeping-quiz.md', 'quiz'],
    ['curriculum/grade-4/language-arts/assignments/claim-evidence-commentary-lab.md', 'quiz'],
    ['curriculum/grade-4/language-arts/quizzes/2026-10-04_quiz.md', 'quiz'],
    ['curriculum/grade-k/social-studies/starter-lesson.md', 'activity'],
  ];
  for (const [path, expected] of examples) {
    const assignment = catalog.find(item => item.path === path);
    assert.ok(assignment, path);
    const task = { subject: assignment.subject, title: assignment.title, assignmentId: assignment.id };
    assert.equal(classifyTaskInteraction(task, assignment).mode, expected, path);
    // A schedule title or instructions can change without changing the linked assignment.
    assert.equal(classifyTaskInteraction({ ...task, title: 'Weekly review', instructions: 'Read and answer.' }, assignment).mode, expected, path);
  }
});

test('assessment titles and paths override misleading activity language', () => {
  for (const title of ['Map skills quiz: Draw a map', 'Physical science lab review quiz', 'Experiment project assessment']) {
    assert.equal(classifyTaskInteraction({ subject: 'Social Studies', title }).mode, 'quiz');
  }
  assert.equal(classifyTaskInteraction({ subject: 'Science', title: 'Build a model bridge' }).mode, 'activity');
  assert.equal(classifyTaskInteraction({ subject: 'Science', title: 'Explain the physical model of an experiment' }).mode, 'quiz');
});

test('completion-only cues never override quizzes or real artifacts', () => {
  assert.equal(classifyTaskInteraction({ subject: 'Science', title: 'Walk outside quiz: explain the weather' }).mode, 'quiz');
  assert.equal(classifyTaskInteraction({ subject: 'Science', title: 'Walk outside and draw a weather diagram' }).mode, 'activity');
  assert.equal(classifyTaskInteraction({ subject: 'Social Studies', title: 'Neighborhood walk — walk around the block. Point out five things.' }).mode, 'acknowledge');
  assert.equal(classifyTaskInteraction({ subject: 'Science', title: 'Draw one scene and write three sentences.' }).mode, 'activity');
  assert.equal(classifyTaskInteraction({ subject: 'Social Studies', title: 'Analyze the map and explain the source.' }).mode, 'quiz');
});

test('source hints capture concrete deliverables and exclude resource sections', () => {
  assert.equal(inferArtifactHint('Build a model bridge and submit your diagram.'), true);
  assert.equal(inferArtifactHint('Write an essay comparing sources.\n\n## Resources\nDraw a model bridge.'), false);
  assert.equal(inferArtifactHint('Record the title, author, and publication date. Build a context map to organize evidence.'), false);
  const linked = { path: 'curriculum/grade-5/science/assignments/experiment.md', title: 'Investigation', artifactActivity: true };
  assert.equal(classifyTaskInteraction({ subject: 'Science', title: 'Investigation', assignmentId: 'example' }, linked).mode, 'activity');
  assert.equal(classifyTaskInteraction({ subject: 'Science', title: 'Quiz', assignmentId: 'example' }, { ...linked, path: 'curriculum/grade-5/science/quizzes/experiment.md', title: 'Experiment quiz' }).mode, 'quiz');
});
