import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyClassroom, reduceClassroom, validateClassroom } from '../src/state/model.js';
import { DEFAULT_CLASSROOM_SETTINGS, DEFAULT_PREFERENCES, getClassroomSettings, getPreferences, preferenceOwner } from '../src/state/preferences.js';
const classroom = () => ({ ...emptyClassroom(), educator: 'Guide', session: { role: 'educator' }, students: [{ id: 'one', nickname: 'One', grade: '4', pin: '0123', avatar: '🦊', pacing: 'Flexible' }, { id: 'two', nickname: 'Two', grade: '8', pin: '4567', avatar: '🦉', pacing: 'Standard' }], activeStudentId: 'one', tasks: [{ id: 'task', studentId: 'one', title: 'Fractions', status: 'Pending', minutes: 25 }] });

test('old v1 backups retain their fields and use settings defaults without mutation', () => {
  const old = classroom();
  const normalized = validateClassroom(JSON.parse(JSON.stringify(old)));
  assert.equal(Object.hasOwn(normalized, 'settings'), false);
  assert.equal(Object.hasOwn(normalized, 'preferences'), false);
  assert.deepEqual(getClassroomSettings(normalized), DEFAULT_CLASSROOM_SETTINGS);
  assert.deepEqual(getPreferences(normalized, 'one'), DEFAULT_PREFERENCES);
  assert.equal(preferenceOwner(normalized), 'educator');
});
test('classroom defaults round trip in backups and preserve existing profiles and tasks', () => {
  const old = classroom();
  const next = reduceClassroom(old, { type: 'classroom-settings', patch: { name: 'Learning studio', defaultGrade: 'K', defaultPacing: 'Standard', defaultTaskMinutes: 10 } });
  const restored = validateClassroom(JSON.parse(JSON.stringify(next)));
  assert.equal(getClassroomSettings(restored).defaultTaskMinutes, 10);
  assert.equal(restored.settings.name, 'Learning studio');
  assert.deepEqual(restored.students, old.students); assert.deepEqual(restored.tasks, validateClassroom(old).tasks);
  for (const patch of [{ defaultGrade: '13' }, { defaultTaskMinutes: 0 }, { defaultTaskMinutes: 481 }, { defaultTaskMinutes: 2.5 }, { name: 'x'.repeat(61) }, { defaultPacing: 'instant' }, { unknown: true }]) assert.throws(() => reduceClassroom(old, { type: 'classroom-settings', patch }));
});
test('preferences are isolated by owner and students can change only their own', () => {
  let state = reduceClassroom(classroom(), { type: 'preferences', ownerId: 'educator', patch: { readingSize: 'large', focusMinutes: 25 } });
  state = reduceClassroom(state, { type: 'session', session: { role: 'student', studentId: 'one' } });
  state = reduceClassroom(state, { type: 'preferences', ownerId: 'one', patch: { readingSize: 'extra-large', readingSpacing: 'relaxed', reduceMotion: true, focusMinutes: 5 } });
  assert.equal(preferenceOwner(state), 'one');
  assert.equal(getPreferences(state, 'one').focusMinutes, 5);
  assert.equal(getPreferences(state, 'educator').focusMinutes, 25);
  assert.deepEqual(getPreferences(state, 'two'), DEFAULT_PREFERENCES);
  assert.throws(() => reduceClassroom(state, { type: 'preferences', ownerId: 'two', patch: { reduceMotion: true } }));
  assert.throws(() => reduceClassroom(state, { type: 'preferences', ownerId: 'educator', patch: { reduceMotion: true } }));
  assert.throws(() => reduceClassroom(state, { type: 'classroom-settings', patch: { defaultGrade: '8' } }));
  assert.deepEqual(validateClassroom(JSON.parse(JSON.stringify(state))).preferences, state.preferences);
});
test('invalid preferences and orphan owners are rejected in actions and restored files', () => {
  for (const patch of [{ readingSize: 'tiny' }, { readingSpacing: 'zero' }, { reduceMotion: 'true' }, { focusMinutes: 0 }, { focusMinutes: 60 }, { focusMinutes: 7 }, { unexpected: 1 }]) assert.throws(() => reduceClassroom(classroom(), { type: 'preferences', ownerId: 'one', patch }));
  for (const preferences of [[], null, { missing: {} }, { one: null }, { educator: { readingSize: 'tiny' } }]) assert.throws(() => validateClassroom({ ...classroom(), preferences }));
  for (const settings of [null, [], { defaultGrade: '13' }, { defaultTaskMinutes: NaN }]) assert.throws(() => validateClassroom({ ...classroom(), settings }));
});
test('student avatar action preserves identity, access, grade, pace, and assigned work', () => {
  const state = reduceClassroom(classroom(), { type: 'session', session: { role: 'student', studentId: 'one' } });
  const next = reduceClassroom(state, { type: 'student-avatar', id: 'one', avatar: 'avatar-22' });
  assert.deepEqual(next.students[0], { ...state.students[0], avatar: 'avatar-22' });
  assert.deepEqual(next.tasks, state.tasks);
  for (const action of [{ id: 'two', avatar: 'avatar-22' }, { id: 'one', avatar: 'custom' }]) assert.throws(() => reduceClassroom(state, { type: 'student-avatar', ...action }));
});
test('removing a learner clears only their personal preferences', () => {
  const state = { ...classroom(), preferences: { one: { readingSize: 'large' }, two: { focusMinutes: 10 }, educator: { reduceMotion: true } } };
  const next = reduceClassroom(state, { type: 'delete-student', id: 'one' });
  assert.deepEqual(next.preferences, { two: { focusMinutes: 10 }, educator: { reduceMotion: true } });
});
test('settings extensions survive known-field edits without entering UI patches', () => {
  const state = { ...classroom(), settings: { extension: 'kept' }, preferences: { educator: { extension: 'kept' } } };
  const next = reduceClassroom(state, { type: 'classroom-settings', patch: { ...getClassroomSettings(state), name: 'Studio' } });
  const updated = reduceClassroom(next, { type: 'preferences', ownerId: 'educator', patch: { ...getPreferences(next), focusMinutes: 10 } });
  assert.equal(updated.settings.extension, 'kept'); assert.equal(updated.preferences.educator.extension, 'kept');
});

test('high-school classroom defaults and profiles survive backup round trips', () => {
  for (const grade of ['9', '10', '11', '12']) {
    const old = classroom();
    let next = reduceClassroom(old, { type: 'classroom-settings', patch: { defaultGrade: grade } });
    next = reduceClassroom(next, { type: 'profile', profile: { ...next.students[0], grade } });
    const restored = validateClassroom(JSON.parse(JSON.stringify(next)));
    assert.equal(restored.settings.defaultGrade, grade);
    assert.equal(restored.students[0].grade, grade);
    assert.deepEqual(restored.tasks, validateClassroom(old).tasks);
  }
});
