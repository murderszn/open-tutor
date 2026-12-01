import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { importLearningCenter, isoDate, weekFor } from '../scripts/import-learning-center.mjs';
import { mergeLearningCenter, reconcileLocalLearnerPins } from '../src/state/learningCenter.js';
import { emptyClassroom } from '../src/state/model.js';
import { localLearningCenter } from '../scripts/local-learning-center.mjs';
import { defaultScheduleWeek, upcomingTasks } from '../src/lib/scheduleDates.js';

async function put(root, file, text) {
  await mkdir(path.dirname(path.join(root, file)), { recursive: true });
  await writeFile(path.join(root, file), text);
}

test('an explicit local PIN revision applies once to the matching learner ID', () => {
  const learner = { id: 'local-learner', nickname: 'Learner', grade: '5', pin: '1234' };
  const current = { ...emptyClassroom(), students: [learner, { ...learner, id: 'another-learner' }], notes: { 'local-learner': 'Keep this note.' } };
  const source = { students: [{ ...learner, pin: '6789', pinRevision: 2 }] };
  const next = reconcileLocalLearnerPins(current, source);
  assert.equal(next.students[0].pin, '6789');
  assert.equal(next.students[0].pinRevision, 2);
  assert.equal(next.students[1], current.students[1]);
  assert.equal(next.notes, current.notes);
  assert.equal(reconcileLocalLearnerPins(next, source), next);
  assert.equal(reconcileLocalLearnerPins(current, { students: [{ ...learner, pin: '6789' }] }), current);
});

test('import reconciles master and longer student schedules without losing repeats, dates, or encoded links', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'opentutor-import-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const sourceRoot = path.join(root, 'source');
  const outputRoot = path.join(root, 'local');
  const linked = 'students/river/grade-5/math/quizzes/week-##_quiz.md';
  await put(sourceRoot, linked, '# Fraction check\n\nExplain your answer.\n\n## Parent Answer Key\n\nThe model answer stays with the educator.');
  await put(sourceRoot, 'resources/guide.md', '# Reference\n\nHelpful reference.');
  await put(sourceRoot, 'master-schedule.json', JSON.stringify([
    { Date: '2026-09-30', Student: 'River', Grade: '5th Grade', 'Study Area': 'Math', Task: `Try [check](${linked})`, Status: 'Pending' },
    { Date: '2026-09-30', Student: 'River', Grade: '5th Grade', 'Study Area': 'Math', Task: `Try [check](${linked})`, Status: 'Pending' },
    { Date: '2026-09-29', Student: 'River', Grade: '5th Grade', 'Study Area': 'Bible', Task: 'Reflect on kindness.', Status: 'Completed' },
  ]));
  await put(sourceRoot, 'students/river/schedule.csv', 'Date,Study Area,Task,Status\n"September 30, 2026",Math,"Try [check](./grade-5/math/quizzes/week-%23%23_quiz.md)",Submitted\n"Dec 31, 2026",Language Arts,"Write a story, then explain it.",Pending\n');
  const publicCatalog = [{ id:'new-lesson', path:'curriculum/grade-5/math/lessons/fractions.md', grade:'5', subject:'Math', title:'Fractions' }, { id:'wrong-grade', path:'curriculum/grade-8/math/lessons/algebra.md', grade:'8', title:'Algebra' }];
  const result = await importLearningCenter({ sourceRoot, outputRoot, publicCatalog });
  assert.equal(result.classroom.students[0].grade, '5');
  assert.equal(result.report.students[0].overlapRows, 1);
  assert.equal(result.report.students[0].importedTasks, 4);
  assert.equal(result.classroom.tasks.length, 5);
  assert.equal(result.classroom.tasks.filter(task => task.due === '2026-09-30').length, 2);
  assert.equal(result.report.convertedSubmitted, 1);
  assert.equal(result.classroom.tasks.find(task => task.source.originalStatus === 'Submitted').status, 'In Progress');
  assert.match(result.classroom.tasks.find(task => task.assignmentId?.startsWith('jfd-')).instructions, /%23%23/);
  assert.deepEqual(result.report.missingScheduleLinks, []);
  assert.equal(result.report.enrichment.length, 1);
  assert.ok(result.catalog.some(item => item.path === `jfd/${linked}`));
  const learnerBody = await readFile(path.join(outputRoot, 'content', linked), 'utf8');
  assert.ok(!learnerBody.includes('The model answer'));
  assert.match(learnerBody, /Educator answer key/);
  assert.match(await readFile(path.join(outputRoot, 'content/students/river/grade-5/math/quizzes/answers/week-##_quiz.md'), 'utf8'), /The model answer stays with the educator/);
  const second = await importLearningCenter({ sourceRoot, outputRoot, publicCatalog });
  assert.deepEqual(result.classroom.students, second.classroom.students, 'PINs survive refreshes');
  assert.deepEqual(result.classroom.tasks.map(t => t.id), second.classroom.tasks.map(t => t.id), 'stable IDs permit safe repeated imports');
  const broken = JSON.parse(await readFile(path.join(sourceRoot, 'master-schedule.json'), 'utf8'));
  broken[0].Task = '[missing](resources/not-present.md)';
  await put(sourceRoot, 'master-schedule.json', JSON.stringify(broken));
  await assert.rejects(importLearningCenter({ sourceRoot, outputRoot }), /Schedule links are missing/);
  assert.deepEqual(JSON.parse(await readFile(path.join(outputRoot, 'manifest.json'), 'utf8')).classroom, second.classroom, 'failed refresh preserves last usable manifest');
});

