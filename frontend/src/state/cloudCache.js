import { STORAGE_KEY, validateClassroom } from './model.js';

export function openCloudDocument(document, scope, previous) {
  if (!document?.updatedAt || !scope) throw new Error('OpenTutor could not confirm the classroom save time.');
  const students = document.students || [];
  const selected = students.find(student => student.id === previous?.activeStudentId);
  const session = previous?.session;
  return validateClassroom({
    ...document,
    version: 1,
    activeStudentId: selected?.id || students[0]?.id || '',
    session: session?.role === 'student' && !selected ? null : session || null,
    cloudSave: { scope },
  });
}

// Keep the previous account's unsent work, including a pre-cloud classroom.
export function switchCloudClassroom(storage, document, scope, session) {
  const raw = storage.getItem(STORAGE_KEY);
  const previous = raw && JSON.parse(raw);
  const previousScope = previous?.cloudSave?.scope;
  const cacheKey = key => STORAGE_KEY + '.cache.' + key;
  if (raw && previous.settings?.school?.joinCode !== 'DEMO-2026' && previousScope !== scope) storage.setItem(cacheKey(previousScope || 'legacy'), raw);
  const cached = previousScope === scope ? previous : JSON.parse(storage.getItem(cacheKey(scope)) || 'null');
  const next = cached?.cloudSave?.pendingId ? validateClassroom(cached) : openCloudDocument(document, scope, cached);
  storage.setItem(STORAGE_KEY, JSON.stringify(validateClassroom({ ...next, session })));
  return next;
}
