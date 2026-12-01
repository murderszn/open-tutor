import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { parseCsvRecords } from '../src/lib/csv.js';
import { emptyClassroom, validateClassroom } from '../src/state/model.js';
import { stripTitleEmojis } from '../src/lib/displayTitle.js';

const repositoryRoot = fileURLToPath(new URL('../../', import.meta.url));
const hash = text => createHash('sha256').update(text).digest('hex').slice(0, 20);
const clean = text => text.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`>#]/g, '').trim();
const subjectFor = name => name === 'stem' ? 'Science' : name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
const encodeFilename = value => encodeURIComponent(value).replace(/[()]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);

async function walk(root, relative = '') {
  const entries = await readdir(path.join(root, relative), { withFileTypes: true });
  const lists = await Promise.all(entries.filter(e => !e.name.startsWith('.') && !e.name.startsWith('~$')).map(e => {
    const next = path.posix.join(relative, e.name);
    return e.isDirectory() ? walk(root, next) : [next];
  }));
  return lists.flat().sort();
}

export function isoDate(value) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value) return value;
  }
  const match = String(value).match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (match) {
    const month = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(match[1].slice(0, 3).toLowerCase());
    if (month >= 0) return isoDate(`${match[3]}-${String(month + 1).padStart(2, '0')}-${match[2].padStart(2, '0')}`);
  }
  throw new Error(`Invalid schedule date: ${value}`);
}

export function weekFor(date) {
  const day = new Date(`${date}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() - (day.getUTCDay() + 6) % 7);
  return `Week of ${day.toISOString().slice(0, 10)}`;
}

function gradeFor(value) {
  if (/kindergarten|^k$/i.test(value)) return 'K';
  const grade = String(value).match(/\d+/)?.[0];
  if (!grade || Number(grade) < 1 || Number(grade) > 12) throw new Error(`Cannot infer a K–12 grade from: ${value}`);
  return grade;
}

function localReference(href, current, files) {
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(href)) return null;
  // Legacy filename templates contain literal ##; only treat # as a fragment
  // when the full filename does not exist in the source snapshot.
  try {
    const literal = path.posix.normalize(path.posix.join(path.posix.dirname(current), decodeURIComponent(href)));
    if (files.has(literal)) return { path: literal, section: '', exists: true };
  } catch { /* Fall through to URL parsing. */ }
  let parsed;
  try { parsed = new URL(href, `https://content.invalid/${current}`); } catch { return null; }
  if (parsed.origin !== 'https://content.invalid') return null;
  let relative;
  try {
    const rawPath = decodeURIComponent(href.split(/[?#]/, 1)[0]);
    relative = rawPath.startsWith('/') ? rawPath.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(current), rawPath));
  } catch { return null; }
  if (!files.has(relative) && files.has(`${relative.replace(/\/$/, '')}/README.md`)) relative = `${relative.replace(/\/$/, '')}/README.md`;
  return { path: relative, section: parsed.hash.slice(1), exists: files.has(relative) };
}

