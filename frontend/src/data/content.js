import publicCatalog from './catalog.generated.json';
import publicResources from './resources.generated.json';
import learningCenter from 'virtual:learning-center';

export const localClassroom = learningCenter.classroom;
export const localImportReport = learningCenter.report;
export const catalog = [...publicCatalog, ...learningCenter.catalog];
export const resources = [...publicResources, ...learningCenter.resources];
