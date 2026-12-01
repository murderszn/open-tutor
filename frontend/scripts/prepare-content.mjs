import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inferArtifactHint } from '../src/lib/taskInteraction.js';
import { stripTitleEmojis } from '../src/lib/displayTitle.js';

const scriptPath = fileURLToPath(import.meta.url);
const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
const frontendRoot = path.join(repositoryRoot, 'frontend');
const SUPPORTED_RESOURCE_EXTENSIONS = new Set(['.md', '.csv', '.json']);
const JUNK_NAMES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const lists = await Promise.all(entries
    .filter(entry => !entry.name.startsWith('.') && !JUNK_NAMES.has(entry.name) && !entry.name.startsWith('~$') && !entry.name.endsWith('.log'))
    .map(entry => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]));
  return lists.flat();
}

const clean = text => text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`>#]/g, '').trim();
const subjectFor = p => p.includes('/math/') ? 'Math' : p.includes('/language-arts/') ? 'Language Arts' : p.includes('/social-studies/') ? 'Social Studies' : p.includes('/bible/') ? 'Bible' : p.includes('/stem/') || p.includes('/science/') ? 'Science' : /shell|git-|windows|algorithms|minecraft|roblox|navbar|terminal|cmd-/i.test(p) ? 'Technology' : 'General';

function getTitle(body, relative) {
  const heading = body.match(/^#\s+(.+)$/m)?.[1];
  if (heading) return stripTitleEmojis(clean(heading));
  return stripTitleEmojis(path.basename(relative, path.extname(relative))
    .split(/[-_\s]+/).filter(Boolean)
    .map(word => word.length <= 3 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1))
    .join(' '));
}

function getSummary(body, extension) {
  if (extension === '.csv') return 'Downloadable CSV dataset.';
  if (extension === '.json') return 'Downloadable JSON dataset.';
  const paragraph = body.split(/\n\s*\n/).find(part => !/^\s*[#>|-]/.test(part) && part.length > 30) || '';
  return clean(paragraph).slice(0, 220);
}

function isLearnerCurriculumDocument(relative) {
  if (!relative.startsWith('curriculum/')) return false;
  const unitIndex = relative.indexOf('/units/');
  if (unitIndex >= 0) {
    if (/\/(?:teacher|answer|rubric|resource|template|scope-and-sequence|assets)(?:\/|[-.]|$)/i.test(relative)) return false;
    if (/(?:^|\/)(?:teacher-guide|answer-key|resource-pack|scope-and-sequence)\.md$/i.test(relative)) return false;
    return /\/units\/[^/]+\/(?:README\.md|lessons\/[^/]+\.md|assessments\/[^/]+\.md|practice\.md|project\.md)$/i.test(relative);
  }
  return /\/(?:assignments|quizzes)\/.+\.md$/.test(relative)
    || /^curriculum\/grade-(?:k|[1-9]|1[0-2])\/[^/]+\/lessons\/[^/]+\.md$/i.test(relative)
    || /\/starter-lesson\.md$/.test(relative);
}

function assignmentKind(relative) {
  if (relative.includes('/quizzes/') || /(?:^|[-_])quiz\.md$/i.test(relative)) return 'Quiz';
  if (relative.includes('/assessments/')) return 'Assessment';
  if (relative.includes('/lessons/')) return 'Lesson';
  if (relative.endsWith('/practice.md')) return 'Practice';
  if (relative.endsWith('/project.md')) return 'Project';
  if (/\/units\/[^/]+\/README\.md$/.test(relative)) return 'Unit';
  return 'Assignment';
}

function shouldCatalogAssignment(relative) {
  if (!relative.endsWith('.md') || /teacher|answer|rubric|resource|template|scope-and-sequence/i.test(relative)) return false;
  if (relative.startsWith('curriculum/')) return isLearnerCurriculumDocument(relative);
  return relative.startsWith('assignments/') && relative.endsWith('/README.md') && relative !== 'assignments/README.md';
}

async function readCuratedResources(file) {
  try {
    const index = JSON.parse(await readFile(file, 'utf8'));
    return new Map(index.filter(item => item && typeof item.path === 'string').map(item => [item.path, item]));
  } catch (error) {
    if (error.code === 'ENOENT') return new Map();
    throw error;
  }
}

function inferGrades(relative) {
  const grade = relative.match(/(?:^|\/)grade-([^/.]+)(?:\/|\.|$)/)?.[1];
  if (grade) return grade.toUpperCase();
  return 'K-12';
}

function resourceType(relative, extension) {
  if (extension === '.csv' || extension === '.json') return 'dataset';
  return /(?:^|\/)README\.md$/i.test(relative) ? 'index' : 'guide';
}

function resourceId(relative) {
  return `resource-${relative.replaceAll('/', '--').replace(/[^a-z0-9-]/gi, '-')}`;
}

function pathsOverlap(left, right) {
  const a = path.resolve(left);
  const b = path.resolve(right);
  return a === b || a.startsWith(`${b}${path.sep}`) || b.startsWith(`${a}${path.sep}`);
}

/**
 * Rebuild app content and generated indexes from isolated source/output roots.
 * sourceRoot contains assignments/, curriculum/, resources/. outputRoot is the
 * frontend root that receives public/content/ and src/data/*generated.json.
 */
export async function prepareContent({ sourceRoot = repositoryRoot, outputRoot = frontendRoot } = {}) {
  const sourceFolders = ['assignments', 'curriculum', 'resources'];
  for (const folder of sourceFolders) {
    const source = path.join(sourceRoot, folder);
    const info = await stat(source);
    if (!info.isDirectory()) throw new Error(`Missing content directory: ${source}`);
  }

  const contentOutput = path.join(outputRoot, 'public', 'content');
  for (const folder of sourceFolders) {
    const source = path.join(sourceRoot, folder);
    if (pathsOverlap(source, contentOutput)) {
      throw new Error(`Generated content output overlaps source directory: ${source}`);
    }
  }
  const dataOutput = path.join(outputRoot, 'src', 'data');
  await rm(contentOutput, { recursive: true, force: true });
  await mkdir(contentOutput, { recursive: true });
  await mkdir(dataOutput, { recursive: true });

  const assignments = [];
  const resources = [];
  const curatedResources = await readCuratedResources(path.join(dataOutput, 'resources.json'));

  for (const folder of sourceFolders) {
    const source = path.join(sourceRoot, folder);
    const files = await walk(source);
    for (const file of files) {
      const relativeWithinFolder = path.relative(source, file).split(path.sep).join('/');
      const relative = `${folder}/${relativeWithinFolder}`;
      const extension = path.extname(file).toLowerCase();
      const destination = path.join(contentOutput, folder, relativeWithinFolder);
      await mkdir(path.dirname(destination), { recursive: true });
      await cp(file, destination);

      if (folder === 'resources' && SUPPORTED_RESOURCE_EXTENSIONS.has(extension)) {
        const body = extension === '.md' ? await readFile(file, 'utf8') : '';
        const curated = curatedResources.get(relative) || {};
        resources.push({
          ...curated,
          id: curated.id || resourceId(relative),
          title: curated.title || getTitle(body, relative),
          subject: curated.subject || subjectFor(relative),
          grades: curated.grades || inferGrades(relative),
          type: curated.type || resourceType(relative, extension),
          path: relative,
          summary: curated.summary || getSummary(body, extension),
        });
      }

      if (!shouldCatalogAssignment(relative)) continue;
      const body = await readFile(file, 'utf8');
      const sourceTitle = getTitle(body, relative);
      const starter = /\/starter-lesson\.md$/.test(relative);
      const subjectTitle = path.basename(path.dirname(file)).split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
      const title = starter
        ? `Grade ${relative.match(/grade-([^/]+)/)?.[1]?.toUpperCase()} ${subjectTitle} — ${sourceTitle.replace(/^starter lesson\s*[—:-]?\s*/i, '')}`
        : sourceTitle;
      assignments.push({
        id: relative.replace(/\.md$/, '').replaceAll('/', '--'),
        title,
        path: relative,
        grade: relative.match(/grade-([^/]+)/)?.[1]?.toUpperCase() || null,
        subject: subjectFor(relative),
        kind: assignmentKind(relative),
        summary: getSummary(body, extension),
        ...(['Assignment', 'Project'].includes(assignmentKind(relative)) && inferArtifactHint(body) ? { artifactActivity: true } : {}),
      });
    }
  }

  assignments.sort((a, b) => a.title.localeCompare(b.title));
  resources.sort((a, b) => a.title.localeCompare(b.title));
  await writeFile(path.join(dataOutput, 'catalog.generated.json'), JSON.stringify(assignments, null, 2));
  await writeFile(path.join(dataOutput, 'resources.generated.json'), JSON.stringify(resources, null, 2));
  return { assignments: assignments.length, resources: resources.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  const result = await prepareContent();
  console.log(`Prepared ${result.assignments} assignments and ${result.resources} resources.`);
}
