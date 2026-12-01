import assert from 'node:assert/strict';
import test from 'node:test';
import { assignmentMaterials, assignmentScheduleLabel, missingAssignmentMaterials } from '../src/lib/assignmentMaterials.js';
import { buildAssignmentQuiz } from '../src/lib/assignmentQuiz.js';

test('the scheduled space-exploration comparison includes two articles and two usable prompts', () => {
  const title = 'Language Arts Block: Comparing Informational Texts — read two short articles on space exploration; identify 2 similarities and 2 differences in their points.';
  const task = { id: 'learning-center-73ff19202dd3cb822471', subject: 'Language Arts', title, instructions: title };
  const materials = assignmentMaterials(task);
  assert.match(materials.reading, /Article A/);
  assert.match(materials.reading, /Article B/);
  assert.equal(missingAssignmentMaterials(task, materials.reading), false);
  const quiz = buildAssignmentQuiz(task, '5', null, '', null, materials.prompts);
  assert.equal(quiz.count, 2);
  assert.match(quiz.questions[0].prompt, /two similarities/);
  assert.match(quiz.questions[1].prompt, /two differences/);
});

test('chess uses the actual day while regular tasks keep weekly labels', () => {
  const chess = { subject: 'Chess', week: 'Week of 2026-11-30', due: '2026-12-02' };
  assert.equal(assignmentScheduleLabel(chess), 'Wednesday, Dec 2');
  assert.equal(assignmentScheduleLabel({ ...chess, subject: 'Science' }), 'Week of Nov 30, 2026');
  assert.match(assignmentMaterials(chess).reading, /Replay one important move/);
});

test('matched math materials explain the direction of division and link a relevant explainer', () => {
  const share = assignmentMaterials({ title: 'Math Study Block: 10 problems on dividing unit fractions by whole numbers' });
  const count = assignmentMaterials({ title: 'Math Study Block: 10 problems on dividing whole numbers by unit fractions' });
  const distance = assignmentMaterials({ title: 'Math Study Block: 10 problems applying the distance formula on coordinate planes' });
  assert.equal(share.practice, 'unit-divided-by-whole');
  assert.match(share.references, /RygpFkLCSaM/);
  assert.equal(count.practice, 'whole-divided-by-unit');
  assert.match(count.references, /0lsDqvH5mDs/);
  assert.equal(distance.practice, 'coordinate-distance');
  assert.match(distance.references, /nyZuite17Pc/);
});

test('empty work and references to missing readings need materials, while provided links and activities are ready', () => {
  assert.equal(missingAssignmentMaterials({ instructions: ' ' }), true);
  assert.equal(missingAssignmentMaterials({ instructions: 'Read the short story and explain the ending.' }), true);
  assert.equal(missingAssignmentMaterials({ instructions: 'Read a passage at https://example.com/reading.' }), false);
  assert.equal(missingAssignmentMaterials({ instructions: 'Read a passage below.\n\nA caterpillar crawled onto a leaf.' }), false);
  assert.equal(missingAssignmentMaterials({ instructions: 'Build a paper bridge and count the pennies it can hold.' }), false);
});
