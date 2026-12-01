import { useMemo, useState } from 'react';
import { parseCsvObjects, parseJsonRecords, toNum } from '../../lib/datasetParser.js';

const RAW_PREVIEW_LIMIT = 25000;
const RAW_LARGE_THRESHOLD = 50000;

function isUrlValue(val) {
  if (typeof val !== 'string') return false;
  return /^https?:\/\/\S+$/i.test(val.trim());
}

function formatUrlLabel(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('google.') && parsed.pathname.includes('/maps')) {
      return 'Maps ↗';
    }
    return `${parsed.hostname.replace(/^www\./, '')} ↗`;
  } catch {
    return 'Open link ↗';
  }
}

function formatCellText(val) {
  if (val === null || val === undefined || val === '') return '—';
  if (Array.isArray(val)) return val.join(', ');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

/**
 * Reusable sortable, searchable data table with Raw Source toggle.
 * Accepts pre-parsed `{ headers, rows }` or raw CSV/JSON via `rawBody`.
 */
export default function GenericDataTable({
  headers: propHeaders,
  rows: propRows,
  rawBody = '',
  title = 'Dataset',
  defaultMode = 'table',
  embedded = false,
  externalEmbed = false,
  selectedKey = '',
  onSelectRow = null,
}) {
  const isEmbedded = Boolean(embedded || externalEmbed);
  const [mode, setMode] = useState(defaultMode === 'raw' ? 'raw' : 'table');
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');

  const parsed = useMemo(() => {
    if (Array.isArray(propHeaders) && Array.isArray(propRows)) {
      return { headers: propHeaders, rows: propRows };
    }
    const trimmed = typeof rawBody === 'string' ? rawBody.trim() : '';
    if (!trimmed) return { headers: [], rows: [] };
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      return parseJsonRecords(rawBody);
    }
    return parseCsvObjects(rawBody);
  }, [propHeaders, propRows, rawBody]);

  const { headers, rows } = parsed;

  const numericColumns = useMemo(() => {
    const map = new Map();
    for (const col of headers) {
      let seen = 0;
      let numericCount = 0;
      for (let i = 0; i < rows.length && seen < 50; i++) {
        const v = rows[i]?.[col];
        if (v === null || v === undefined || String(v).trim() === '') continue;
        seen++;
        if (toNum(v) !== null) numericCount++;
      }
      map.set(col, seen > 0 && numericCount / seen >= 0.8);
    }
    return map;
  }, [headers, rows]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(row =>
      headers.some(h => formatCellText(row?.[h]).toLowerCase().includes(q)),
    );
  }, [rows, headers, query]);

  const sortedRows = useMemo(() => {
    if (!sortCol) return filteredRows;
    const isNumeric = numericColumns.get(sortCol);
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...filteredRows].sort((a, b) => {
      const av = a?.[sortCol];
      const bv = b?.[sortCol];
      const aEmpty = av === null || av === undefined || String(av).trim() === '';
      const bEmpty = bv === null || bv === undefined || String(bv).trim() === '';
      if (aEmpty && bEmpty) return 0;
      if (aEmpty) return 1;
      if (bEmpty) return -1;

      if (isNumeric) {
        const an = toNum(av);
        const bn = toNum(bv);
        if (an !== null && bn !== null) {
          if (an === bn) return 0;
          return an < bn ? -1 * dir : 1 * dir;
        }
      }
      return (
        formatCellText(av).localeCompare(formatCellText(bv), undefined, {
          numeric: true,
          sensitivity: 'base',
        }) * dir
      );
    });
  }, [filteredRows, sortCol, sortDir, numericColumns]);

  const handleSort = col => {
    if (sortCol === col) {
      if (sortDir === 'asc') {
        setSortDir('desc');
      } else {
        setSortCol(null);
        setSortDir('asc');
      }
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const hasRaw = typeof rawBody === 'string' && rawBody.length > 0;
  const activeMode = isEmbedded ? 'table' : mode;
  const isTruncatedRaw = hasRaw && rawBody.length > RAW_LARGE_THRESHOLD;
  const rawPreview = isTruncatedRaw ? rawBody.slice(0, RAW_PREVIEW_LIMIT) : rawBody;

  const content = (
    <>
      <div
        className="viz-toolbar"
        style={isEmbedded ? { padding: '0 0 12px', background: 'transparent', borderBottom: 'none' } : undefined}
      >
        <div className="viz-toolbar-group" style={{ flex: '1 1 240px' }}>
          {!isEmbedded && title && (
            <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--color-ink, #090d18)' }}>
              {title}
            </span>
          )}
          {activeMode === 'table' && (
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={`Search ${rows.length} rows…`}
              aria-label={`Search ${title}`}
              style={{
                minWidth: '210px',
                maxWidth: '340px',
                width: '100%',
                padding: '7px 12px',
                fontSize: '13px',
              }}
            />
          )}
          <span
            style={{
              fontFamily: 'var(--font-mono, ui-monospace, monospace)',
              fontSize: '12px',
              color: 'var(--text-muted, #596273)',
            }}
          >
            {activeMode === 'table'
              ? `${sortedRows.length} of ${rows.length} rows`
              : `${rawBody.length.toLocaleString()} chars`}
          </span>
        </div>

        {!isEmbedded && hasRaw && (
          <div className="viz-tab-group" role="tablist" aria-label="View mode">
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'table'}
              className={`viz-tab${activeMode === 'table' ? ' active' : ''}`}
              onClick={() => setMode('table')}
            >
              Table
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'raw'}
              className={`viz-tab${activeMode === 'raw' ? ' active' : ''}`}
              onClick={() => setMode('raw')}
            >
              Raw Source
            </button>
          </div>
        )}
      </div>

      <div className={isEmbedded ? '' : 'viz-body'}>
        {activeMode === 'raw' ? (
          <div className="dataset-raw-wrap">
            {isTruncatedRaw && (
              <div
                style={{
                  padding: '8px 12px',
                  marginBottom: '8px',
                  fontSize: '12px',
                  background: '#fef3c7',
                  border: '1px solid #f59e0b',
                  borderRadius: '4px',
                  color: '#78350f',
                }}
              >
                Showing first {RAW_PREVIEW_LIMIT.toLocaleString()} of {rawBody.length.toLocaleString()} characters to keep the browser responsive.
              </div>
            )}
            <pre
              className="dataset-raw"
              style={{
                maxHeight: '520px',
                overflow: 'auto',
                margin: 0,
                padding: '14px',
                fontSize: '12px',
                lineHeight: 1.5,
                background: 'var(--surface-muted, #f8fafc)',
                border: '1px solid var(--border-panel, #d6dce5)',
                borderRadius: '6px',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {rawPreview}
            </pre>
          </div>
        ) : headers.length === 0 ? (
          <div
            style={{
              padding: '28px',
              textAlign: 'center',
              border: '1px solid var(--border-panel, #d6dce5)',
              borderRadius: '6px',
              background: '#ffffff',
              color: 'var(--text-muted, #596273)',
              fontSize: '14px',
            }}
          >
            No tabular records found in this dataset.
          </div>
        ) : (
          <div className="viz-table-wrap" style={{ maxHeight: '560px', overflowY: 'auto' }}>
            <table className="viz-table">
              <thead>
                <tr>
                  {headers.map(col => {
                    const isSorted = sortCol === col;
                    const isNumeric = numericColumns.get(col);
                    return (
                      <th
                        key={col}
                        className={isNumeric ? 'num' : undefined}
                        style={{ position: 'sticky', top: 0, zIndex: 2 }}
                      >
                        <button
                          type="button"
                          onClick={() => handleSort(col)}
                          title={`Sort by ${col}`}
                        >
                          <span>{col.replace(/_/g, ' ')}</span>
                          <span style={{ fontSize: '10px', opacity: isSorted ? 1 : 0.4 }}>
                            {isSorted ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
                          </span>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {sortedRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={headers.length}
                      style={{
                        padding: '24px',
                        textAlign: 'center',
                        color: 'var(--text-muted, #596273)',
                      }}
                    >
                      No matching rows for “{query}”.
                    </td>
                  </tr>
                ) : (
                  sortedRows.map((row, idx) => {
                    const rowKeyVal = headers.length > 0 ? row?.[headers[0]] : undefined;
                    const normalizedSelected =
                      selectedKey !== '' && selectedKey !== null && selectedKey !== undefined
                        ? String(selectedKey)
                        : '';
                    const isSelected =
                      normalizedSelected !== '' &&
                      String(rowKeyVal ?? '') === normalizedSelected;
                    return (
                      <tr
                        key={idx}
                        className={isSelected ? 'active' : undefined}
                        aria-selected={onSelectRow ? isSelected : undefined}
                        onClick={onSelectRow ? () => onSelectRow(row) : undefined}
                        style={onSelectRow ? { cursor: 'pointer' } : undefined}
                      >
                        {headers.map(col => {
                          const rawVal = row?.[col];
                          const isNumeric = numericColumns.get(col);
                          const url = isUrlValue(rawVal);
                          const text = formatCellText(rawVal);
                          return (
                            <td
                              key={col}
                              className={isNumeric && !url ? 'num' : undefined}
                              style={{ maxWidth: '320px', overflowWrap: 'anywhere' }}
                            >
                              {url ? (
                                <a
                                  href={rawVal.trim()}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={rawVal.trim()}
                                  onClick={e => e.stopPropagation()}
                                  style={{
                                    color: '#0f766e',
                                    fontWeight: 600,
                                    textDecoration: 'underline',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {formatUrlLabel(rawVal.trim())}
                                </a>
                              ) : (
                                text
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  if (isEmbedded) {
    return <div>{content}</div>;
  }

  return <div className="viz-shell">{content}</div>;
}
