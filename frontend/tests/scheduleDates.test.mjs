import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDayMeta,
  formatDisplayTitle,
  formatWeekLabel,
  groupTasksByDay,
  selectedScheduleWeek,
} from '../src/lib/scheduleDates.js';

test('formatWeekLabel formats ISO Week-of labels cleanly while preserving plain week strings', () => {
  assert.equal(formatWeekLabel('Week of 2026-11-30'), 'Week of Nov 30, 2026');
  assert.equal(formatWeekLabel('Week 1'), 'Week 1');
  assert.equal(formatWeekLabel('All'), 'All');
});

test('the schedule switches to the current dated week when a restored plan arrives', () => {
  const now = new Date(2026, 11, 1, 12);
  const legacy = [{ week: 'Week 1' }];
  const restored = [...legacy, { week: 'Week of 2026-11-30' }];
  const priorSelection = { week: 'Week 1', revision: undefined };
  assert.equal(selectedScheduleWeek(legacy, priorSelection, undefined, now), 'Week 1');
  assert.equal(selectedScheduleWeek(restored, priorSelection, 'restored', now), 'Week of 2026-11-30');
  assert.equal(selectedScheduleWeek(restored, { week: 'All', revision: 'restored' }, 'restored', now), 'All');
});

test('formatDayMeta formats valid ISO dates and falls back gracefully for missing dates', () => {
  const meta = formatDayMeta('2026-12-01', '2026-12-01');
  assert.equal(meta.key, '2026-12-01');
  assert.equal(meta.weekday, 'Tuesday');
  assert.equal(meta.shortWeekday, 'Tue');
  assert.equal(meta.pillLabel, 'Tue 1');
  assert.equal(meta.fullLabel, 'Tuesday, Dec 1');
  assert.equal(meta.isToday, true);

  const other = formatDayMeta('2026-11-30', '2026-12-01');
  assert.equal(other.isToday, false);
  assert.equal(other.fullLabel, 'Monday, Nov 30');

  const unscheduled = formatDayMeta('', '2026-12-01');
  assert.equal(unscheduled.key, 'unscheduled');
  assert.equal(unscheduled.pillLabel, 'Flexible');
});

test('groupTasksByDay sorts ISO day groups ascending and places unscheduled tasks last', () => {
  const tasks = [
    { id: '1', title: 'Flex task', due: '' },
    { id: '2', title: 'Tue task', due: '2026-12-01' },
    { id: '3', title: 'Mon task 1', due: '2026-11-30' },
    { id: '4', title: 'Mon task 2', due: '2026-11-30' },
  ];
  const groups = groupTasksByDay(tasks, '2026-12-01');
  assert.deepEqual(groups.map(g => g.key), ['2026-11-30', '2026-12-01', 'unscheduled']);
  assert.equal(groups[0].tasks.length, 2);
  assert.equal(groups[1].isToday, true);
  assert.equal(groups[2].tasks[0].id, '1');
});

test('formatDisplayTitle strips redundant leading subject prefixes safely', () => {
  assert.equal(
    formatDisplayTitle('Bible: This week’s scripture — Psalm 100', 'Bible'),
    'This week’s scripture — Psalm 100'
  );
  assert.equal(
    formatDisplayTitle('Math - Fractions on a number line', 'Math'),
    'Fractions on a number line'
  );
  assert.equal(
    formatDisplayTitle('Chess: Play one full game', 'Chess'),
    'Play one full game'
  );
  assert.equal(
    formatDisplayTitle('Math Study Block: Distance formula', 'Math'),
    'Math Study Block: Distance formula'
  );
});
