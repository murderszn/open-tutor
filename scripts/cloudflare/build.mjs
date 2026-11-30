import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const output = path.join(root, '.cloudflare/public');
const site = path.join(root, 'site');
const frontend = path.join(root, 'frontend');
const result = spawnSync('npm', ['run', 'build', '--', '--base=/app/'], {
  cwd: frontend,
  stdio: 'inherit',
  env: { ...process.env, VITE_INCLUDE_LEARNING_CENTER: 'false' },
});
if (result.status !== 0) throw new Error('App build failed. Deployment output was not changed.');

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const file of ['index.html', 'faq.html', 'manifesto.css', 'manifesto.js', 'app-access-config.js', 'app-access.js']) {
  await cp(path.join(site, file), path.join(output, file));
}
await cp(path.join(site, 'assets'), path.join(output, 'assets'), {
  recursive: true,
  filter: source => !path.basename(source).startsWith('.') && !source.endsWith('.md'),
});
await cp(path.join(frontend, 'dist'), path.join(output, 'app'), { recursive: true });

// HashRouter keeps app navigation under /app/#/...; missing files must stay 404.
await writeFile(path.join(output, '404.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found — OpenTutor</title><h1>Page not found</h1><p><a href="/">Return to OpenTutor</a></p></html>\n');
await writeFile(path.join(output, '_redirects'), '/app /app/ 301\n/site / 301\n/site/* /:splat 301\n');
await writeFile(path.join(output, '_headers'), '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/\n  Cache-Control: no-cache, no-store, must-revalidate\n/index.html\n  Cache-Control: no-cache, no-store, must-revalidate\n/app/\n  Cache-Control: no-cache, no-store, must-revalidate\n/app/index.html\n  Cache-Control: no-cache, no-store, must-revalidate\n/app-access-config.js\n  Cache-Control: no-cache, no-store, must-revalidate\n/app-access.js\n  Cache-Control: no-cache, no-store, must-revalidate\n');
// Only API requests invoke Functions; static lessons and app assets stay static.
await writeFile(path.join(output, '_routes.json'), JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }) + '\n');

async function verifyDirectory(directory) {
  let count = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'students' || entry.name === 'jfd') {
      throw new Error(`Non-public content in deployment: ${path.relative(output, file)}`);
    }
    if (entry.isDirectory()) count += await verifyDirectory(file);
    else {
      if ((await stat(file)).size > 25 * 1024 * 1024) throw new Error(`Asset exceeds Pages limit: ${entry.name}`);
      count++;
    }
  }
  return count;
}
const count = await verifyDirectory(output);
const appHtml = await readFile(path.join(output, 'app/index.html'), 'utf8');
if (!appHtml.includes('src="/app/assets/')) throw new Error('App build has the wrong asset base URL.');
console.log(`Prepared ${count} public files: splash at / and app at /app/.`);
