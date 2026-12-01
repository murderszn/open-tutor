import { DEFAULT_CLASSROOM_SETTINGS, DEFAULT_PREFERENCES, PROFILE_AVATARS, validateClassroomSettings, validatePreferences, validateSettingsPatch } from './preferences.js';
import { classroomFiles, MAX_CLASSROOM_FILE_BYTES, MAX_FILE_BYTES, MAX_TASK_FILES } from '../lib/attachmentMetadata.js';

export const STORAGE_KEY = 'opentutor.classroom.v1';
export const newId = () => crypto.randomUUID();

const TASK_STATUSES = new Set(['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked']);
const GRADES = /^(K|[1-9]|1[0-2])$/;
const PIN = /^\d{4}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;
const RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype', 'educator']);
const ACKNOWLEDGED_TEXT = 'Acknowledged completed by learner.';

export function emptyClassroom() {
  return { version: 1, students: [], activeStudentId: '', tasks: [], submissions: {}, drafts: {}, bookmarks: [], notes: {}, assignmentOverrides: {}, educator: '', session: null };
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}

function validId(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value && !RESERVED_IDS.has(value);
}

function validDate(value) {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validTimestamp(value) {
  if (typeof value !== 'string' || !ISO_TIMESTAMP.test(value) || !Number.isFinite(Date.parse(value))) return false;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const hour = Number(value.slice(11, 13));
  const minute = Number(value.slice(14, 16));
  const second = Number(value.slice(17, 19));
  const calendar = new Date(0);
  calendar.setUTCFullYear(year, month - 1, day);
  return calendar.getUTCFullYear() === year && calendar.getUTCMonth() === month - 1 && calendar.getUTCDate() === day &&
    hour <= 23 && minute <= 59 && second <= 59;
}

function optionalString(record, key, { nonempty = false } = {}) {
  if (!Object.hasOwn(record, key)) return;
  if (typeof record[key] !== 'string' || (nonempty && !record[key].trim())) throw new Error(`A classroom ${key} value is invalid.`);
}

function validateReview(review) {
  if (review === null) return;
  if (!isRecord(review) || !Number.isFinite(review.score) || !Number.isFinite(review.max) || review.max <= 0 || review.score < 0 || review.score > review.max || typeof review.feedback !== 'string' || !review.feedback.trim()) {
    throw new Error('A submission review is invalid.');
  }
  if (Object.hasOwn(review, 'reviewedAt') && !validTimestamp(review.reviewedAt)) throw new Error('A review timestamp is invalid.');
}

function validateFiles(files) {
  if (!Array.isArray(files) || files.length > MAX_TASK_FILES) throw new Error('Attach no more than 8 files to one assignment turn.');
  const ids = new Set();
  for (const file of files) {
    if (!isRecord(file) || !validId(file.id) || ids.has(file.id) || typeof file.name !== 'string' || !file.name.trim() || file.name.length > 255 || typeof file.type !== 'string' || file.type.length > 200 || !Number.isInteger(file.size) || file.size < 0 || file.size > MAX_FILE_BYTES || !validTimestamp(file.addedAt) || typeof file.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(file.sha256)) throw new Error('An assignment attachment is invalid.');
    ids.add(file.id);
  }
}

function validateStringArray(list, label) {
  if (!Array.isArray(list) || list.some(item => typeof item !== 'string' || !item.trim())) {
    throw new Error(`Invalid ${label}.`);
  }
}

function validateReadingProfile(profile) {
  if (!isRecord(profile)) throw new Error('A reading profile is invalid.');
  if (!Number.isFinite(profile.level) || profile.level < 0 || profile.level > 12.9) {
    throw new Error('A reading level is out of range.');
  }
  if (typeof profile.bandLabel !== 'string' || !profile.bandLabel.trim()) {
    throw new Error('A reading band label is invalid.');
  }
  if (Object.hasOwn(profile, 'lexileBand') && typeof profile.lexileBand !== 'string') {
    throw new Error('A Lexile band is invalid.');
  }
  if (Object.hasOwn(profile, 'masteredSkills')) validateStringArray(profile.masteredSkills, 'mastered reading skills');
  if (Object.hasOwn(profile, 'focusSkills')) validateStringArray(profile.focusSkills, 'focus reading skills');
  if (Object.hasOwn(profile, 'sessions')) {
    if (!Array.isArray(profile.sessions)) throw new Error('Reading sessions must be an array.');
    for (const s of profile.sessions) {
      if (!isRecord(s) || !validId(s.id) || !validTimestamp(s.at) ||
          typeof s.passageId !== 'string' || !s.passageId.trim() ||
          typeof s.passageTitle !== 'string' || !s.passageTitle.trim() ||
          !Number.isFinite(s.band) || s.band < 0 || s.band > 12.9 ||
          !Number.isFinite(s.accuracy) || s.accuracy < 0 || s.accuracy > 100 ||
          !Number.isFinite(s.comprehension) || s.comprehension < 0 || s.comprehension > 100) {
        throw new Error('A reading session record is invalid.');
      }
      if (Object.hasOwn(s, 'wpm') && s.wpm !== null && (!Number.isFinite(s.wpm) || s.wpm < 0 || s.wpm > 400)) {
        throw new Error('Reading speed (WPM) is invalid.');
      }
      if (Object.hasOwn(s, 'readAloudUsed') && typeof s.readAloudUsed !== 'boolean') {
        throw new Error('Reading session readAloudUsed flag is invalid.');
      }
      if (Object.hasOwn(s, 'spokenResponse') && typeof s.spokenResponse !== 'string') {
        throw new Error('Reading spoken response is invalid.');
      }
      if (Object.hasOwn(s, 'struggledWords')) {
        if (!Array.isArray(s.struggledWords) || s.struggledWords.some(w => typeof w !== 'string')) {
          throw new Error('Struggled words must be strings.');
        }
      }
      if (Object.hasOwn(s, 'levelDelta') && !Number.isFinite(s.levelDelta)) {
        throw new Error('Reading level delta is invalid.');
      }
    }
  }
}

function hasSubmissionWork(submission) { return typeof submission.text === 'string' && (submission.text.trim() || submission.files?.length); }

function assignmentForWrite(state, id) {
  const task = state.tasks.find(item => item.id === id);
  if (!task || (state.session?.role === 'student' && task.studentId !== state.session.studentId)) {
    throw new Error('Choose an assignment in your own learning plan.');
  }
  return task;
}

function validateHistory(history) {
  if (!Array.isArray(history)) throw new Error('Submission history is invalid.');
  for (const entry of history) {
    if (!isRecord(entry) || Object.hasOwn(entry, 'history') || !hasSubmissionWork(entry) || !validTimestamp(entry.submittedAt)) {
      throw new Error('A prior submission is invalid.');
    }
    if (Object.hasOwn(entry, 'review')) validateReview(entry.review);
    if (Object.hasOwn(entry, 'files')) validateFiles(entry.files);
  }
}

/** Validate a version 1 classroom without stripping optional fields or extensions. */
export function validateClassroom(data) {
  if (!isRecord(data) || data.version !== 1 || !Array.isArray(data.students) || !Array.isArray(data.tasks) ||
      !Array.isArray(data.bookmarks) || !isRecord(data.submissions) || !isRecord(data.drafts) || !isRecord(data.notes)) {
    throw new Error('This is not an OpenTutor classroom backup.');
  }

  // Fill fields omitted by earlier v1 writers, while leaving present values untouched for validation.
  data = {
    ...data,
    students: data.students.map(student => isRecord(student) ? {
      ...student,
      avatar: Object.hasOwn(student, 'avatar') ? student.avatar : '🦊',
      pacing: Object.hasOwn(student, 'pacing') ? student.pacing : 'Flexible',
    } : student),
    tasks: data.tasks.map(task => isRecord(task) ? {
      ...task,
      subject: Object.hasOwn(task, 'subject') ? task.subject : 'General',
      week: Object.hasOwn(task, 'week') ? task.week : 'Week 1',
      minutes: Object.hasOwn(task, 'minutes') ? task.minutes : 25,
      due: Object.hasOwn(task, 'due') ? task.due : '',
    } : task),
    educator: Object.hasOwn(data, 'educator') ? data.educator : '',
    activeStudentId: Object.hasOwn(data, 'activeStudentId') ? data.activeStudentId :
      (data.session?.role === 'student' ? data.session.studentId : data.students.find(s => isRecord(s) && validId(s.id))?.id || ''),
    assignmentOverrides: isRecord(data.assignmentOverrides) ? data.assignmentOverrides : {},
    session: Object.hasOwn(data, 'session') ? data.session : null,
  };

  const studentIds = new Set();
  const nicknames = new Set();
  for (const student of data.students) {
    if (!isRecord(student) || !validId(student.id) || studentIds.has(student.id) ||
        typeof student.nickname !== 'string' || !student.nickname.trim() || student.nickname.trim() !== student.nickname ||
        typeof student.grade !== 'string' || !GRADES.test(student.grade) || typeof student.pin !== 'string' || !PIN.test(student.pin)) {
      throw new Error('A learner profile is invalid.');
    }
    const nickname = student.nickname.toLocaleLowerCase();
    if (nicknames.has(nickname)) throw new Error('Learner nicknames must be unique.');
    studentIds.add(student.id);
    nicknames.add(nickname);
    optionalString(student, 'avatar');
    optionalString(student, 'pacing');
  }

  if (Object.hasOwn(data, 'settings')) validateClassroomSettings(data.settings);
  if (Object.hasOwn(data, 'preferences')) {
    if (!isRecord(data.preferences)) throw new Error('Workspace preferences are invalid.');
    for (const [ownerId, preferences] of Object.entries(data.preferences)) {
      if (ownerId !== 'educator' && !studentIds.has(ownerId)) throw new Error('A preference owner is missing.');
      validatePreferences(preferences);
    }
  }

  const taskIds = new Set();
  for (const task of data.tasks) {
    if (!isRecord(task) || !validId(task.id) || taskIds.has(task.id) || !validId(task.studentId) || !studentIds.has(task.studentId) ||
        typeof task.title !== 'string' || !task.title.trim() || typeof task.status !== 'string' || !TASK_STATUSES.has(task.status)) {
      throw new Error('A task is invalid.');
    }
    taskIds.add(task.id);
    optionalString(task, 'subject');
    optionalString(task, 'week');
    optionalString(task, 'instructions');
    optionalString(task, 'assignmentId', { nonempty: true });
    if (Object.hasOwn(task, 'acknowledgementUndoneAt') && !validTimestamp(task.acknowledgementUndoneAt)) throw new Error('An acknowledgement timestamp is invalid.');
    if (Object.hasOwn(task, 'minutes') && (!Number.isFinite(task.minutes) || task.minutes <= 0 || task.minutes > 480)) throw new Error('A task duration is invalid.');
    if (Object.hasOwn(task, 'due') && task.due !== '' && !validDate(task.due)) throw new Error('A task due date is invalid.');
  }

  if (Object.hasOwn(data, 'attachments')) {
    if (!isRecord(data.attachments)) throw new Error('Assignment attachments are invalid.');
    for (const [taskId, files] of Object.entries(data.attachments)) {
      if (!taskIds.has(taskId)) throw new Error('An attachment assignment is missing.');
      validateFiles(files);
    }
  }

  if (Object.hasOwn(data, 'activeStudentId') && data.activeStudentId !== '' && (!validId(data.activeStudentId) || !studentIds.has(data.activeStudentId))) {
    throw new Error('The selected learner is missing.');
  }
  optionalString(data, 'activeStudentId');
  optionalString(data, 'educator');
  if (Object.hasOwn(data, 'session') && data.session !== null) {
    if (!isRecord(data.session) || !['educator', 'student'].includes(data.session.role)) throw new Error('The saved classroom session is invalid.');
    if (data.session.role === 'student' && (!validId(data.session.studentId) || !studentIds.has(data.session.studentId) || data.activeStudentId !== data.session.studentId)) throw new Error('The saved learner session is invalid.');
    if (data.session.role === 'educator' && Object.hasOwn(data.session, 'studentId') && (!validId(data.session.studentId) || !studentIds.has(data.session.studentId))) throw new Error('The saved educator session is invalid.');
  }

  for (const bookmark of data.bookmarks) if (typeof bookmark !== 'string' || !bookmark.trim()) throw new Error('A bookmark is invalid.');
  if (new Set(data.bookmarks).size !== data.bookmarks.length) throw new Error('Bookmarks must be unique.');

  for (const [id, text] of Object.entries(data.drafts)) {
    if (!taskIds.has(id) || typeof text !== 'string') throw new Error('A saved draft is invalid.');
  }
  for (const [id, submission] of Object.entries(data.submissions)) {
    if (!taskIds.has(id) || !isRecord(submission) || !hasSubmissionWork(submission) || !validTimestamp(submission.submittedAt)) {
      throw new Error('A submission is invalid.');
    }
    if (Object.hasOwn(submission, 'review')) validateReview(submission.review);
    if (Object.hasOwn(submission, 'history')) validateHistory(submission.history);
    if (Object.hasOwn(submission, 'files')) validateFiles(submission.files);
  }
  for (const [id, text] of Object.entries(data.notes)) {
    if ((!studentIds.has(id) && id !== 'educator') || typeof text !== 'string') throw new Error('A saved note is invalid.');
  }
  if (Object.hasOwn(data, 'readingProfiles')) {
    if (!isRecord(data.readingProfiles)) throw new Error('Reading profiles are invalid.');
    for (const [studentId, profile] of Object.entries(data.readingProfiles)) {
      if (!studentIds.has(studentId)) throw new Error('A reading profile references a missing learner.');
      validateReadingProfile(profile);
    }
  }
  const fileOwners = new Map();
  const registerFiles = (taskId, files) => {
    for (const file of files || []) {
      const previous = fileOwners.get(file.id);
      if (previous && (previous.taskId !== taskId || JSON.stringify(previous.file) !== JSON.stringify(file))) throw new Error('An attachment identifier belongs to different saved work.');
      fileOwners.set(file.id, { taskId, file });
    }
  };
  for (const [taskId, files] of Object.entries(data.attachments || {})) registerFiles(taskId, files);
  for (const [taskId, submission] of Object.entries(data.submissions)) {
    registerFiles(taskId, submission.files);
    for (const turn of submission.history || []) registerFiles(taskId, turn.files);
  }
  if (classroomFiles(data).reduce((total, file) => total + file.size, 0) > MAX_CLASSROOM_FILE_BYTES) throw new Error('This classroom has reached its 100 MB assignment-file limit. Download a backup before removing older work.');
  return data;
}

function applyAction(state, action) {
  if (!isRecord(action) || typeof action.type !== 'string') throw new Error('A classroom action is invalid.');
  switch (action.type) {
    case 'classroom-settings': {
      if (state.session?.role === 'student') throw new Error('Ask your educator to change classroom settings.');
      validateSettingsPatch(action.patch, DEFAULT_CLASSROOM_SETTINGS, validateClassroomSettings);
      return { ...state, settings: { ...state.settings, ...action.patch } };
    }
    case 'school-profile': {
      if (state.session?.role === 'student') throw new Error('Ask your educator to change school settings.');
      if (!isRecord(action.school)) throw new Error('School profile is invalid.');
      return { ...state, settings: { ...state.settings, school: action.school } };
    }
    case 'preferences': {
      const ownerId = action.ownerId;
      if (ownerId !== 'educator' && !state.students.some(student => student.id === ownerId)) throw new Error('Choose a valid preference owner.');
      if (state.session?.role === 'student' && state.session.studentId !== ownerId) throw new Error('You can change only your own preferences.');
      validateSettingsPatch(action.patch, DEFAULT_PREFERENCES, validatePreferences);
      return { ...state, preferences: { ...state.preferences, [ownerId]: { ...state.preferences?.[ownerId], ...action.patch } } };
    }
    case 'student-avatar': {
      if (state.session?.role !== 'student' || state.session.studentId !== action.id || !PROFILE_AVATARS.some(([avatar]) => avatar === action.avatar)) throw new Error('Choose an avatar for your own learner profile.');
      return { ...state, students: state.students.map(student => student.id === action.id ? { ...student, avatar: action.avatar } : student) };
    }

    case 'profile': {
      const profile = action.profile;
      if (!isRecord(profile) || typeof profile.nickname !== 'string' || !profile.nickname.trim() ||
          state.students.some(s => s.nickname.toLocaleLowerCase() === profile.nickname.trim().toLocaleLowerCase() && s.id !== profile.id)) {
        throw new Error('Choose a unique nickname.');
      }
      const updatingExisting = state.students.some(student => student.id === profile.id);
      const students = updatingExisting ? state.students.map(student => student.id === profile.id ? profile : student) : [...state.students, profile];
      return { ...state, students, activeStudentId: updatingExisting ? state.activeStudentId : profile.id };
    }
    case 'delete-student': {
      if (!validId(action.id) || !state.students.some(student => student.id === action.id)) throw new Error('Choose a valid learner to remove.');
      const removedTaskIds = new Set(state.tasks.filter(task => task.studentId === action.id).map(task => task.id));
      const remainingStudents = state.students.filter(student => student.id !== action.id);
      const tasks = state.tasks.filter(task => task.studentId !== action.id);
      const submissions = Object.fromEntries(Object.entries(state.submissions).filter(([taskId]) => !removedTaskIds.has(taskId)));
      const drafts = Object.fromEntries(Object.entries(state.drafts).filter(([taskId]) => !removedTaskIds.has(taskId)));
      const notes = { ...state.notes };
      delete notes[action.id];
      const preferences = { ...state.preferences };
      delete preferences[action.id];
      const readingProfiles = state.readingProfiles ? { ...state.readingProfiles } : null;
      if (readingProfiles) delete readingProfiles[action.id];
      const deletingStudentSession = state.session?.role === 'student' && state.session.studentId === action.id;
      const activeStudentId = state.activeStudentId === action.id ? remainingStudents[0]?.id || '' : state.activeStudentId;
      const session = deletingStudentSession ? null :
        state.session?.role === 'educator' && state.session.studentId === action.id ? (({ studentId, ...rest }) => rest)(state.session) : state.session;
      return {
        ...state,
        students: remainingStudents,
        tasks,
        submissions,
        drafts,
        notes,
        ...(state.preferences ? { preferences } : {}),
        ...(readingProfiles ? { readingProfiles } : {}),
        ...(state.attachments ? { attachments:Object.fromEntries(Object.entries(state.attachments).filter(([taskId]) => !removedTaskIds.has(taskId))) } : {}),
        activeStudentId,
        session,
      };
    }
    case 'select':
      if (!state.students.some(student => student.id === action.id)) throw new Error('Choose a learner in this classroom.');
      return { ...state, activeStudentId: action.id };
    case 'educator':
      if (typeof action.name !== 'string' || !action.name.trim()) throw new Error('Enter an educator nickname.');
      return { ...state, educator: action.name, session: { role: 'educator' } };
    case 'session':
      return { ...state, session: action.session, activeStudentId: action.session?.studentId || state.activeStudentId };
    case 'assign': {
      if (!isRecord(action.task)) throw new Error('A task is invalid.');
      const learner = state.students.find(s => s.id === action.task.studentId);
      if (!learner) throw new Error('Choose a learner first.');
      if (action.grade && action.grade !== learner.grade) throw new Error('Choose an assignment from this learner’s grade track.');
      if (state.session?.role === 'student') {
        if (learner.id !== state.session.studentId || action.grade !== learner.grade) throw new Error('Choose a lesson from your own grade for your own learning plan.');
        if (action.task.status !== 'Pending' || !action.task.assignmentId) throw new Error('Start a study-ahead lesson as a pending assignment.');
        if (state.tasks.some(t => t.studentId === learner.id && t.assignmentId === action.task.assignmentId && t.week === action.task.week)) throw new Error('This lesson is already in that week. Choose another week to practice again.');
      }
      return { ...state, tasks: [...state.tasks, action.task] };
    }
    case 'task': {
      if (!state.tasks.some(task => task.id === action.id) || !isRecord(action.patch)) throw new Error('Choose a valid task to update.');
      return { ...state, tasks: state.tasks.map(t => t.id === action.id ? { ...t, ...action.patch, id: t.id, studentId: t.studentId } : t) };
    }
    case 'delete-task': {
      if (!validId(action.id)) throw new Error('Choose a valid task to remove.');
      const submissions = { ...state.submissions }; const drafts = { ...state.drafts };
      delete submissions[action.id]; delete drafts[action.id];
      const attachments = { ...state.attachments }; delete attachments[action.id];
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.id), submissions, drafts, ...(state.attachments ? { attachments } : {}) };
    }
    case 'attach-file': {
      const task = state.tasks.find(t => t.id === action.id);
      if (!task || state.session?.role === 'student' && task.studentId !== state.session.studentId) throw new Error('Choose an assignment in your own learning plan.');
      const files = [...(state.attachments?.[action.id] || []), action.file];
      validateFiles(files);
      return { ...state, attachments:{ ...state.attachments, [action.id]:files } };
    }
    case 'detach-file': {
      const task = state.tasks.find(t => t.id === action.id);
      if (!task || state.session?.role === 'student' && task.studentId !== state.session.studentId) throw new Error('Choose an assignment in your own learning plan.');
      return { ...state, attachments:{ ...state.attachments, [action.id]:(state.attachments?.[action.id] || []).filter(file => file.id !== action.fileId) } };
    }
    case 'import-tasks':
      if (!Array.isArray(action.tasks)) throw new Error('Imported tasks are invalid.');
      return { ...state, tasks: [...state.tasks, ...action.tasks] };
    case 'reorder': {
      const tasks = [...state.tasks]; const from = tasks.findIndex(t => t.id === action.id); const to = tasks.findIndex(t => t.id === action.target);
      if (from < 0 || to < 0 || tasks[from].studentId !== tasks[to].studentId) return state;
      const [task] = tasks.splice(from, 1); tasks.splice(to, 0, task); return { ...state, tasks };
    }
    case 'draft': {
      assignmentForWrite(state, action.id);
      if (typeof action.text !== 'string') throw new Error('A saved draft is invalid.');
      return {
        ...state,
        tasks: state.tasks.map(task => task.id === action.id && task.status === 'Pending' ? { ...task, status: 'In Progress' } : task),
        drafts: { ...state.drafts, [action.id]: action.text },
      };
    }
    case 'submit': {
      const { acknowledgementUndoneAt, ...task } = assignmentForWrite(state, action.id);
      const files = state.attachments?.[action.id] || [];
      if (typeof action.text !== 'string' || !action.text.trim() && !files.length) throw new Error('Add an answer or attach a file before turning it in.');
      if (!validTimestamp(action.at)) throw new Error('A submission timestamp is invalid.');
      const draftText = action.draftText ?? action.text;
      if (typeof draftText !== 'string') throw new Error('A saved draft is invalid.');
      const previous = state.submissions[action.id];
      const history = previous ? [
        ...(previous.history || []),
        { text: previous.text, submittedAt: previous.submittedAt, review: previous.review ?? null, ...(previous.files ? { files:previous.files } : {}) },
      ] : undefined;
      const submission = {
        ...(previous || {}),
        text: action.text,
        submittedAt: action.at,
        review: null,
        ...(files.length || previous?.files ? { files:[...files] } : {}),
        ...(history ? { history } : {}),
      };
      delete submission.acknowledged;
      return { ...state, tasks: state.tasks.map(t => t.id === action.id ? { ...task, status: 'Submitted' } : t), submissions: { ...state.submissions, [action.id]: submission }, drafts: { ...state.drafts, [action.id]: draftText } };
    }
    case 'acknowledge': {
      const { acknowledgementUndoneAt, ...task } = assignmentForWrite(state, action.id);
      if (!validTimestamp(action.at)) throw new Error('An acknowledgement timestamp is invalid.');
      const note = typeof action.note === 'string' ? action.note.trim() : '';
      const previous = state.submissions[action.id];
      if (previous && !previous.acknowledged) throw new Error('This task already has work turned in for review.');
      const submission = {
        ...(previous || {}),
        text: note ? `${ACKNOWLEDGED_TEXT}\n\nNotes: ${note}` : ACKNOWLEDGED_TEXT,
        submittedAt: action.at,
        acknowledged: true,
        review: null,
      };
      return {
        ...state,
        tasks: state.tasks.map(t => t.id === action.id ? { ...task, status: 'Completed' } : t),
        submissions: { ...state.submissions, [action.id]: submission },
        drafts: { ...state.drafts, [action.id]: note },
      };
    }
    case 'unacknowledge': {
      const task = assignmentForWrite(state, action.id);
      const previous = state.submissions[action.id];
      if (!previous?.acknowledged) return state;
      const at = action.at ?? previous.submittedAt;
      if (!validTimestamp(at)) throw new Error('An acknowledgement timestamp is invalid.');
      const submissions = { ...state.submissions };
      const history = (previous.history || []).filter(entry => !entry.text.startsWith(ACKNOWLEDGED_TEXT));
      const restored = history.pop();
      if (restored) submissions[action.id] = { ...restored, ...(history.length ? { history } : {}) };
      else delete submissions[action.id];
      return {
        ...state,
        tasks: state.tasks.map(t => t.id !== action.id ? t : {
          ...task, status: restored ? restored.review ? 'Completed' : 'Submitted' : 'Pending', acknowledgementUndoneAt: at,
        }),
        submissions,
      };
    }
    case 'review': {
      if (!state.submissions[action.id]) throw new Error('This task has not been submitted.');
      if (state.submissions[action.id].acknowledged) throw new Error('This acknowledgement does not need a review.');
      const review = action.review;
      validateReview(review);
      if (review === null || !validTimestamp(review.reviewedAt)) throw new Error('Enter a valid review timestamp.');
      return { ...state, tasks: state.tasks.map(t => t.id === action.id ? { ...t, status: action.revise ? 'In Progress' : 'Completed' } : t), submissions: { ...state.submissions, [action.id]: { ...state.submissions[action.id], review } } };
    }
    case 'bookmark': {
      if (typeof action.path !== 'string' || !action.path.trim()) throw new Error('Choose a valid bookmark.');
      return { ...state, bookmarks: state.bookmarks.includes(action.path) ? state.bookmarks.filter(p => p !== action.path) : [...state.bookmarks, action.path] };
    }
    case 'note':
      if (typeof action.id !== 'string' || (!state.students.some(student => student.id === action.id) && action.id !== 'educator') || typeof action.text !== 'string') throw new Error('A saved note is invalid.');
      return { ...state, notes: { ...state.notes, [action.id]: action.text } };
    case 'assignment-override': {
      if (typeof action.path !== 'string' || !action.path.trim()) throw new Error('Assignment path is required.');
      if (typeof action.content !== 'string') throw new Error('Assignment content is required.');
      const overrides = { ...(state.assignmentOverrides || {}) };
      if (action.content.trim()) {
        overrides[action.path] = action.content;
      } else {
        delete overrides[action.path];
      }
      return { ...state, assignmentOverrides: overrides };
    }
    case 'record-primer-session': {
      const learner = state.students.find(s => s.id === action.studentId);
      if (!learner) throw new Error('Choose a valid learner to record a reading session.');
      if (!isRecord(action.session)) throw new Error('A reading session is required.');
      const existing = state.readingProfiles?.[learner.id] || {
        level: learner.grade === 'K' ? 0.5 : Number(learner.grade) || 1.0,
        bandLabel: 'Developing Reader',
        lexileBand: '150L–350L',
        masteredSkills: [],
        focusSkills: [],
        sessions: [],
      };
      const nextLevel = Number.isFinite(action.nextLevel) ? Number(action.nextLevel) : existing.level;
      const masteredSet = new Set(existing.masteredSkills || []);
      for (const skill of action.masteredSkills || []) {
        if (typeof skill === 'string' && skill.trim()) masteredSet.add(skill.trim());
      }
      const focusSkills = Array.isArray(action.focusSkills)
        ? action.focusSkills.filter(s => typeof s === 'string' && s.trim() && !masteredSet.has(s.trim()))
        : existing.focusSkills || [];
      const updatedProfile = {
        level: nextLevel,
        bandLabel: action.bandLabel || existing.bandLabel,
        lexileBand: action.lexileBand || existing.lexileBand,
        masteredSkills: [...masteredSet],
        focusSkills,
        sessions: [...(existing.sessions || []), action.session],
      };
      validateReadingProfile(updatedProfile);
      return {
        ...state,
        readingProfiles: {
          ...(state.readingProfiles || {}),
          [learner.id]: updatedProfile,
        },
      };
    }
    default: throw new Error('Unknown classroom action.');
  }
}

export function reduceClassroom(state, action) {
  const normalizedState = validateClassroom(state);
  return validateClassroom(applyAction(normalizedState, action));
}
