/** Reconcile an editor with storage without replacing a locally failed save. */
export function reconcileEditorValue({ localValue, previousSavedValue, incomingSavedValue, hasFailedSave }) {
  if (incomingSavedValue === previousSavedValue) {
    return { localValue, previousSavedValue, changed: false, conflict: false };
  }
  const conflict = hasFailedSave && localValue !== incomingSavedValue;
  return {
    localValue: conflict ? localValue : incomingSavedValue,
    previousSavedValue: incomingSavedValue,
    changed: true,
    conflict,
  };
}

/** Run a state change only after explicit discard confirmation; keep pending work if it fails. */
export function runGuardedAction({ pending, confirm, run, message }) {
  if (pending.size && !confirm(message)) return false;
  const succeeded = run();
  if (succeeded) pending.clear();
  return succeeded;
}

function routerLocation(url) {
  if (!url.hash || url.hash === '#') return null;
  try { return new URL(url.hash.slice(1), 'https://hash-router.invalid'); }
  catch { return null; }
}

function queryWithoutSection(params) {
  const grouped = new Map();
  for (const [key, value] of params) {
    if (key === 'section') continue;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(value);
  }
  return JSON.stringify([...grouped].sort(([left], [right]) => left.localeCompare(right)));
}

/**
 * True only when a HashRouter URL changes its section within the same route,
 * keeping the outer document URL and every other route query value intact.
 */
export function isSameSectionNavigation(currentHref, nextHref) {
  let current;
  let next;
  try {
    current = new URL(currentHref);
    next = new URL(nextHref, current);
  } catch {
    return false;
  }
  if (current.origin !== next.origin || current.pathname !== next.pathname || current.search !== next.search) return false;

  const currentRoute = routerLocation(current);
  const nextRoute = routerLocation(next);
  return Boolean(currentRoute && nextRoute &&
    currentRoute.pathname === nextRoute.pathname &&
    queryWithoutSection(currentRoute.searchParams) === queryWithoutSection(nextRoute.searchParams));
}

/** Keep focus stable for section changes, but identify a new document as navigation. */
export function routeFocusKey(location) {
  const pathname = location?.pathname || '';
  if (pathname !== '/document') return pathname;
  const path = new URLSearchParams(location.search || '').get('path') || '';
  return `${pathname}?path=${path}`;
}
