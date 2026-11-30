import { validateClassroom } from './model.js';

/** Append imported plans without changing existing profiles, drafts, or feedback. */
export function mergeLearningCenter(current, imported) {
  current = validateClassroom(current);
  imported = validateClassroom(imported);
  if (current.session?.role === 'student') throw new Error('Open educator view to import the learning center.');
  const students = [...current.students];
  const remap = new Map();
  for (const learner of imported.students) {
    const existing = students.find(s => s.id === learner.id || s.nickname.toLowerCase() === learner.nickname.toLowerCase());
    if (existing) {
      if (existing.grade !== learner.grade) throw new Error(`${learner.nickname} is in grade ${existing.grade} here, but the source has grade ${learner.grade}. Review the profile before importing.`);
      remap.set(learner.id, existing.id);
    } else {
      students.push(learner);
      remap.set(learner.id, learner.id);
    }
  }
  const taskIds = new Set(current.tasks.map(t => t.id));
  const additions = imported.tasks.filter(t => !taskIds.has(t.id)).map(t => ({ ...t, studentId: remap.get(t.studentId) }));
  const settings = current.settings || imported.settings;
  return validateClassroom({ ...current, students, tasks: [...current.tasks, ...additions], activeStudentId: current.activeStudentId || students[0]?.id || '', ...(settings ? { settings } : {}) });
}
