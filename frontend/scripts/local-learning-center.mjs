import { readFileSync, existsSync, realpathSync, statSync, createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { inferArtifactHint } from '../src/lib/taskInteraction.js';

const localRoot = fileURLToPath(new URL('../../.local/learning-center/', import.meta.url));
const virtualId = 'virtual:learning-center';
const resolvedId = `\0${virtualId}`;
const empty = { classroom: null, catalog: [], resources: [], report: null };
const types = { '.md':'text/plain; charset=utf-8', '.csv':'text/csv; charset=utf-8', '.json':'application/json', '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.pdf':'application/pdf' };

/** Private family data is available to loopback dev or explicit production builds. */
export function localLearningCenter({ root = localRoot } = {}) {
  let development = false;
  let allowBuildBundle = false;
  return {
    name: 'local-learning-center',
    configResolved(config) {
      development = config.command === 'serve' && !config.isPreview;
      allowBuildBundle = config.command === 'build' && process.env.VITE_INCLUDE_LEARNING_CENTER === 'true';
      if (development && existsSync(path.join(root, 'manifest.json')) && config.server.host && !['127.0.0.1','localhost','::1'].includes(config.server.host)) throw new Error('Private learning-center content requires a loopback host (127.0.0.1).');
    },
    resolveId(id) { if (id === virtualId) return resolvedId; },
    load(id) {
      if (id !== resolvedId) return;
      const file = path.join(root, 'manifest.json');
      if (development && existsSync(file)) this.addWatchFile?.(file);
      const manifest = (development || allowBuildBundle) && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : empty;
      if (manifest !== empty && Array.isArray(manifest.catalog)) {
        const contentRoot = existsSync(path.join(root, 'content')) ? realpathSync(path.join(root, 'content')) : null;
        if (contentRoot) for (const item of manifest.catalog) {
          if (item.kind !== 'Assignment' || !item.path?.startsWith('jfd/')) continue;
          try {
            const source = realpathSync(path.join(contentRoot, item.path.slice(4)));
            if (!source.startsWith(`${contentRoot}${path.sep}`) || !statSync(source).isFile()) continue;
            if (inferArtifactHint(readFileSync(source, 'utf8'))) item.artifactActivity = true;
          } catch { /* An unavailable local document leaves its hint unset. */ }
        }
      }
      return `export default ${JSON.stringify(manifest)};`;
    },
    configureServer(server) {
      const manifestPath = path.join(root, 'manifest.json');
      server.watcher.add(manifestPath);
      server.watcher.on('change', file => {
        if (path.resolve(file) !== manifestPath) return;
        const module = server.moduleGraph.getModuleById(resolvedId);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url, 'http://localhost').pathname;
        const match = pathname.match(/^\/(?:site\/)?content\/jfd\/(.*)$/);
        if (!match) return next();
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');
        try {
          if (!['GET','HEAD'].includes(req.method)) { res.statusCode = 405; return res.end(); }
          const relative = decodeURIComponent(match[1]);
          if (!relative || relative.includes('\\') || relative.includes('\0') || relative.split('/').some(part => !part || part === '.' || part === '..' || part.startsWith('.'))) throw new Error('Invalid content path');
          const contentRoot = realpathSync(path.join(root, 'content'));
          const file = realpathSync(path.join(contentRoot, relative));
          if (!file.startsWith(`${contentRoot}${path.sep}`) || !statSync(file).isFile()) throw new Error('Invalid content file');
          res.setHeader('Content-Type', types[path.extname(file).toLowerCase()] || 'application/octet-stream');
          if (req.method === 'HEAD') return res.end();
          createReadStream(file).on('error', () => res.destroy()).pipe(res);
        } catch { res.statusCode = 404; res.end('Local document not found.'); }
      });
    },
  };
}