/** Import a private snapshot into ignored local storage. No public library is changed. */
export async function importLearningCenter({ sourceRoot, outputRoot, publicCatalog = [], sourceRevision = '', addEnrichment = true } = {}) {
  sourceRoot = path.resolve(sourceRoot);
  outputRoot = path.resolve(outputRoot);
  if (outputRoot === sourceRoot || outputRoot.startsWith(`${sourceRoot}${path.sep}`) || sourceRoot.startsWith(`${outputRoot}${path.sep}`)) throw new Error('Keep import output separate from its source snapshot.');
  const master = JSON.parse(await readFile(path.join(sourceRoot, 'master-schedule.json'), 'utf8'));
  if (!Array.isArray(master) || !master.length) throw new Error('The master schedule is empty.');
  const old = await readFile(path.join(outputRoot, 'manifest.json'), 'utf8').then(JSON.parse).catch(e => { if (e.code === 'ENOENT') return null; throw e; });
  const files = new Set(await walk(sourceRoot));
  const classroom = emptyClassroom();
  classroom.settings = { name: 'Family Learning Center', defaultGrade: '4', defaultPacing: 'Flexible', defaultTaskMinutes: 25 };
  const names = [...new Set(master.map(row => row.Student))];
  const report = { sourceRevision, importedAt: new Date().toISOString(), masterRows: master.length, masterRange: '', students: [], missingScheduleLinks: [], sourceLinkRepairs: [], generatedIndexes: [], separatedAnswerKeys: [], enrichment: [], convertedSubmitted: 0 };
  const catalog = [];
  const resources = [];

  for (const name of names) {
    const slug = name.toLowerCase();
    if (!/^[a-z][a-z-]*$/.test(slug)) throw new Error('Use first-name student folders with lowercase letters and hyphens.');
    const studentMaster = master.filter(row => row.Student === name);
    const latest = [...studentMaster].sort((a, b) => b.Date.localeCompare(a.Date))[0];
    const grade = gradeFor(latest.Grade);
    const id = `learning-center-${slug}`;
    const previous = old?.classroom?.students?.find(s => s.id === id);
    const student = { id, nickname: name, grade, pin: previous?.pin || String(randomInt(1000, 10000)), avatar: ['🦊','🦁','🐼'][classroom.students.length % 3], pacing: 'Flexible' };
    if (Number.isSafeInteger(previous?.pinRevision)) student.pinRevision = previous.pinRevision;
    classroom.students.push(student);
    const currentTrack = `students/${slug}/${grade === 'K' ? 'kindergarten' : `grade-${grade}`}/`;
    const records = parseCsvRecords(await readFile(path.join(sourceRoot, `students/${slug}/schedule.csv`), 'utf8')).filter(r => r.cells.some(c => c.trim()));
    if (records[0].cells.join('|') !== 'Date|Study Area|Task|Status') throw new Error(`Unexpected schedule columns for ${name}.`);
    const personal = records.slice(1).map(({ cells, row }) => {
      if (cells.length !== 4) throw new Error(`Malformed schedule row ${row} for ${name}.`);
      return { Date: isoDate(cells[0]), 'Study Area': cells[1], Task: cells[2], Status: cells[3], source: `students/${slug}/schedule.csv`, row };
    });
    const masterRows = studentMaster.map((r, index) => ({ ...r, Date: isoDate(r.Date), source: 'master-schedule.json', row: index + 1 }));
    // Reconcile a multiset: exact overlaps merge, deliberate repeated tasks survive.
    const occurrences = new Map();
    const personalCounts = new Map();
    const makeKey = row => `${row.Date}|${row['Study Area'].trim()}|${rewrite(row.Task, row.source).replace(/\s+/g, ' ').trim()}`;
    function rewrite(text, source) {
      return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (whole, label, href) => {
        const target = localReference(href, source, files);
        if (!target) return whole;
        const params = new URLSearchParams({ path: `jfd/${target.path}` });
        if (target.section) params.set('section', target.section);
        return `[${label}](/site/#/document?${params})`;
      });
    }
    function add(row) {
      const key = makeKey(row);
      const occurrence = (occurrences.get(key) || 0) + 1;
      occurrences.set(key, occurrence);
      const taskId = `learning-center-${hash(`${id}|${key}|${occurrence}`)}`;
      let status = row.Status?.trim() || 'Pending';
      if (status === 'Submitted') { status = 'In Progress'; report.convertedSubmitted++; }
      if (!['Pending','In Progress','Completed','Blocked'].includes(status)) throw new Error(`Unknown status: ${row.Status}`);
      const links = [...row.Task.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].map(m => localReference(m[2], row.source, files)).filter(Boolean);
      for (const link of links.filter(l => !l.exists)) report.missingScheduleLinks.push({ student: name, date: row.Date, path: link.path, source: row.source });
      const linked = links.find(l => l.exists && l.path.endsWith('.md'));
      const instructions = row.Task.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (whole, label, href) => {
        const target = localReference(href, row.source, files);
        if (!target?.exists) return whole;
        const relative = path.posix.relative(path.posix.dirname(row.source), target.path).split('/').map(part => part === '..' ? part : encodeFilename(part)).join('/');
        return `[${label}](${relative}${target.section ? `#${target.section}` : ''})`;
      });
      const task = { id: taskId, studentId: id, title: stripTitleEmojis(clean(row.Task)), subject: row['Study Area'].trim(), week: weekFor(row.Date), due: row.Date, status, minutes: grade === 'K' ? 15 : 25, instructions, instructionPath: `jfd/${row.source}`, source: { file: row.source, row: row.row, originalStatus: row.Status, replaySourceDate: row['Replay Source Date'] || '' } };
      if (linked) task.assignmentId = `jfd-${hash(linked.path)}`;
      classroom.tasks.push(task);
      return task;
    }
    for (const row of personal) {
      const key = makeKey(row);
      personalCounts.set(key, (personalCounts.get(key) || 0) + 1);
      add(row);
    }
    let overlaps = 0;
    for (const row of masterRows) {
      const key = makeKey(row);
      const available = personalCounts.get(key) || 0;
      if (available) { personalCounts.set(key, available - 1); overlaps++; }
      else add(row);
    }
    const trackDocuments = [...files].filter(f => f.startsWith(currentTrack) && f.endsWith('.md'));
    const linkedDocuments = new Set(classroom.tasks.filter(t => t.studentId === id && t.assignmentId).map(t => t.assignmentId));
    for (const file of files) {
      if (!file.endsWith('.md')) continue;
      const documentId = `jfd-${hash(file)}`;
      const inTrack = file.startsWith(currentTrack);
      const assignable = inTrack && (file.includes('/assignments/') || file.includes('/quizzes/') || grade === 'K' && !/README|weekly-rhythm|replay-2026/.test(file));
      if (!assignable && !linkedDocuments.has(documentId)) continue;
      if (catalog.some(a => a.id === documentId)) continue;
      const body = await readFile(path.join(sourceRoot, file), 'utf8');
      const title = stripTitleEmojis(clean(body.match(/^#\s+(.+)$/m)?.[1] || path.basename(file, '.md')));
      const part = file.split('/')[3];
      catalog.push({ id: documentId, title, path: `jfd/${file}`, grade: inTrack ? grade : null, subject: file.startsWith('students/') ? subjectFor(part || 'general') : 'General', kind: file.includes('/quizzes/') ? 'Quiz' : 'Assignment', summary: 'Imported learning-center material. Original instructions and links are preserved.', studentId: file.startsWith('students/') ? id : undefined, local: true });
    }
    // Every current-track Markdown document is discoverable, including scope and sequence.
    for (const file of trackDocuments) {
      const body = await readFile(path.join(sourceRoot, file), 'utf8');
      resources.push({ id: `jfd-resource-${hash(file)}`, title: stripTitleEmojis(clean(body.match(/^#\s+(.+)$/m)?.[1] || path.basename(file, '.md'))), path: `jfd/${file}`, subject: subjectFor(file.split('/')[3] || 'general'), grades: grade, type: 'student guide', summary: `${name} · Current grade ${grade} learning-center content.`, studentId: id, local: true });
    }
    const studentTasks = classroom.tasks.filter(t => t.studentId === id);
    report.students.push({ nickname: name, grade, personalRows: personal.length, masterRows: masterRows.length, overlapRows: overlaps, importedTasks: studentTasks.length, currentGradeDocuments: trackDocuments.length, dateRange: [personal[0]?.Date, personal.at(-1)?.Date] });
    if (addEnrichment) {
      const enrichment = publicCatalog.filter(a => a.grade === grade && (/\/lessons\/[^/]+\.md$/.test(a.path) && !a.path.includes('/units/') || /\/quizzes\/2026-10-04_quiz\.md$/.test(a.path)));
      for (const assignment of enrichment) {
        const task = { id: `learning-center-enrichment-${hash(`${id}|${assignment.id}`)}`, studentId: id, assignmentId: assignment.id, title: assignment.title, subject: assignment.subject, week: 'Optional enrichment', due: '', status: 'Pending', minutes: grade === 'K' ? 15 : 25, instructions: 'Optional OpenTutor extension. Work on the lesson before its companion quiz; choose a day with your educator.', source: { file: assignment.path, optional: true } };
        classroom.tasks.push(task);
        report.enrichment.push({ student: name, title: assignment.title, path: assignment.path });
      }
    }
  }
  classroom.activeStudentId = classroom.students[0].id;
  classroom.tasks.sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || a.studentId.localeCompare(b.studentId));
  report.masterRange = [master.map(r => isoDate(r.Date)).sort()[0], master.map(r => isoDate(r.Date)).sort().at(-1)];
  for (const file of [...files].filter(f => f.startsWith('resources/') && /\.(md|csv|json)$/.test(f))) {
    const body = file.endsWith('.md') ? await readFile(path.join(sourceRoot, file), 'utf8') : '';
    resources.push({ id: `jfd-resource-${hash(file)}`, title: clean(body.match(/^#\s+(.+)$/m)?.[1] || path.basename(file)), path: `jfd/${file}`, subject: 'General', grades: 'K-12', type: 'reference', summary: 'Original learning-center reference material.', local: true });
  }
  // Keep the entire shared assignment library discoverable, including projects
  // that have not yet appeared in a student's calendar.
  for (const file of [...files].filter(f => /^assignments\/[^/]+\/README\.md$/.test(f))) {
    const id = `jfd-${hash(file)}`;
    if (catalog.some(a => a.id === id)) continue;
    const body = await readFile(path.join(sourceRoot, file), 'utf8');
    catalog.push({ id, title: clean(body.match(/^#\s+(.+)$/m)?.[1] || file.split('/')[1]), path: `jfd/${file}`, grade: null, subject: 'General', kind: 'Assignment', summary: 'Original shared learning-center project. Choose a learner and week to assign it.', local: true });
  }
  await mkdir(outputRoot, { recursive: true });
  const contentRoot = path.join(outputRoot, 'content');
  await mkdir(contentRoot, { recursive: true });
  for (const folder of ['students','assignments','resources','assets','teachers']) {
    if (![...files].some(f => f.startsWith(`${folder}/`))) continue;
    await cp(path.join(sourceRoot, folder), path.join(contentRoot, folder), { recursive: true });
  }
  for (const filename of ['README.md','master-schedule.csv','master-schedule.json','weekly-rhythm.md']) {
    if (files.has(filename)) await cp(path.join(sourceRoot, filename), path.join(contentRoot, filename));
  }
  // The original site supported directory browsing; the React reader needs an
  // explicit Markdown index for each linked directory that lacks one.
  for (const file of [...files].filter(f => f.endsWith('.md') && f.startsWith('students/'))) {
    const body = await readFile(path.join(contentRoot, file), 'utf8');
    for (const match of body.matchAll(/\[[^\]]*\]\(([^)\n]+\/)\)/g)) {
      const target = localReference(match[1], file, files);
      if (!target || target.exists || target.path.startsWith('..')) continue;
      const directory = target.path.replace(/\/$/, '');
      const children = [...files].filter(f => path.posix.dirname(f) === directory && f.endsWith('.md'));
      if (!children.length) continue;
      const index = `${directory}/README.md`;
      await writeFile(path.join(contentRoot, index), `# ${subjectFor(path.posix.basename(directory))}\n\n${children.map(f => `- [${path.posix.basename(f, '.md')}](${encodeFilename(path.posix.basename(f))})`).join('\n')}\n`);
      files.add(index);
      report.generatedIndexes.push(index);
    }
  }
  // A missing SQL download can be reconstructed directly from the existing
  // countries CSV, keeping every source field as text (including leading zeros).
  if (!files.has('resources/un_countries.sql') && files.has('resources/un_countries.csv')) {
    const records = parseCsvRecords(await readFile(path.join(contentRoot, 'resources/un_countries.csv'), 'utf8')).filter(r => r.cells.some(c => c.trim()));
    const columns = records[0].cells;
    const identifier = value => `"${value.replaceAll('"', '""')}"`;
    const literal = value => `'${value.replaceAll("'", "''")}'`;
    const sql = `-- Generated from the imported countries CSV; fields preserve source text.\nCREATE TABLE un_countries (${columns.map(c => `${identifier(c)} TEXT`).join(', ')});\n${records.slice(1).map(r => `INSERT INTO un_countries VALUES (${r.cells.map(literal).join(', ')});`).join('\n')}\n`;
    await writeFile(path.join(contentRoot, 'resources/un_countries.sql'), sql);
    files.add('resources/un_countries.sql');
    report.generatedIndexes.push('resources/un_countries.sql');
  }
  // Repair only encoding/relative-path errors proven by a unique existing target.
  const repairs = [];
  for (const file of [...files].filter(f => /\.(md|html)$/.test(f) && ['students/','assignments/','resources/','teachers/'].some(root => f.startsWith(root)))) {
    const destination = path.join(contentRoot, file);
    let body = await readFile(destination, 'utf8');
    if (file.endsWith('.md')) body = body.replace(/(!?\[[^\]]*\]\()([^\n)]+)(\))/g, (whole, start, href, end) => {
      const target = localReference(href, file, files);
      if (!target || target.exists && !(href.includes('#') && !target.section)) return whole;
      const basename = path.posix.basename(target.path);
      let candidates = target.exists ? [target.path] : [...files].filter(f => path.posix.basename(f) === basename);
      // Match the parent folder as well; a nearby README for another topic is
      // never an acceptable replacement for the requested assignment.
      const suffix = target.path.split('/').slice(-2).join('/');
      const matchingSuffix = candidates.filter(f => f.endsWith(`/${suffix}`));
      if (matchingSuffix.length) candidates = matchingSuffix;
      else if (basename === 'README.md' && !target.exists) candidates = [];
      if (!candidates.length && basename === 'master-schedule.html' && files.has('master-schedule.csv')) candidates = ['master-schedule.csv'];
      const owner = file.match(/^students\/([^/]+)\//)?.[1];
      if (owner) { const owned = candidates.filter(f => f.startsWith(`students/${owner}/`)); if (owned.length) candidates = owned; }
      // Prefer the exact current-grade subject folder for accidentally undercounted ../ links.
      const current = file.match(/^(students\/[^/]+\/(?:grade-\d+|kindergarten)\/[^/]+)\//)?.[1];
      if (current) { const nearby = candidates.filter(f => f.startsWith(`${current}/`)); if (nearby.length) candidates = nearby; }
      if (candidates.length !== 1) return whole;
      const corrected = path.posix.relative(path.posix.dirname(file), candidates[0]).split('/').map(part => part === '..' ? part : encodeFilename(part)).join('/') + (target.section ? `#${target.section}` : '');
      repairs.push({ file, from: href, to: corrected });
      return `${start}${corrected}${end}`;
    });
    await writeFile(destination, body);
  }
  // Original fall quizzes embed parent keys in the same file. Preserve them in
  // educator-only documents so learner view can read the quiz independently.
  for (const file of [...files].filter(f => f.startsWith('students/') && f.includes('/quizzes/') && f.endsWith('.md'))) {
    const destination = path.join(contentRoot, file);
    const body = await readFile(destination, 'utf8');
    const heading = /^##[^\n]*Parent Answer Key[^\n]*$/im.exec(body);
    if (!heading) continue;
    const afterHeading = heading.index + heading[0].length;
    const nextSection = /^#{1,2}\s+.+$/m.exec(body.slice(afterHeading));
    const end = nextSection ? afterHeading + nextSection.index : body.length;
    const keyPath = path.posix.join(path.posix.dirname(file), 'answers', path.posix.basename(file));
    await mkdir(path.dirname(path.join(contentRoot, keyPath)), { recursive: true });
    await writeFile(path.join(contentRoot, keyPath), `# Educator answer key\n\n[Return to the assessment](../${encodeFilename(path.posix.basename(file))})\n\n${body.slice(heading.index, end)}`);
    await writeFile(destination, `${body.slice(0, heading.index)}[Educator answer key](answers/${encodeFilename(path.posix.basename(file))})\n\n${body.slice(end)}`);
    report.separatedAnswerKeys.push({ assessment: file, key: keyPath });
  }
  report.sourceLinkRepairs = repairs;
  // Schedule references are checked separately, including percent-encoded # placeholders.
  if (report.missingScheduleLinks.length) throw new Error(`Schedule links are missing: ${JSON.stringify(report.missingScheduleLinks)}`);
  const manifest = { version: 1, classroom: validateClassroom(classroom), catalog, resources, report };
  await writeFile(path.join(outputRoot, 'manifest.json'), JSON.stringify(manifest, null, 2));
  await writeFile(path.join(outputRoot, 'classroom-backup.json'), JSON.stringify(classroom, null, 2));
  await writeFile(path.join(outputRoot, 'import-report.json'), JSON.stringify(report, null, 2));
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
  const publicCatalog = JSON.parse(await readFile(path.join(repositoryRoot, 'frontend/src/data/catalog.generated.json'), 'utf8'));
  const result = await importLearningCenter({ sourceRoot: option('--source', path.join(repositoryRoot, '.local/jfd-source')), outputRoot: option('--output', path.join(repositoryRoot, '.local/learning-center')), sourceRevision: option('--revision', ''), addEnrichment: !args.includes('--no-enrichment'), publicCatalog });
  console.log(JSON.stringify({ students: result.report.students, masterRows: result.report.masterRows, tasks: result.classroom.tasks.length, enrichment: result.report.enrichment.length, assignments: result.catalog.length, resources: result.resources.length, repairedLinks: result.report.sourceLinkRepairs.length }, null, 2));
}
