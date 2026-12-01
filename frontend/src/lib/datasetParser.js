/**
 * RFC-4180 CSV and JSON dataset parser + numeric helper for Library explorers.
 */

export function parseCsvObjects(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) {
    return { headers: [], rows: [] };
  }
  const text = csvText.replace(/^\uFEFF/, '');
  const records = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i += 1;
      row.push(field.trim());
      field = '';
      if (row.some(cell => cell !== '')) records.push(row);
      row = [];
    } else if (ch === '\n') {
      row.push(field.trim());
      field = '';
      if (row.some(cell => cell !== '')) records.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  row.push(field.trim());
  if (row.some(cell => cell !== '')) records.push(row);

  if (!records.length) return { headers: [], rows: [] };
  const headers = records[0];
  const rows = records.slice(1).map((cells) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = cells[idx] ?? '';
    });
    return obj;
  });
  return { headers, rows };
}

export function parseJsonRecords(jsonText) {
  if (typeof jsonText !== 'string' || !jsonText.trim()) {
    return { headers: [], rows: [] };
  }
  try {
    const parsed = JSON.parse(jsonText.replace(/^\uFEFF/, ''));
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.countries)
        ? parsed.countries
        : Array.isArray(parsed?.items)
          ? parsed.items
          : Array.isArray(parsed?.records)
            ? parsed.records
            : Array.isArray(parsed?.data)
              ? parsed.data
              : [];
    const headerSet = new Set();
    for (const item of list) {
      if (item && typeof item === 'object' && !Array.isArray(item)) {
        for (const k of Object.keys(item)) headerSet.add(k);
      }
    }
    return { headers: [...headerSet], rows: list };
  } catch {
    return { headers: [], rows: [] };
  }
}

export function toNum(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return Number.isFinite(val) ? val : null;
  const cleaned = String(val).replaceAll(',', '').trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
