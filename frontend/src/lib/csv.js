// CSV parser/serializer for schedule rows.
// Header: Week,Study Area,Task,Status

export const SCHEDULE_HEADER = ['Week', 'Study Area', 'Task', 'Status'];
export const STATUSES = ['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked'];
export const MAX_SCHEDULE_CSV_BYTES = 10 * 1024 * 1024;
export const MAX_SCHEDULE_CSV_ROWS = 10000;

function rowError(row, message) {
  return new Error(`Row ${row}: ${message}`);
}

export function parseCsvRecords(text) {
  const records = [];
  let row = [];
  let cell = '';
  let quoted = false;
  let afterQuote = false;
  let rowNumber = 1;
  let physicalLine = 1;
  let rowStartLine = 1;

  function addRecord(cells) {
    if (records.length >= MAX_SCHEDULE_CSV_ROWS + 1) {
      throw new Error(`CSV has more than ${MAX_SCHEDULE_CSV_ROWS} schedule rows.`);
    }
    records.push({ cells, row: rowNumber++, line: rowStartLine });
  }

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          afterQuote = true;
        }
      } else if (char === '\r' || char === '\n') {
        if (char === '\r' && text[i + 1] === '\n') {
          cell += '\r\n';
          i++;
        } else {
          cell += char;
        }
        physicalLine++;
      } else {
        cell += char;
      }
      continue;
    }

    if (afterQuote) {
      if (char === ',') {
        row.push(cell);
        cell = '';
        afterQuote = false;
      } else if (char === '\r' || char === '\n') {
        row.push(cell);
        addRecord(row);
        row = [];
        cell = '';
        afterQuote = false;
        if (char === '\r' && text[i + 1] === '\n') i++;
        physicalLine++;
        rowStartLine = physicalLine;
      } else {
        throw rowError(rowNumber, 'unexpected character after a closing quote.');
      }
      continue;
    }

    if (char === '"') {
      if (cell.length !== 0) throw rowError(rowNumber, 'quote found inside an unquoted field.');
      quoted = true;
    } else if (char === ',') {
      row.push(cell);
      cell = '';
    } else if (char === '\r' || char === '\n') {
      row.push(cell);
      addRecord(row);
      row = [];
      cell = '';
      if (char === '\r' && text[i + 1] === '\n') i++;
      physicalLine++;
      rowStartLine = physicalLine;
    } else {
      cell += char;
    }
  }

  if (quoted) throw rowError(rowNumber, `unclosed quoted field (starts near line ${rowStartLine}).`);
  if (row.length || cell.length || afterQuote) {
    row.push(cell);
    addRecord(row);
  }
  return records;
}

function isBlankRecord(record) {
  return record.cells.length === 1 && record.cells[0].trim() === '';
}

function headerMatches(cells) {
  return cells.length === SCHEDULE_HEADER.length &&
    cells.every((cell, index) => cell.trim().toLowerCase() === SCHEDULE_HEADER[index].toLowerCase());
}

/**
 * Parse schedule CSV into [{week, area, task, status}].
 * Accepts the four-column header or intentional headerless legacy files, which
 * must contain exactly four valid columns per row. Quoted fields may contain
 * commas, escaped quotes, and line breaks. Imports preserve Submitted here;
 * the UI converts it to In Progress because this CSV contains no saved work.
 */
export function parseScheduleCsv(input) {
  if (typeof input !== 'string') throw new Error('Choose a valid CSV file.');
  const text = input.replace(/^\uFEFF/, '');
  if (new TextEncoder().encode(text).byteLength > MAX_SCHEDULE_CSV_BYTES) {
    throw new Error('CSV is too large. Choose a file smaller than 10 MB.');
  }
  if (!text.trim()) return [];

  const records = parseCsvRecords(text).filter(record => !isBlankRecord(record));
  if (records.length > MAX_SCHEDULE_CSV_ROWS + 1) {
    throw new Error(`CSV has more than ${MAX_SCHEDULE_CSV_ROWS} schedule rows.`);
  }
  if (!records.length) return [];

  const first = records[0];
  const headerTokens = first.cells.filter(cell => SCHEDULE_HEADER.some(header => cell.trim().toLowerCase() === header.toLowerCase())).length;
  const looksLikeHeader = first.cells[0]?.trim().toLowerCase() === 'week' || headerTokens >= 2;
  let dataRecords = records;
  if (looksLikeHeader) {
    if (!headerMatches(first.cells)) {
      throw rowError(first.row, `expected the header ${SCHEDULE_HEADER.join(', ')}.`);
    }
    dataRecords = records.slice(1);
  }
  if (dataRecords.length > MAX_SCHEDULE_CSV_ROWS) {
    throw new Error(`CSV has more than ${MAX_SCHEDULE_CSV_ROWS} schedule rows.`);
  }

  return dataRecords.map(record => {
    if (record.cells.length !== 4) {
      throw rowError(record.row, `expected exactly 4 columns (Week, Study Area, Task, Status); found ${record.cells.length}.`);
    }
    const [week, area, task, rawStatus] = record.cells;
    if (!week.trim()) throw rowError(record.row, 'Week is required.');
    if (!area.trim()) throw rowError(record.row, 'Study Area is required.');
    if (!task.trim()) throw rowError(record.row, 'Task is required.');
    const status = rawStatus.trim();
    if (!STATUSES.includes(status)) {
      throw rowError(record.row, `unknown status “${status || '(empty)'}”; use ${STATUSES.join(', ')}.`);
    }
    return { week, area, task, status };
  });
}

function escapeCell(value) {
  const cell = String(value ?? '');
  if (/[",\r\n]/.test(cell) || /^\s|\s$/.test(cell)) return `"${cell.replace(/"/g, '""')}"`;
  return cell;
}

/** Serialize rows [{week, area, task, status}] as RFC-style CSV with a header. */
export function serializeScheduleCsv(rows) {
  if (!Array.isArray(rows)) throw new Error('Schedule rows must be an array.');
  if (rows.length > MAX_SCHEDULE_CSV_ROWS) throw new Error(`Schedule export has more than ${MAX_SCHEDULE_CSV_ROWS} rows.`);
  const lines = [SCHEDULE_HEADER.map(escapeCell).join(',')];
  for (const [index, row] of rows.entries()) {
    if (!row || !STATUSES.includes(row.status)) throw rowError(index + 2, `unknown status “${row?.status ?? '(empty)'}”.`);
    if (!String(row.week ?? '').trim() || !String(row.area ?? '').trim() || !String(row.task ?? '').trim()) {
      throw rowError(index + 2, 'Week, Study Area, and Task are required.');
    }
    lines.push([escapeCell(row.week), escapeCell(row.area), escapeCell(row.task), escapeCell(row.status)].join(','));
  }
  const result = `${lines.join('\n')}\n`;
  if (new TextEncoder().encode(result).byteLength > MAX_SCHEDULE_CSV_BYTES) throw new Error('Schedule export is too large (10 MB maximum).');
  return result;
}

/** Group rows by week label for the timeline matrix. */
export function groupByWeek(rows) {
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.week)) map.set(r.week, []);
    map.get(r.week).push(r);
  }
  return [...map.entries()].map(([week, items]) => ({ week, items }));
}
