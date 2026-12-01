import { useMemo, useState } from 'react';
import { parseCsvObjects, toNum } from '../../lib/datasetParser.js';
import GenericDataTable from './GenericDataTable.jsx';

const ERAS = [
  { id: 'all', label: 'All' },
  { id: 'founding', label: '1789–1829 Founding', minYear: 1789, maxYear: 1829 },
  { id: 'union', label: '1829–1877 Union & Civil War', minYear: 1829, maxYear: 1877 },
  { id: 'industrial', label: '1877–1945 Industrial & Wars', minYear: 1877, maxYear: 1945 },
  { id: 'coldwar', label: '1945–1993 Cold War', minYear: 1945, maxYear: 1993 },
  { id: 'modern', label: '1993–Present Modern', minYear: 1993, maxYear: 9999 },
];

const PARTY_COLORS = {
  Democratic: { bg: '#dbeafe', border: '#2563eb', text: '#1e3a8a', bar: '#2563eb' },
  Republican: { bg: '#fee2e2', border: '#dc2626', text: '#7f1d1d', bar: '#dc2626' },
  'Democratic-Republican': { bg: '#ccfbf1', border: '#0d9488', text: '#134e4a', bar: '#0d9488' },
  Whig: { bg: '#fef3c7', border: '#d97706', text: '#78350f', bar: '#d97706' },
  Federalist: { bg: '#e0e7ff', border: '#4f46e5', text: '#312e81', bar: '#4f46e5' },
  'National Union': { bg: '#f3e8ff', border: '#7c3aed', text: '#4c1d95', bar: '#7c3aed' },
  None: { bg: '#f1f5f9', border: '#64748b', text: '#334155', bar: '#475569' },
};

function getPartyColor(party) {
  return PARTY_COLORS[party] || { bg: '#f1f5f9', border: '#64748b', text: '#1e293b', bar: '#475569' };
}

function getStartYear(termStart = '') {
  const m = String(termStart).match(/^(\d{4})/);
  return m ? Number(m[1]) : null;
}

function formatYearSpan(start = '', end = '') {
  const sy = start.slice(0, 4) || '—';
  const ey = end === 'present' ? 'Present' : end.slice(0, 4) || '—';
  return `${sy}–${ey}`;
}

function formatTermRange(start, end) {
  const s = start || '—';
  const e = end === 'present' ? 'Present' : end || '—';
  return `${s} → ${e}`;
}

/**
 * Interactive U.S. Presidents timeline with era & party filters, duration bars, and inspector.
 */
