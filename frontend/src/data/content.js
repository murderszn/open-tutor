import publicCatalog from './catalog.generated.json';
import publicResources from './resources.generated.json';
import learningCenter from 'virtual:learning-center';

export const localClassroom = learningCenter.classroom;
export const localImportReport = learningCenter.report;
export const catalog = [...publicCatalog, ...learningCenter.catalog];
export const resources = [...publicResources, ...learningCenter.resources];

export function taskReading(task) {
  const entry = catalog.find(item => item.id === task?.assignmentId);
  if (entry || !task?.readingPath) return entry;
  return { path: task.readingPath, artifactActivity: task.readingActivity === true };
}
