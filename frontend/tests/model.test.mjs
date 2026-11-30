import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyClassroom, reduceClassroom, validateClassroom } from '../src/state/model.js';
import { currentReviewMetrics } from '../src/lib/reportMetrics.js';

const submittedAt = '2026-10-03T14:15:16.000Z';

function classroom() {
  return {
    ...emptyClassroom(),
    students: [{ id: 'learner-1', nickname: 'Mika', grade: '4', pin: '0123', avatar: '🦊', pacing: 'Flexible' }],
    activeStudentId: 'learner-1',
    tasks: [{ id: 'task-1', studentId: 'learner-1', title: 'Fractions', subject: 'Math', week: 'Week 1', status: 'Pending', minutes: 25, due: '' }],
  };
}

test('accepts and preserves valid v1 classrooms with optional fields omitted and extensions present', () => {
  const state = classroom();
  delete state.students[0].avatar;
  delete state.students[0].pacing;
  for (const key of ['subject', 'week', 'minutes', 'due']) delete state.tasks[0][key];
  state.extension = { source: 'older-export' };

  const restored = validateClassroom(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(restored.extension, { source: 'older-export' });
  assert.equal(restored.tasks[0].title, 'Fractions');
});

test('normalizes minimal v1 learner/task display fields without mutating the source', () => {
  const old = {
    version: 1,
    students: [{ id: 'learner-1', nickname: 'Mika', grade: '4', pin: '0123' }],
    tasks: [
      { id: 'task-1', studentId: 'learner-1', title: 'Fractions', status: 'Pending' },
      { id: 'task-2', studentId: 'learner-1', title: 'Shapes', status: 'Pending' },
    ],
    submissions: {}, drafts: {}, bookmarks: [], notes: {},
  };
  const normalized = validateClassroom(old);
  assert.equal(old.students[0].avatar, undefined);
  assert.deepEqual(normalized.students[0], { id: 'learner-1', nickname: 'Mika', grade: '4', pin: '0123', avatar: '🦊', pacing: 'Flexible' });
  assert.deepEqual(normalized.tasks.map(({ subject, week, minutes, due }) => ({ subject, week, minutes, due })), [
    { subject: 'General', week: 'Week 1', minutes: 25, due: '' },
    { subject: 'General', week: 'Week 1', minutes: 25, due: '' },
  ]);
  assert.equal(normalized.educator, '');
  assert.equal(normalized.activeStudentId, 'learner-1');
  assert.equal(normalized.session, null);
});

test('rejects malformed containers, duplicate profiles, and broken references', () => {
  const malformed = [];
  malformed.push(['submissions must be a map', state => { state.submissions = []; }]);
  malformed.push(['drafts must be a map', state => { state.drafts = null; }]);
  malformed.push(['unique profile IDs', state => { state.students.push({ ...state.students[0], nickname: 'Nia' }); }]);
  malformed.push(['reserved profile IDs', state => { state.students[0].id = '__proto__'; }]);
  malformed.push(['unique nicknames', state => { state.students.push({ ...state.students[0], id: 'learner-2', nickname: 'mika' }); }]);
  malformed.push(['task learner references', state => { state.tasks[0].studentId = 'missing'; }]);
  malformed.push(['active learner references', state => { state.activeStudentId = 'missing'; }]);
  malformed.push(['submission task references', state => { state.submissions.missing = { text: 'x', submittedAt, review: null }; }]);
  malformed.push(['draft task references', state => { state.drafts.missing = 'x'; }]);
  malformed.push(['note value types', state => { state.notes['learner-1'] = 12; }]);

  for (const [label, mutate] of malformed) {
    const state = classroom();
    mutate(state);
    assert.throws(() => validateClassroom(state), undefined, label);
  }
});

test('rejects invalid optional profile/task fields, submission timestamps, and review ranges', () => {
  const malformed = [
    state => { state.students[0].avatar = 7; },
    state => { state.tasks[0].minutes = Infinity; },
    state => { state.tasks[0].minutes = 481; },
    state => { state.tasks[0].due = '2026-02-30'; },
    state => { state.tasks[0].assignmentId = ''; },
    state => { state.submissions['task-1'] = { text: 'answer', submittedAt: 'yesterday', review: null }; },
    state => { state.submissions['task-1'] = { text: 'answer', submittedAt: '2026-02-30T14:15:16.000Z', review: null }; },
    state => { state.submissions['task-1'] = { text: 'answer', submittedAt, review: { score: 11, max: 10, feedback: 'Good' } }; },
    state => { state.submissions['task-1'] = { text: 'answer', submittedAt, review: { score: 5, max: 10, feedback: 'Good', reviewedAt: 'bad' } }; },
  ];
  for (const mutate of malformed) {
    const state = classroom();
    mutate(state);
    assert.throws(() => validateClassroom(state));
  }
});

test('validates sessions and keeps learner/session references in sync', () => {
  const state = classroom();
  state.session = { role: 'student', studentId: 'missing' };
  assert.throws(() => validateClassroom(state), /session/i);

  const next = reduceClassroom(classroom(), { type: 'session', session: { role: 'student', studentId: 'learner-1' } });
  assert.equal(next.activeStudentId, 'learner-1');
  assert.equal(next.session.role, 'student');

  const mismatched = classroom();
  mismatched.students.push({ id: 'learner-2', nickname: 'Nia', grade: '5', pin: '4567' });
  mismatched.session = { role: 'student', studentId: 'learner-2' };
  assert.throws(() => validateClassroom(mismatched), /session/i);
});

test('valid action sequence round-trips drafts, submission, review, bookmarks, and notes', () => {
  let state = classroom();
  state = reduceClassroom(state, { type: 'draft', id: 'task-1', text: 'I drew four equal parts.' });
  assert.equal(state.tasks[0].status, 'In Progress');
  state = reduceClassroom(state, { type: 'submit', id: 'task-1', text: 'I drew four equal parts.', at: submittedAt });
  state = reduceClassroom(state, { type: 'review', id: 'task-1', revise: false, review: { score: 8, max: 10, feedback: 'Show how you counted.', reviewedAt: submittedAt } });
  state = reduceClassroom(state, { type: 'bookmark', path: '/content/math.md' });
  state = reduceClassroom(state, { type: 'note', id: 'learner-1', text: 'Practice halves.' });

  const restored = validateClassroom(JSON.parse(JSON.stringify(state)));
  assert.equal(restored.tasks[0].status, 'Completed');
  assert.equal(restored.submissions['task-1'].review.score, 8);
  assert.equal(restored.drafts['task-1'], 'I drew four equal parts.');
  assert.deepEqual(restored.bookmarks, ['/content/math.md']);
  assert.equal(restored.notes['learner-1'], 'Practice halves.');
});

test('editing an active learner preserves the stable ID, tasks, work, and student session', () => {
  const state = classroom();
  state.session = { role: 'student', studentId: 'learner-1' };
  state.submissions['task-1'] = { text: 'My answer', submittedAt, review: null };
  state.drafts['task-1'] = 'My answer';
  state.notes['learner-1'] = 'Keep practicing.';

  const next = reduceClassroom(state, { type: 'profile', profile: { ...state.students[0], nickname: 'Mika J', grade: '5', pin: '4567' } });
  assert.equal(next.students.length, 1);
  assert.equal(next.students[0].id, 'learner-1');
  assert.equal(next.students[0].nickname, 'Mika J');
  assert.equal(next.tasks[0].studentId, 'learner-1');
  assert.equal(next.tasks[0].week, 'Week 1');
  assert.equal(next.submissions['task-1'].text, 'My answer');
  assert.equal(next.drafts['task-1'], 'My answer');
  assert.equal(next.notes['learner-1'], 'Keep practicing.');
  assert.deepEqual(next.session, { role: 'student', studentId: 'learner-1' });
});

test('deleting an active learner cascades work and selects a valid remaining learner', () => {
  const state = classroom();
  state.students.push({ id: 'learner-2', nickname: 'Nia', grade: '5', pin: '4567' });
  state.tasks.push({ id: 'task-2', studentId: 'learner-2', title: 'Reading', status: 'Pending' });
  state.submissions['task-1'] = { text: 'My answer', submittedAt, review: null };
  state.drafts['task-1'] = 'My answer';
  state.notes['learner-1'] = 'Private note';
  state.session = { role: 'student', studentId: 'learner-1' };

  const next = reduceClassroom(state, { type: 'delete-student', id: 'learner-1' });
  assert.deepEqual(next.students.map(student => student.id), ['learner-2']);
  assert.deepEqual(next.tasks.map(task => task.id), ['task-2']);
  assert.deepEqual(next.submissions, {});
  assert.deepEqual(next.drafts, {});
  assert.deepEqual(next.notes, {});
  assert.equal(next.activeStudentId, 'learner-2');
  assert.equal(next.session, null);
});

test('deleting the last learner yields an empty valid classroom and clears dependent educator references', () => {
  const state = classroom();
  state.session = { role: 'educator', studentId: 'learner-1' };
  state.tasks.push({ id: 'task-2', studentId: 'learner-1', title: 'Reading', status: 'Pending' });
  state.drafts['task-1'] = 'in progress';
  state.notes['learner-1'] = 'Private note';

  const next = reduceClassroom(state, { type: 'delete-student', id: 'learner-1' });
  assert.deepEqual(next.students, []);
  assert.deepEqual(next.tasks, []);
  assert.deepEqual(next.drafts, {});
  assert.deepEqual(next.notes, {});
  assert.equal(next.activeStudentId, '');
  assert.deepEqual(next.session, { role: 'educator' });
  assert.doesNotThrow(() => validateClassroom(next));
});

test('resubmission archives the prior answer and review while reports use only the current review', () => {
  let state = classroom();
  const revisedAt = '2026-10-04T10:00:00.000Z';
  state = reduceClassroom(state, { type: 'submit', id: 'task-1', text: 'First answer', at: submittedAt });
  state = reduceClassroom(state, { type: 'review', id: 'task-1', revise: true, review: { score: 4, max: 10, feedback: 'Explain your reasoning.', reviewedAt: revisedAt } });
  state = reduceClassroom(state, { type: 'submit', id: 'task-1', text: 'Revised answer', at: '2026-10-05T10:00:00.000Z' });

  assert.equal(state.tasks[0].status, 'Submitted');
  assert.equal(state.submissions['task-1'].text, 'Revised answer');
  assert.equal(state.submissions['task-1'].review, null);
  assert.equal(state.submissions['task-1'].history.length, 1);
  assert.deepEqual(state.submissions['task-1'].history[0], {
    text: 'First answer', submittedAt, review: { score: 4, max: 10, feedback: 'Explain your reasoning.', reviewedAt: revisedAt },
  });
  assert.equal(Object.hasOwn(state.submissions['task-1'].history[0], 'history'), false);

  state = reduceClassroom(state, { type: 'review', id: 'task-1', revise: false, review: { score: 9, max: 10, feedback: 'Clear explanation.', reviewedAt: '2026-10-06T10:00:00.000Z' } });
  assert.equal(state.tasks[0].status, 'Completed');
  assert.equal(state.submissions['task-1'].review.score, 9);
  assert.equal(state.submissions['task-1'].history[0].review.score, 4);
  assert.deepEqual(currentReviewMetrics(state.tasks, state.submissions), { reviewed: 1, averagePercentage: 90 });
  assert.doesNotThrow(() => validateClassroom(JSON.parse(JSON.stringify(state))));
});

test('backup validation rejects recursively nested submission history', () => {
  const state = classroom();
  state.submissions['task-1'] = {
    text: 'Current answer', submittedAt,
    history: [{ text: 'Earlier', submittedAt, review: null, history: [] }],
  };
  assert.throws(() => validateClassroom(state), /prior submission/i);
});

test('rejects malformed and out-of-range action payloads', () => {
  const state = classroom();
  const actions = [
    { type: 'select', id: 'missing' },
    { type: 'draft', id: 'missing', text: 'work' },
    { type: 'draft', id: 'task-1', text: 3 },
    { type: 'submit', id: 'task-1', text: 'answer', at: 'today' },
    { type: 'review', id: 'task-1', review: { score: 3, max: 2, feedback: 'Try again', reviewedAt: submittedAt } },
    { type: 'note', id: 'missing', text: 'note' },
    { type: 'task', id: 'missing', patch: { title: 'Oops' } },
    { type: 'import-tasks', tasks: [{ id: 'task-1', studentId: 'learner-1', title: 'Duplicate', status: 'Pending' }] },
  ];
  for (const action of actions) assert.throws(() => reduceClassroom(state, action), undefined, action.type);
});