export default function USPresidentsTimeline({ rawBody = '' }) {
  const [view, setView] = useState('timeline');
  const [eraId, setEraId] = useState('all');
  const [partyFilter, setPartyFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedNum, setSelectedNum] = useState('1');

  const { headers, rows } = useMemo(() => parseCsvObjects(rawBody), [rawBody]);

  const parties = useMemo(() => {
    const set = new Set();
    for (const row of rows) {
      if (row.party) set.add(row.party);
    }
    return ['All', ...Array.from(set)];
  }, [rows]);

  const filteredRows = useMemo(() => {
    const era = ERAS.find(e => e.id === eraId) || ERAS[0];
    const q = query.trim().toLowerCase();
    return rows.filter(row => {
      if (era.id !== 'all') {
        const y = getStartYear(row.term_start);
        if (y === null || y < era.minYear || y >= era.maxYear) return false;
      }
      if (partyFilter !== 'All' && row.party !== partyFilter) {
        return false;
      }
      if (q) {
        const hay = [
          row.presidency_number,
          row.president_name,
          row.party,
          row.home_state,
          row.term_start,
          row.term_end,
          row.fact,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, eraId, partyFilter, query]);

  const selectedPresident = useMemo(() => {
    const inFiltered = filteredRows.find(r => String(r.presidency_number) === String(selectedNum));
    if (inFiltered) return inFiltered;
    return filteredRows[0] || rows[0] || null;
  }, [filteredRows, rows, selectedNum]);

  const selectedIdx = useMemo(() => {
    if (!selectedPresident) return -1;
    return filteredRows.findIndex(
      r => String(r.presidency_number) === String(selectedPresident.presidency_number),
    );
  }, [filteredRows, selectedPresident]);

  return (
    <div className="viz-shell">
      <div className="viz-toolbar">
        <div className="viz-tab-group" role="tablist" aria-label="US Presidents view">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'timeline'}
            className={`viz-tab${view === 'timeline' ? ' active' : ''}`}
            onClick={() => setView('timeline')}
          >
            Interactive Timeline
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'table'}
            className={`viz-tab${view === 'table' ? ' active' : ''}`}
            onClick={() => setView('table')}
          >
            Sortable Table
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'raw'}
            className={`viz-tab${view === 'raw' ? ' active' : ''}`}
            onClick={() => setView('raw')}
          >
            Raw CSV
          </button>
        </div>

        {view === 'timeline' && (
          <div className="viz-toolbar-group">
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search president, state, year…"
              aria-label="Search presidents"
              style={{ minWidth: '210px', padding: '7px 12px', fontSize: '13px' }}
            />
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600 }}>
              <span style={{ color: 'var(--text-muted, #596273)' }}>Party:</span>
              <select
                value={partyFilter}
                onChange={e => setPartyFilter(e.target.value)}
                aria-label="Filter by political party"
                style={{ padding: '6px 28px 6px 10px', fontSize: '13px' }}
              >
                {parties.map(p => (
                  <option key={p} value={p}>
                    {p === 'All' ? 'All Parties' : p}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      <div className="viz-body">
        {view === 'raw' && (
          <pre
            className="dataset-raw"
            style={{
              maxHeight: '560px',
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
            {rawBody}
          </pre>
        )}

        {view === 'table' && (
          <GenericDataTable
            headers={headers}
            rows={rows}
            rawBody={rawBody}
            title="U.S. Presidents"
            externalEmbed
          />
        )}

        {view === 'timeline' && (
          <>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div className="viz-pill-group" role="group" aria-label="Filter by era">
                {ERAS.map(era => (
                  <button
                    key={era.id}
                    type="button"
                    className={`viz-pill${eraId === era.id ? ' active' : ''}`}
                    onClick={() => setEraId(era.id)}
                  >
                    {era.label}
                  </button>
                ))}
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                  fontSize: '12px',
                  color: 'var(--text-muted, #596273)',
                }}
              >
                {filteredRows.length} / {rows.length} presidencies
              </span>
            </div>

            <div className="viz-split">
              <div
                className="presidents-timeline-list"
                style={{ maxHeight: '580px', overflowY: 'auto', paddingRight: '4px' }}
              >
                {filteredRows.length === 0 ? (
                  <div
                    style={{
                      padding: '28px',
                      textAlign: 'center',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      color: 'var(--text-muted, #596273)',
                      fontSize: '14px',
                    }}
                  >
                    No presidencies match your current filters.
                  </div>
                ) : (
                  filteredRows.map(row => {
                    const isSelected =
                      selectedPresident &&
                      String(selectedPresident.presidency_number) === String(row.presidency_number);
                    const years = toNum(row.years_in_office_approx) ?? 0;
                    const pct = Math.min(100, Math.max(2, (years / 12) * 100));
                    const partyTheme = getPartyColor(row.party);

                    return (
                      <button
                        key={row.presidency_number}
                        type="button"
                        aria-pressed={isSelected}
                        className={`pres-row${isSelected ? ' active' : ''}`}
                        onClick={() => setSelectedNum(String(row.presidency_number))}
                      >
                        <div className="pres-row-label">
                          <strong>
                            #{row.presidency_number} {row.president_name}
                          </strong>
                          <small>
                            {row.party} · {row.home_state}
                          </small>
                        </div>

                        <div className="pres-duration-track" title={`${years} years in office`}>
                          <div
                            className="pres-duration-bar"
                            style={{
                              left: 0,
                              width: `${pct}%`,
                              background: partyTheme.bar,
                            }}
                          />
                        </div>

                        <span className="pres-row-years">
                          {formatYearSpan(row.term_start, row.term_end)} · {years.toFixed(1)}y
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <aside className="viz-inspector">
                {selectedPresident ? (
                  <>
                    <div>
                      <div className="subject-tag" style={{ marginBottom: '4px' }}>
                        Presidency #{selectedPresident.presidency_number} · {selectedPresident.status === 'in_office' ? 'In Office' : 'Completed'} · {selectedPresident.party} Party
                      </div>
                      <h3>{selectedPresident.president_name}</h3>
                    </div>

                    <div className="viz-stat-row">
                      <div className="viz-stat-box">
                        <span>Term Dates</span>
                        <strong style={{ fontSize: '12.5px' }}>
                          {formatTermRange(selectedPresident.term_start, selectedPresident.term_end)}
                        </strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Home State</span>
                        <strong style={{ fontFamily: 'inherit', fontSize: '14px' }}>
                          {selectedPresident.home_state || '—'}
                        </strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Years in Office</span>
                        <strong>{selectedPresident.years_in_office_approx} yrs</strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Days in Office</span>
                        <strong>
                          {toNum(selectedPresident.days_in_office_approx)?.toLocaleString() || '—'}
                        </strong>
                      </div>
                    </div>

                    {selectedPresident.fact && (
                      <div
                        style={{
                          padding: '10px 12px',
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderLeft: '3px solid #0f766e',
                          borderRadius: '4px',
                          fontSize: '13px',
                          lineHeight: 1.5,
                        }}
                      >
                        {selectedPresident.fact}
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedPresident.google_maps_url && (
                        <a
                          href={selectedPresident.google_maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-outline"
                          style={{ width: '100%', minHeight: '38px', fontSize: '13px' }}
                        >
                          Explore {selectedPresident.home_state} on Google Maps ↗
                        </a>
                      )}
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn-outline"
                          disabled={selectedIdx <= 0}
                          onClick={() => {
                            if (selectedIdx > 0) {
                              setSelectedNum(String(filteredRows[selectedIdx - 1].presidency_number));
                            }
                          }}
                          style={{ flex: 1, minHeight: '36px', fontSize: '12px' }}
                        >
                          ← Previous
                        </button>
                        <button
                          type="button"
                          className="btn-outline"
                          disabled={selectedIdx < 0 || selectedIdx >= filteredRows.length - 1}
                          onClick={() => {
                            if (selectedIdx >= 0 && selectedIdx < filteredRows.length - 1) {
                              setSelectedNum(String(filteredRows[selectedIdx + 1].presidency_number));
                            }
                          }}
                          style={{ flex: 1, minHeight: '36px', fontSize: '12px' }}
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ color: 'var(--text-muted, #596273)', fontSize: '14px' }}>
                    Select a presidency from the timeline to view details.
                  </div>
                )}
              </aside>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
