import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_SCHEDULE_CSV_BYTES,
  MAX_SCHEDULE_CSV_ROWS,
  parseScheduleCsv,
  serializeScheduleCsv,
} from '../src/lib/csv.js';

test('schedule CSV round-trips commas, newlines, escaped quotes, whitespace, and supported statuses', () => {
  const rows = [
    { week: 'Week 1', area: 'Math, Science', task: 'Read "Counting"\nthen sort objects', status: 'In Progress' },
    { week: ' Week 2 ', area: 'Language Arts', task: 'Sentence practice\r\nwith a partner', status: 'Submitted' },
    { week: 'Week 3', area: 'Science', task: 'Finished', status: 'Completed' },
    { week: 'Week 4', area: 'General', task: 'Needs help', status: 'Blocked' },
    { week: 'Week 5', area: 'Math', task: 'Not started', status: 'Pending' },
  ];

  assert.deepEqual(parseScheduleCsv(serializeScheduleCsv(rows)), rows);
});

test('accepts UTF-8 BOM, CRLF records, and a case-insensitive header', () => {
  const csv = '\uFEFFweek,study area,task,status\r\nWeek 1,Math,Count objects,Pending\r\n';
  assert.deepEqual(parseScheduleCsv(csv), [
    { week: 'Week 1', area: 'Math', task: 'Count objects', status: 'Pending' },
  ]);
});

test('supports headerless legacy rows only when they have four valid columns', () => {
  assert.deepEqual(parseScheduleCsv('Week 1,Math,Count objects,Blocked'), [
    { week: 'Week 1', area: 'Math', task: 'Count objects', status: 'Blocked' },
  ]);
  assert.throws(() => parseScheduleCsv('Week 1,Math,Count objects'), /Row 1: expected exactly 4 columns/);
});

test('rejects malformed headers, row widths, missing values, and unknown statuses with row numbers', () => {
  assert.throws(() => parseScheduleCsv('Week,Topic,Task,Status\n'), /Row 1: expected the header/);
  assert.throws(() => parseScheduleCsv('Week,Study Area,Task,Status\nWeek 1,Math,Count,Pending,extra'), /Row 2: expected exactly 4 columns/);
  assert.throws(() => parseScheduleCsv('Week,Study Area,Task,Status\nWeek 1,,Count,Pending'), /Row 2: Study Area is required/);
  assert.throws(() => parseScheduleCsv('Week,Study Area,Task,Status\nWeek 1,Math,Count,Paused'), /Row 2: unknown status “Paused”/);
});

test('rejects malformed quote placement and unclosed quoted fields', () => {
  assert.throws(() => parseScheduleCsv('Week,Study Area,Task,Status\nWeek 1,Math,Count "to five",Pending'), /Row 2: quote found inside an unquoted field/);
  assert.throws(() => parseScheduleCsv('Week,Study Area,Task,Status\nWeek 1,Math,"Count to five,Pending'), /Row 2: unclosed quoted field/);
  assert.throws(() => parseScheduleCsv('Week,Study Area,Task,Status\nWeek 1,Math,"Count"x,Pending'), /Row 2: unexpected character after a closing quote/);
});

test('enforces import and export size and row bounds', () => {
  assert.throws(() => parseScheduleCsv('x'.repeat(MAX_SCHEDULE_CSV_BYTES + 1)), /CSV is too large/);
  assert.throws(() => parseScheduleCsv(`Week,Study Area,Task,Status\n${'Week 1,Math,Count,Pending\n'.repeat(MAX_SCHEDULE_CSV_ROWS + 1)}`), /more than 10000 schedule rows/);
  assert.throws(() => parseScheduleCsv('Week 1,Math,Count,Pending\n'.repeat(MAX_SCHEDULE_CSV_ROWS + 1)), /more than 10000 schedule rows/);
  assert.throws(() => serializeScheduleCsv(Array.from({ length: MAX_SCHEDULE_CSV_ROWS + 1 }, () => ({ week: 'Week 1', area: 'Math', task: 'Count', status: 'Pending' }))), /more than 10000 rows/);
});

test('export rejects unsupported statuses instead of silently changing them', () => {
  assert.throws(() => serializeScheduleCsv([{ week: 'Week 1', area: 'Math', task: 'Count', status: 'Paused' }]), /Row 2: unknown status/);
});
