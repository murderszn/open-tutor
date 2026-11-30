import GithubSlugger from 'github-slugger';

const CONTENT_ROOTS = new Set(['assignments', 'curriculum', 'resources', 'jfd']);
const SAFE_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:', 'mailto:']);

function normalizeFragment(fragment) {
  if (!fragment) return '';
  try { return decodeURIComponent(fragment.replace(/^#/, '')); }
  catch { return fragment.replace(/^#/, ''); }
}

export function headingSlug(text) {
  return new GithubSlugger().slug(String(text ?? ''));
}

export function createHeadingSlugger() {
  const slugger = new GithubSlugger();
  return text => slugger.slug(String(text ?? ''));
}

function softFragment(value) {
  return String(value ?? '').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, '');
}

export function fragmentMatchesHeading(fragment, id, text) {
  const decoded = normalizeFragment(fragment);
  if (decoded === id) return true;
  const key = softFragment(decoded);
  return Boolean(key) && (key === softFragment(id) || key === softFragment(text));
}

export function headingText(node) {
  if (!node) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(headingText).join('');
  if (node.type === 'image') return node.alt || '';
  if (node.type === 'break') return ' ';
  if (typeof node.value === 'string') return node.type === 'html' ? node.value.replace(/<[^>]*>/g, '') : node.value;
  return headingText(node.children || node.props?.children);
}

function canonicalRelativePath(relative, currentPath) {
  let decoded;
  try { decoded = decodeURIComponent(relative); }
  catch { return null; }
  if (decoded.includes('\\') || decoded.includes('\0') || decoded.startsWith('/')) return null;
  const segments = currentPath.split('/');
  segments.pop();
  for (const segment of decoded.split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..') {
      if (!segments.length) return null;
      segments.pop();
    } else {
      segments.push(segment);
    }
  }
  const file = segments.join('/');
  if (!CONTENT_ROOTS.has(segments[0]) || segments.length < 2 || segments.some(part => part === '.' || part === '..')) return null;
  return file;
}

export function normalizeContentPath(value) {
  if (typeof value !== 'string' || !value || value.startsWith('/') || value.includes('\\') || value.includes('\0')) return null;
  let decoded;
  try { decoded = decodeURIComponent(value); }
  catch { return null; }
  const segments = decoded.split('/');
  if (!CONTENT_ROOTS.has(segments[0]) || segments.length < 2 || segments.some(part => !part || part === '.' || part === '..')) return null;
  return decoded;
}

function isTeacherOnlyName(name) {
  const lower = name.toLowerCase();
  return /^(?:teacher(?:s|-guide|_guide)?|answer(?:-key|_key|s)?|rubric|resource-pack|solution-key)(?:\.[^.]+)?$/.test(lower);
}

export function isTeacherOnlyDocument(path) {
  if (typeof path !== 'string') return false;
  let decoded;
  try { decoded = decodeURIComponent(path); } catch { decoded = path; }
  return decoded.split('/').some(isTeacherOnlyName);
}

/** Resolve a Markdown reference to a public content path or a safe external URL. */
export function resolveDocumentReference(href, currentPath) {
  if (typeof href !== 'string' || !href.trim()) return null;
  const reference = href.trim();
  const current = normalizeContentPath(currentPath);
  if (!current) return null;

  if (reference.startsWith('#')) {
    return { kind: 'document', path: current, section: normalizeFragment(reference) };
  }

  // Source schedules sometimes use repository-root links. Keep them inside the
  // local snapshot instead of treating them as application routes.
  if (current.startsWith('jfd/') && reference.startsWith('/')) {
    return resolveDocumentReference(reference.slice(1), 'jfd/README.md');
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(reference) || reference.startsWith('//')) {
    let parsed;
    try { parsed = new URL(reference, 'https://document-link.invalid/'); }
    catch { return null; }
    if (!SAFE_EXTERNAL_PROTOCOLS.has(parsed.protocol)) return null;
    return { kind: 'external', href: reference, protocol: parsed.protocol };
  }

  if (reference.startsWith('/')) return null;
  let parsed;
  try { parsed = new URL(reference, `https://document-link.invalid/${current}`); }
  catch { return null; }
  if (parsed.origin !== 'https://document-link.invalid' || parsed.protocol !== 'https:') return null;

  const rawPath = reference.split(/[?#]/, 1)[0];
  const rawDecodedPath = (() => { try { return decodeURIComponent(rawPath); } catch { return null; } })();
  if (rawDecodedPath === null || rawDecodedPath.includes('\\') || rawDecodedPath.includes('\0')) return null;
  let file = canonicalRelativePath(rawPath, current);
  if (!file) return null;
  const isDirectory = rawDecodedPath.endsWith('/') || (!/\.[^/]+$/.test(rawDecodedPath) && rawDecodedPath !== '');
  if (isDirectory) file = `${file.replace(/\/$/, '')}/README.md`;
  const safePath = normalizeContentPath(file);
  if (!safePath) return null;
  const section = parsed.hash ? normalizeFragment(parsed.hash) : '';
  return { kind: safePath.toLowerCase().endsWith('.md') ? 'document' : 'asset', path: safePath, section, search: parsed.search };
}

export function documentRouteTarget(target, location, searchParams, currentDocumentPath) {
  const params = new URLSearchParams(searchParams);
  if (target.path === currentDocumentPath) {
    if (location.pathname === '/document') params.set('path', currentDocumentPath);
    if (target.section) params.set('section', target.section);
    else params.delete('section');
    return { pathname: location.pathname, search: `?${params.toString()}` };
  }
  const next = new URLSearchParams();
  next.set('path', target.path);
  if (target.section) next.set('section', target.section);
  return { pathname: '/document', search: `?${next.toString()}` };
}
