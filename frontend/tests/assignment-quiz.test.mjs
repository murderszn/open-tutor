import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import {
  buildAssignmentQuiz, decodeQuizDraft, encodeQuizDraft, formatQuizSubmission, gradeAssignmentQuiz, parseAssignmentQuizScore,
} from '../src/lib/assignmentQuiz.js';
import { encodeMathDraft } from '../src/lib/mathQuizGenerator.js';
import { emptyClassroom, reduceClassroom, validateClassroom } from '../src/state/model.js';
import { currentReviewMetrics } from '../src/lib/reportMetrics.js';

test('a scheduled language arts topic gets six stable, keyed choices and reviewable work', () => {
  const task = { id: 'fact-opinion', subject: 'Language Arts', title: 'Fact vs Opinion Workshop — read 6 statements about science and technology' };
  const quiz = buildAssignmentQuiz(task, '5');
  assert.equal(quiz.count, 6);
  assert.deepEqual(buildAssignmentQuiz(task, '5'), quiz);
  const correctAnswers = Object.fromEntries(quiz.questions.map(item => [item.id, item.correctIndex]));
  assert.deepEqual(gradeAssignmentQuiz(quiz, correctAnswers), { answeredCount: 6, correct: 6, scorable: 6, total: 6 });
  const submitted = formatQuizSubmission(quiz, correctAnswers, 'I can check the orbit length.');
  assert.deepEqual(parseAssignmentQuizScore(submitted), { score: 6, max: 6 });
  assert.match(submitted, /I can check the orbit length/);
});

test('an existing social studies quiz retains its authored choices and written prompts for review', async () => {
  const document = await readFile(new URL('../../curriculum/grade-4/social-studies/units/unit-03-exploration-encounters-exchange-consequences/assessments/week-13_quiz.md', import.meta.url), 'utf8');
  const quiz = buildAssignmentQuiz({ id: 'voyages', subject: 'Social Studies', title: 'Voyages quiz' }, '4', null, document);
  assert.equal(quiz.count, 10);
  assert.deepEqual(quiz.questions[0].choices, ['Hudson (1609)', 'Cartier (1534)', 'Columbus (1492)', 'Cabot (1497)']);
  assert.equal(quiz.questions[0].correctIndex, undefined);
  assert.equal(quiz.questions[6].choices, undefined);
  const answers = { [quiz.questions[0].id]: 2, [quiz.questions[6].id]: '1609 − 1492 = 117 years.' };
  const submitted = formatQuizSubmission(quiz, answers, '');
  assert.match(submitted, /Response: Columbus \(1492\)/);
  assert.match(submitted, /Response: 1609 − 1492 = 117 years/);
  assert.equal(parseAssignmentQuizScore(submitted), null);
});

test('educator-authored questions take precedence and a plain draft is kept in the written response', () => {
  const task = { id: 'custom', subject: 'Language Arts', title: 'Spelling quiz', instructions: '1. What word did you practice? Write a sentence that uses it.' };
  const quiz = buildAssignmentQuiz(task, '5');
  assert.equal(quiz.count, 1);
  const [question] = quiz.questions;
  assert.equal(question.choices, undefined);
  assert.match(question.prompt, /Write a sentence/);
  assert.deepEqual(decodeQuizDraft('I practiced the word diligent.', quiz).answers, { [question.id]: 'I practiced the word diligent.' });
});

test('turn-in preserves exact quiz draft for a later revision alongside a readable submission', () => {
  const task = { id: 'quiz', studentId: 'learner', title: 'Quiz', status: 'Pending' };
  const classroom = validateClassroom({
    ...emptyClassroom(), activeStudentId: 'learner',
    students: [{ id: 'learner', nickname: 'Learner', grade: '5', pin: '1234' }], tasks: [task],
    session: { role: 'student', studentId: 'learner' },
  });
  const draft = { attempt: 2, answers: { q1: 0, q2: 'Explanation' }, scratchNotes: 'One note' };
  const draftText = encodeQuizDraft(draft);
  const at = '2026-12-01T18:15:00.000Z';
  const submitted = reduceClassroom(classroom, { type: 'submit', id: task.id, text: 'Human-readable summary', draftText, at });
  assert.equal(submitted.submissions.quiz.text, 'Human-readable summary');
  assert.deepEqual(decodeQuizDraft(submitted.drafts.quiz), draft);
  const revised = reduceClassroom(submitted, { type: 'review', id: task.id, revise: true, review: { score: 1, max: 2, feedback: 'Add a detail.', reviewedAt: at } });
  assert.equal(revised.tasks[0].status, 'In Progress');
  assert.deepEqual(decodeQuizDraft(revised.drafts.quiz), draft);
  assert.deepEqual(decodeQuizDraft(encodeMathDraft(draft)), draft);
});

test('acknowledgement completes the plan without a score and undo keeps the reflection', () => {
  const task = { id: 'chess', studentId: 'learner', title: 'Chess', status: 'Pending' };
  const classroom = validateClassroom({
    ...emptyClassroom(), activeStudentId: 'learner',
    students: [{ id: 'learner', nickname: 'Learner', grade: '5', pin: '1234' }], tasks: [task],
    session: { role: 'student', studentId: 'learner' },
  });
  const completed = reduceClassroom(classroom, { type: 'acknowledge', id: task.id, at: '2026-12-01T18:15:00.000Z', note: 'I spotted a fork.' });
  assert.equal(completed.tasks[0].status, 'Completed');
  assert.equal(completed.submissions.chess.review, null);
  assert.deepEqual(currentReviewMetrics(completed.tasks, completed.submissions), { reviewed: 0, averagePercentage: null });
  const undone = reduceClassroom(completed, { type: 'unacknowledge', id: task.id, at: '2026-12-01T18:16:00.000Z' });
  assert.equal(undone.tasks[0].status, 'Pending');
  assert.equal(undone.tasks[0].acknowledgementUndoneAt, '2026-12-01T18:16:00.000Z');
  assert.equal(undone.drafts.chess, 'I spotted a fork.');
  assert.equal(undone.submissions.chess, undefined);
  validateClassroom(undone);
});
