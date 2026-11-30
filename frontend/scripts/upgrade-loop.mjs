import { readFile, writeFile, rename, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const appRoot = fileURLToPath(new URL('../', import.meta.url));
const queueFile = path.join(appRoot, 'upgrades/queue.json');
export function nextUpgrade(queue) {
  return queue.upgrades.find(item => item.status !== 'completed');
}
export function startUpgrade(queue, id) {
  const next = nextUpgrade(queue);
  if (!next || next.id !== id) throw new Error('Start the first unfinished upgrade; implementation is serial.');
  if (queue.upgrades.some(item => item.status === 'running' && item.id !== id)) throw new Error('Another worker is running.');
  next.status = 'running';
  next.startedAt ||= new Date().toISOString();
  delete next.verification;
  return next;
}
export function completeUpgrade(queue, id, fingerprint, evidence) {
  const next = nextUpgrade(queue);
  if (!next || next.id !== id || next.status !== 'running') throw new Error('Only the running upgrade can complete.');
  if (!next.verification || next.verification.fingerprint !== fingerprint) throw new Error('Verify the current source before completion.');
  if (!evidence?.trim()) throw new Error('Record acceptance evidence before completion.');
  next.status = 'completed';
  next.completedAt = new Date().toISOString();
  next.evidence.push(evidence.trim());
  return next;
}
async function fingerprint() {
  const hash = createHash('sha256');
  async function walk(folder) {
    for (const item of (await readdir(folder, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const file = path.join(folder, item.name);
      if (item.name === '.DS_Store' || item.name === '__pycache__' || file === path.join(appRoot, 'public/content')) continue;
      if (item.isDirectory()) await walk(file);
      else if (!item.name.endsWith('.generated.json')) hash.update(path.relative(appRoot, file)).update(await readFile(file));
    }
  }
  for (const folder of ['src', 'scripts', 'tests', 'public']) await walk(path.join(appRoot, folder));
  for (const item of (await readdir(appRoot, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    if (item.isFile() && /\.(js|mjs|json|html)$/.test(item.name)) hash.update(item.name).update(await readFile(path.join(appRoot, item.name)));
  }
  for (const folder of ['assignments', 'curriculum', 'resources', 'scripts']) await walk(path.join(path.dirname(appRoot), folder));
  hash.update(await readFile(path.join(path.dirname(appRoot), '.gitignore')));
  return hash.digest('hex');
}
async function save(queue) {
  const temp = `${queueFile}.tmp`;
  await writeFile(temp, JSON.stringify(queue, null, 2) + '\n');
  await rename(temp, queueFile);
}
function check(command, args, cwd = appRoot) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.error || result.status !== 0) throw new Error(`Verification failed: ${command} ${args.join(' ')}`);
}
async function main() {
  const [command = 'status', id, ...rest] = process.argv.slice(2);
  const queue = JSON.parse(await readFile(queueFile, 'utf8'));
  const evidence = rest.join(' ');
  if (command === 'status') {
    for (const item of queue.upgrades) console.log(`${item.id} ${item.status.padEnd(10)} ${item.owner}: ${item.title}`);
    console.log(`\n${queue.upgrades.filter(item => item.status === 'completed').length}/${queue.upgrades.length} completed; ${queue.deferred.length} external infrastructure items separate.`);
  } else if (command === 'next') {
    console.log(JSON.stringify(nextUpgrade(queue) || { status: 'audit-required', instruction: 'Run a fresh audit; add concrete regressions or record final audit evidence.' }, null, 2));
  } else if (command === 'start') {
    console.log(JSON.stringify(startUpgrade(queue, id), null, 2)); await save(queue);
  } else if (command === 'verify') {
    const item = nextUpgrade(queue);
    if (!item || item.id !== id || item.status !== 'running') throw new Error('Verify the running upgrade.');
    const before = await fingerprint();
    check('npm', ['test']);
    check('npm', ['run', 'build']);
    check('python3', ['scripts/test-validate-library.py'], path.dirname(appRoot));
    check('python3', ['scripts/validate-library.py'], path.dirname(appRoot));
    check('git', ['diff', '--check'], path.dirname(appRoot));
    const after = await fingerprint();
    if (before !== after) throw new Error('Source changed during verification; retry after the worker stops.');
    item.verification = { fingerprint: after, at: new Date().toISOString(), checks: ['npm test', 'npm run build', 'validator tests', 'library validation', 'git diff --check'] };
    await save(queue); console.log(`${id} verification passed. Record behavioral evidence with complete.`);
  } else if (command === 'complete') {
    console.log(JSON.stringify(completeUpgrade(queue, id, await fingerprint(), evidence), null, 2)); await save(queue);
  } else if (command === 'add') {
    if (queue.upgrades.some(item => item.id === id) || !id || !evidence) throw new Error('Use add UNIQUE_ID "Concrete finding and acceptance criteria".');
    queue.upgrades.push({ id, priority: 'medium', title: evidence, owner: 'unassigned', status: 'pending', acceptance: [evidence], evidence: [] });
    await save(queue);
  } else if (command === 'audit') {
    if (nextUpgrade(queue)) throw new Error('Finish the queue before closing an audit.');
    const summary = [id, ...rest].filter(Boolean).join(' ');
    if (!summary) throw new Error('Include fresh audit evidence.');
    queue.audits.push({ at: new Date().toISOString(), evidence: summary, fingerprint: await fingerprint() }); await save(queue);
    console.log('Audit recorded. Local queue is complete; external infrastructure remains separate.');
  } else throw new Error('Commands: status, next, start ID, verify ID, complete ID "evidence", add ID "finding", audit "evidence"');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
