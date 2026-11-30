export { PROFILE_AVATARS } from '../data/avatars.js';
export const K12_GRADES = ['K', ...Array.from({ length: 12 }, (_, index) => String(index + 1))];
export const PACING_OPTIONS = ['Flexible', 'Standard', 'Accelerated'];
export const FOCUS_LENGTHS = [5, 10, 15, 20, 25, 30];
export const DEFAULT_CLASSROOM_SETTINGS = Object.freeze({ name: '', defaultGrade: '4', defaultPacing: 'Flexible', defaultTaskMinutes: 25 });
export const DEFAULT_PREFERENCES = Object.freeze({ readingSize: 'standard', readingSpacing: 'standard', reduceMotion: false, focusMinutes: 15 });

const knownSettings = (defaults, saved) => Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => [key, saved?.[key] ?? fallback]));
export const getClassroomSettings = data => knownSettings(DEFAULT_CLASSROOM_SETTINGS, data.settings);
export const getPreferences = (data, ownerId = 'educator') => knownSettings(DEFAULT_PREFERENCES, data.preferences?.[ownerId]);
export const preferenceOwner = data => data.session?.role === 'student' ? data.session.studentId : 'educator';

function record(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}
export function validateClassroomSettings(value) {
  if (!record(value)) throw new Error('Classroom settings are invalid.');
  if (Object.hasOwn(value, 'name') && (typeof value.name !== 'string' || value.name.length > 60 || value.name.trim() !== value.name)) throw new Error('Use a classroom name of up to 60 characters.');
  if (Object.hasOwn(value, 'defaultGrade') && !K12_GRADES.includes(value.defaultGrade)) throw new Error('Choose a K–12 default grade.');
  if (Object.hasOwn(value, 'defaultPacing') && !PACING_OPTIONS.includes(value.defaultPacing)) throw new Error('Choose a valid learning pace.');
  if (Object.hasOwn(value, 'defaultTaskMinutes') && (!Number.isInteger(value.defaultTaskMinutes) || value.defaultTaskMinutes < 1 || value.defaultTaskMinutes > 480)) throw new Error('Choose a lesson length from 1 to 480 minutes.');
}
export function validatePreferences(value) {
  if (!record(value)) throw new Error('Reading preferences are invalid.');
  if (Object.hasOwn(value, 'readingSize') && !['standard', 'large', 'extra-large'].includes(value.readingSize)) throw new Error('Choose a valid reading size.');
  if (Object.hasOwn(value, 'readingSpacing') && !['standard', 'relaxed'].includes(value.readingSpacing)) throw new Error('Choose a valid reading spacing.');
  if (Object.hasOwn(value, 'reduceMotion') && typeof value.reduceMotion !== 'boolean') throw new Error('The motion preference must be on or off.');
  if (Object.hasOwn(value, 'focusMinutes') && !FOCUS_LENGTHS.includes(value.focusMinutes)) throw new Error('Choose a focus session from 5 to 30 minutes.');
}
export function validateSettingsPatch(value, defaults, validate) {
  validate(value);
  if (Object.keys(value).some(key => !Object.hasOwn(defaults, key))) throw new Error('This settings field is not supported.');
}