test('private imports accept every high-school grade and reject grades outside K–12', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'opentutor-high-school-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const grade of ['9', '10', '11', '12', '0', '13']) {
    const sourceRoot = path.join(root, grade, 'source');
    const outputRoot = path.join(root, grade, 'local');
    await put(sourceRoot, 'master-schedule.json', JSON.stringify([
      { Date: '2026-10-26', Student: 'River', Grade: `Grade ${grade}`, 'Study Area': 'Math', Task: 'Explain a model.', Status: 'Pending' },
    ]));
    await put(sourceRoot, 'students/river/schedule.csv', 'Date,Study Area,Task,Status\n2026-10-26,Math,Explain a model.,Pending\n');
    await put(sourceRoot, `students/river/grade-${grade}/math/assignments/model.md`, '# Modeling\n\nExplain a mathematical model.');
    if (['0', '13'].includes(grade)) {
      await assert.rejects(importLearningCenter({ sourceRoot, outputRoot }), /Cannot infer a K–12 grade/);
    } else {
      const result = await importLearningCenter({ sourceRoot, outputRoot });
      assert.equal(result.classroom.students[0].grade, grade);
      assert.ok(result.catalog.some(item => item.grade === grade));
    }
  }
});

test('merge preserves work and PINs, remaps matching nicknames, and remains idempotent', () => {
  const current = { ...emptyClassroom(), students:[{ id:'existing', nickname:'River', grade:'5', pin:'6789' }], activeStudentId:'existing', tasks:[{ id:'task-1', studentId:'existing', title:'Keep my work', status:'In Progress' }], drafts:{ 'task-1':'my draft' }, notes:{ existing:'my note' } };
  const imported = { ...emptyClassroom(), students:[{ id:'learning-center-river', nickname:'River', grade:'5', pin:'1234' }], activeStudentId:'learning-center-river', tasks:[{ id:'task-2', studentId:'learning-center-river', title:'New work', status:'Pending' }] };
  const merged = mergeLearningCenter(current, imported);
  assert.equal(merged.students.length, 1);
  assert.equal(merged.students[0].pin, '6789');
  assert.equal(merged.tasks[1].studentId, 'existing');
  assert.deepEqual(merged.drafts, current.drafts);
  assert.deepEqual(merged.notes, current.notes);
  assert.deepEqual(mergeLearningCenter(merged, imported), merged);
  assert.throws(() => mergeLearningCenter({ ...current, students:[{ ...current.students[0], grade:'4' }] }, imported), /Review the profile/);
  assert.throws(() => mergeLearningCenter({ ...current, session:{ role:'student', studentId:'existing' } }, imported), /educator view/);
});

test('private metadata is excluded from builds, preview, and network-bound dev hosts', async t => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'opentutor-private-build-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await put(root, 'manifest.json', JSON.stringify({ classroom:{ privateMarker:'must-stay-local' }, catalog:[], resources:[] }));
  const plugin = localLearningCenter({ root });
  const id = plugin.resolveId('virtual:learning-center');
  plugin.configResolved({ command:'build', server:{} });
  assert.deepEqual(JSON.parse(plugin.load(id).slice('export default '.length, -1)), { classroom:null, catalog:[], resources:[], report:null });
  plugin.configResolved({ command:'serve', isPreview:true, server:{} });
  assert.equal(JSON.parse(plugin.load(id).slice('export default '.length, -1)).classroom, null);
  assert.throws(() => plugin.configResolved({ command:'serve', server:{ host:'0.0.0.0' } }), /loopback/);
  plugin.configResolved({ command:'serve', server:{ host:'127.0.0.1' } });
  assert.equal(JSON.parse(plugin.load(id).slice('export default '.length, -1)).classroom.privateMarker, 'must-stay-local');
});

test('dated schedules open on the local current week and show upcoming tasks first', () => {
  const now = new Date(2026, 9, 6, 10);
  assert.equal(isoDate('October 06, 2026'), '2026-10-06');
  assert.equal(weekFor('2026-10-06'), 'Week of 2026-10-05');
  assert.throws(() => isoDate('2026-02-30'), /Invalid/);
  const tasks = [{ id:'old', due:'2026-07-01', week:'Week of 2026-06-29', status:'Pending' }, { id:'today', due:'2026-10-06', week:'Week of 2026-10-05', status:'Pending' }, { id:'future', due:'2026-10-07', week:'Week of 2026-10-05', status:'Pending' }, { id:'done', due:'2026-10-06', status:'Completed' }];
  assert.equal(defaultScheduleWeek(tasks, now), 'Week of 2026-10-05');
  assert.equal(defaultScheduleWeek([], now), 'All');
  assert.deepEqual(upcomingTasks(tasks, now).map(t => t.id), ['today','future']);
});
