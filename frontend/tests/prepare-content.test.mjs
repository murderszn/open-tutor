import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { prepareContent } from '../scripts/prepare-content.mjs';

async function put(root, relative, content = '') {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
  return file;
}

async function fileMap(root, relative = '') {
  const dir = path.join(root, relative);
  const entries = await readdir(dir, { withFileTypes: true });
  const pairs = await Promise.all(entries.map(async entry => {
    const child = path.posix.join(relative.split(path.sep).join('/'), entry.name);
    if (entry.isDirectory()) return fileMap(root, child);
    return [[child, await readFile(path.join(root, child))]];
  }));
  return Object.fromEntries(pairs.flat());
}

test('content preparation discovers learner curriculum and resources, excludes staff material, and refreshes owned output', async t => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'opentutor-content-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const sourceRoot = path.join(temp, 'source');
  const outputRoot = path.join(temp, 'frontend');
  for (const folder of ['assignments', 'curriculum', 'resources']) await mkdir(path.join(sourceRoot, folder), { recursive: true });

  await put(sourceRoot, 'assignments/README.md', '# Assignment index\n\nMust not be a task.');
  await put(sourceRoot, 'assignments/demo/README.md', '# Existing Assignment\n\nA learner-facing shared assignment for testing catalog stability.');
  await put(sourceRoot, 'curriculum/grade-5/math/assignments/legacy.md', '# Legacy Curriculum Assignment\n\nA learner-facing legacy assignment with the existing path-based identifier.');
  const continuingLesson = 'curriculum/grade-6/math/lessons/equivalent-expressions.md';
  await put(sourceRoot, continuingLesson, '# Grade 6 Mathematics — Equivalent expressions\n\nA continuing lesson with worked examples and independent practice.');
  await put(sourceRoot, 'curriculum/grade-6/math/answers/equivalent-expressions.md', '# Teacher key\n\nAnswers must not appear as learner tasks.');
  await put(sourceRoot, 'curriculum/grade-12/math/lessons/modeling.md', '# Grade 12 Modeling\n\nA learner-facing high-school modeling lesson.');
  const unit = 'curriculum/grade-k/math/units/unit-01-counting';
  await put(sourceRoot, `${unit}/README.md`, '# Unit 01: Counting Things\n\nUnit overview for learners.');
  const lessonPath = `${unit}/lessons/lesson-01-count-to-five.md`;
  await put(sourceRoot, lessonPath, '# Count to Five\n\nA learner-facing lesson for counting objects and explaining the total.');
  await put(sourceRoot, `${unit}/practice.md`, '# Counting Practice\n\nPractice counting groups of objects and explaining the total.');
  await put(sourceRoot, `${unit}/project.md`, '# Sorting Project\n\nSort a small group of objects and describe the groups.');
  await put(sourceRoot, `${unit}/assessments/week-01_quiz.md`, '# Counting Quiz\n\nCheck counting and classification with these short questions.');
  await put(sourceRoot, `${unit}/assessments/unit-assessment.md`, '# Unit Assessment\n\nShow what you can count and classify independently.');
  await put(sourceRoot, `${unit}/teacher-guide.md`, '# Teacher Guide\n\nStaff-only notes.');
  await put(sourceRoot, `${unit}/answer-key.md`, '# Answer Key\n\nStaff-only answers.');
  await put(sourceRoot, `${unit}/resource-pack.md`, '# Resource Pack\n\nStaff-only curated resources.');
  await put(sourceRoot, `${unit}/assets/README.md`, '# Asset Notes\n\nStaff-only asset notes.');
  await put(sourceRoot, `${unit}/assets/sorting-tray.png`, 'fixture image');

  const curatedPath = 'resources/curated-guide.md';
  await put(sourceRoot, curatedPath, '# Source Guide\n\nA source summary that remains behind the curated metadata.');
  await put(sourceRoot, 'resources/k-8/grades/grade-k.md', '# Kindergarten Coverage\n\nA practical guide about the kindergarten coverage and grade-specific planning.');
  await put(sourceRoot, 'resources/example.csv', 'one,two\n1,2\n');
  await put(sourceRoot, 'resources/countries.json', '{"countries":[]}');
  await put(sourceRoot, 'resources/shared/data.csv', 'kind,value\ncsv,1\n');
  await put(sourceRoot, 'resources/shared/data.json', '{"kind":"json"}');
  await put(sourceRoot, 'resources/.hidden.md', '# Hidden resource\n\nThis must be skipped.');
  await put(sourceRoot, 'resources/.DS_Store', 'junk');

  await put(outputRoot, 'src/data/resources.json', JSON.stringify([{
    id: 'r777', title: 'Curated Guide Title', subject: 'Science', grades: '2-4', type: 'reference',
    path: curatedPath, summary: 'Curated summary stays useful and intact.',
  }]));
  await put(outputRoot, 'public/content/resources/deleted-source.md', 'stale output');
  const beforeGeneration = await fileMap(sourceRoot);

  const generated = await prepareContent({ sourceRoot, outputRoot });
  const assignments = JSON.parse(await readFile(path.join(outputRoot, 'src/data/catalog.generated.json'), 'utf8'));
  const resources = JSON.parse(await readFile(path.join(outputRoot, 'src/data/resources.generated.json'), 'utf8'));
  const contentRoot = path.join(outputRoot, 'public/content');

  assert.equal(generated.assignments, assignments.length);
  assert.equal(generated.resources, resources.length);
  assert.ok(assignments.some(item => item.id === 'assignments--demo--README' && item.title === 'Existing Assignment'));
  assert.ok(assignments.some(item => item.id === 'curriculum--grade-5--math--assignments--legacy' && item.title === 'Legacy Curriculum Assignment'));
  assert.deepEqual(
    assignments.filter(item => item.path.startsWith(`${unit}/`)).map(item => item.path).sort(),
    [
      `${unit}/README.md`, `${unit}/assessments/unit-assessment.md`, `${unit}/assessments/week-01_quiz.md`,
      `${unit}/lessons/lesson-01-count-to-five.md`, `${unit}/practice.md`, `${unit}/project.md`,
    ].sort(),
  );
  assert.equal(assignments.find(item => item.path === `${unit}/assessments/week-01_quiz.md`).kind, 'Quiz');
  assert.equal(assignments.find(item => item.path === `${unit}/assessments/unit-assessment.md`).kind, 'Assessment');
  assert.ok(!assignments.some(item => /teacher-guide|answer-key|resource-pack|assets\//.test(item.path)));
  assert.ok(!assignments.some(item => item.path === 'assignments/README.md'));
  const continuingEntry = assignments.find(item => item.path === continuingLesson);
  assert.equal(continuingEntry.kind, 'Lesson');
  assert.equal(continuingEntry.grade, '6');
  assert.ok(assignments.some(item => item.grade === '12' && item.path === 'curriculum/grade-12/math/lessons/modeling.md'));
  assert.equal(resources.find(item => item.path === 'resources/example.csv').grades, 'K-12');
  assert.equal(continuingEntry.subject, 'Math');
  assert.ok(!assignments.some(item => item.path.includes('/answers/')));

  assert.equal(resources.length, 6);
  assert.deepEqual(new Set(resources.map(item => item.path)), new Set([
    curatedPath,
    'resources/k-8/grades/grade-k.md',
    'resources/example.csv',
    'resources/countries.json',
    'resources/shared/data.csv',
    'resources/shared/data.json',
  ]));
  assert.equal(new Set(resources.map(item => item.id)).size, resources.length, 'fallback resource IDs include file extensions');
  assert.deepEqual(resources.find(item => item.path === curatedPath), {
    id: 'r777', title: 'Curated Guide Title', subject: 'Science', grades: '2-4', type: 'reference',
    path: curatedPath, summary: 'Curated summary stays useful and intact.',
  });
  assert.equal(resources.find(item => item.path === 'resources/example.csv').type, 'dataset');
  assert.equal(resources.find(item => item.path === 'resources/k-8/grades/grade-k.md').title, 'Kindergarten Coverage');
  assert.equal(resources.find(item => item.path === 'resources/k-8/grades/grade-k.md').grades, 'K');
  assert.ok(!resources.some(item => item.path.includes('.hidden')));
  assert.ok(!await exists(path.join(contentRoot, 'resources/deleted-source.md')));
  assert.ok(await exists(path.join(contentRoot, `${unit}/assets/sorting-tray.png`)));
  assert.ok(!await exists(path.join(contentRoot, 'resources/.hidden.md')));
  assert.deepEqual(await fileMap(sourceRoot), beforeGeneration, 'generation must not modify its sources');

  await rm(path.join(sourceRoot, lessonPath));
  await rm(path.join(sourceRoot, 'resources/k-8/grades/grade-k.md'));
  await prepareContent({ sourceRoot, outputRoot });
  const refreshedAssignments = JSON.parse(await readFile(path.join(outputRoot, 'src/data/catalog.generated.json'), 'utf8'));
  const refreshedResources = JSON.parse(await readFile(path.join(outputRoot, 'src/data/resources.generated.json'), 'utf8'));
  assert.ok(!refreshedAssignments.some(item => item.path === lessonPath));
  assert.ok(!refreshedResources.some(item => item.path === 'resources/k-8/grades/grade-k.md'));
  assert.ok(!await exists(path.join(contentRoot, lessonPath)));
  assert.ok(!await exists(path.join(contentRoot, 'resources/k-8/grades/grade-k.md')));
});

test('content preparation rejects output paths that overlap source folders before deleting anything', async t => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'opentutor-content-overlap-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const sourceRoot = path.join(temp, 'source');
  const preserved = await put(sourceRoot, 'assignments/fixture/README.md', '# Keep this source');
  for (const folder of ['curriculum', 'resources']) await mkdir(path.join(sourceRoot, folder), { recursive: true });
  const before = await readFile(preserved, 'utf8');

  await assert.rejects(
    prepareContent({ sourceRoot, outputRoot: path.join(sourceRoot, 'assignments', 'fixture') }),
    /Generated content output overlaps source directory/,
  );
  assert.equal(await readFile(preserved, 'utf8'), before);
});

async function exists(pathname) {
  try { await readFile(pathname); return true; } catch (error) { if (error.code === 'ENOENT') return false; throw error; }
}
