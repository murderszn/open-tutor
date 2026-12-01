import { useMemo, useState } from 'react';
import { parseCsvObjects, toNum } from '../../lib/datasetParser.js';
import GenericDataTable from './GenericDataTable.jsx';

const CARTOGRAM_COORDS = {
  AK: [1, 1], ME: [11, 1],
  WI: [6, 2], VT: [10, 2], NH: [11, 2],
  WA: [1, 3], ID: [2, 3], MT: [3, 3], ND: [4, 3], MN: [5, 3], IL: [6, 3], MI: [7, 3], NY: [9, 3], MA: [10, 3], RI: [11, 3],
  OR: [1, 4], NV: [2, 4], WY: [3, 4], SD: [4, 4], IA: [5, 4], IN: [6, 4], OH: [7, 4], PA: [8, 4], NJ: [9, 4], CT: [10, 4],
  CA: [1, 5], UT: [2, 5], CO: [3, 5], NE: [4, 5], MO: [5, 5], KY: [6, 5], WV: [7, 5], VA: [8, 5], MD: [9, 5], DE: [10, 5],
  AZ: [2, 6], NM: [3, 6], KS: [4, 6], AR: [5, 6], TN: [6, 6], NC: [7, 6], SC: [8, 6],
  OK: [4, 7], LA: [5, 7], MS: [6, 7], AL: [7, 7], GA: [8, 7],
  HI: [1, 8], TX: [4, 8], FL: [9, 8],
};

const REGION_OPTIONS = ['All', 'Northeast', 'Midwest', 'South', 'West'];

const REGION_PALETTE = {
  Northeast: { bg: '#dbeafe', border: '#2563eb', text: '#1e3a8a' },
  Midwest: { bg: '#d1fae5', border: '#059669', text: '#064e3b' },
  South: { bg: '#fef3c7', border: '#d97706', text: '#78350f' },
  West: { bg: '#ede9fe', border: '#7c3aed', text: '#4c1d95' },
  Other: { bg: '#f1f5f9', border: '#64748b', text: '#1e293b' },
};

const COLOR_MODES = [
  { id: 'region', label: 'Region' },
  { id: 'population', label: 'Population', field: 'population_approx', scale: 'sqrt' },
  { id: 'area', label: 'Area (sq mi)', field: 'area_sq_mi', scale: 'sqrt' },
  { id: 'density', label: 'Density (/sq mi)', field: 'population_density_per_sq_mi', scale: 'sqrt' },
  { id: 'statehood', label: 'Statehood Year', field: 'statehood_year', scale: 'linear' },
];

function getRegionBucket(subregion = '') {
  for (const r of ['Northeast', 'Midwest', 'South', 'West']) {
    if (subregion.includes(r)) return r;
  }
  return 'Other';
}

function formatInt(val) {
  const n = toNum(val);
  return n === null ? '—' : Math.round(n).toLocaleString();
}

function formatFloat(val, digits = 1) {
  const n = toNum(val);
  return n === null ? '—' : n.toLocaleString(undefined, { maximumFractionDigits: digits });
}

function formatCompact(val) {
  const n = toNum(val);
  if (n === null) return '—';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(Math.round(n));
}

function interpolateHeat(t, modeId) {
  const clamped = Math.max(0, Math.min(1, t));
  if (modeId === 'statehood') {
    const stops = [
      [254, 215, 170],
      [251, 191, 36],
      [56, 189, 248],
      [33, 70, 224],
    ];
    const scaled = clamped * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(scaled));
    const f = scaled - i;
    const r = Math.round(stops[i][0] + (stops[i + 1][0] - stops[i][0]) * f);
    const g = Math.round(stops[i][1] + (stops[i + 1][1] - stops[i][1]) * f);
    const b = Math.round(stops[i][2] + (stops[i + 1][2] - stops[i][2]) * f);
    const darkText = r * 0.299 + g * 0.587 + b * 0.114 > 155;
    return {
      bg: `rgb(${r}, ${g}, ${b})`,
      border: darkText ? 'rgba(9, 13, 24, 0.28)' : 'rgba(255, 255, 255, 0.35)',
      text: darkText ? '#090d18' : '#ffffff',
    };
  }
  const r = Math.round(239 - clamped * (239 - 15));
  const g = Math.round(246 - clamped * (246 - 118));
  const b = Math.round(255 - clamped * (255 - 110));
  const darkText = r * 0.299 + g * 0.587 + b * 0.114 > 150;
  return {
    bg: `rgb(${r}, ${g}, ${b})`,
    border: darkText ? 'rgba(15, 118, 110, 0.28)' : 'rgba(255, 255, 255, 0.35)',
    text: darkText ? '#090d18' : '#ffffff',
  };
}

/**
 * Interactive 50-state tile cartogram, regional filter, choropleth modes, and detail sheet.
 */
export default function USStatesExplorer({ rawBody = '' }) {
  const [view, setView] = useState('atlas');
  const [regionFilter, setRegionFilter] = useState('All');
  const [colorMode, setColorMode] = useState('region');
  const [query, setQuery] = useState('');
  const [selectedUsps, setSelectedUsps] = useState('CA');

  const { headers, rows } = useMemo(() => parseCsvObjects(rawBody), [rawBody]);

  const statesByUsps = useMemo(() => {
    const map = new Map();
    for (const row of rows) {
      if (row.usps) map.set(row.usps.trim().toUpperCase(), row);
    }
    return map;
  }, [rows]);

  const activeModeMeta = useMemo(
    () => COLOR_MODES.find(m => m.id === colorMode) || COLOR_MODES[0],
    [colorMode],
  );

  const metricStats = useMemo(() => {
    if (!activeModeMeta.field) return null;
    const nums = rows
      .map(r => toNum(r[activeModeMeta.field]))
      .filter(n => n !== null);
    if (nums.length === 0) return null;
    return { min: Math.min(...nums), max: Math.max(...nums) };
  }, [rows, activeModeMeta]);

  const matchingUspsSet = useMemo(() => {
    const q = query.trim().toLowerCase();
    const set = new Set();
    for (const row of rows) {
      const code = (row.usps || '').trim().toUpperCase();
      if (regionFilter !== 'All' && !(row.subregion || '').includes(regionFilter)) {
        continue;
      }
      if (q) {
        const hay = [
          row.name_common,
          row.name_official,
          row.usps,
          row.capital,
          row.biggest_city,
          row.state_fact,
          row.subregion,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) continue;
      }
      set.add(code);
    }
    return set;
  }, [rows, regionFilter, query]);

  const selectedState = useMemo(() => {
    if (selectedUsps && statesByUsps.has(selectedUsps)) {
      const candidate = statesByUsps.get(selectedUsps);
      if (matchingUspsSet.size === 0 || matchingUspsSet.has(selectedUsps)) {
        return candidate;
      }
    }
    const firstMatch = rows.find(r => matchingUspsSet.has((r.usps || '').trim().toUpperCase()));
    return firstMatch || rows[0] || null;
  }, [selectedUsps, statesByUsps, matchingUspsSet, rows]);

  const getTileStyle = stateRow => {
    if (!stateRow) return REGION_PALETTE.Other;
    if (colorMode === 'region' || !metricStats) {
      return REGION_PALETTE[getRegionBucket(stateRow.subregion)];
    }
    const rawVal = toNum(stateRow[activeModeMeta.field]);
    if (rawVal === null) return REGION_PALETTE.Other;
    const { min, max } = metricStats;
    if (max === min) return interpolateHeat(0.5, colorMode);
    let t;
    if (activeModeMeta.scale === 'sqrt') {
      const sMin = Math.sqrt(Math.max(0, min));
      const sMax = Math.sqrt(Math.max(0, max));
      const sVal = Math.sqrt(Math.max(0, rawVal));
      t = sMax === sMin ? 0.5 : (sVal - sMin) / (sMax - sMin);
    } else {
      t = (rawVal - min) / (max - min);
    }
    return interpolateHeat(t, colorMode);
  };

  return (
    <div className="viz-shell">
      <div className="viz-toolbar">
        <div className="viz-tab-group" role="tablist" aria-label="US States view">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'atlas'}
            className={`viz-tab${view === 'atlas' ? ' active' : ''}`}
            onClick={() => setView('atlas')}
          >
            50-State Atlas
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

        {view === 'atlas' && (
          <div className="viz-toolbar-group">
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Filter state, capital, city…"
              aria-label="Filter states"
              style={{ minWidth: '200px', padding: '7px 12px', fontSize: '13px' }}
            />
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600 }}>
              <span style={{ color: 'var(--text-muted, #596273)' }}>Color:</span>
              <select
                value={colorMode}
                onChange={e => setColorMode(e.target.value)}
                aria-label="Color mode"
                style={{ padding: '6px 28px 6px 10px', fontSize: '13px' }}
              >
                {COLOR_MODES.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.label}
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
            title="U.S. States"
            externalEmbed
          />
        )}

        {view === 'atlas' && (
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
              <div className="viz-pill-group" role="group" aria-label="Filter by region">
                {REGION_OPTIONS.map(region => (
                  <button
                    key={region}
                    type="button"
                    className={`viz-pill${regionFilter === region ? ' active' : ''}`}
                    onClick={() => setRegionFilter(region)}
                  >
                    {region}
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
                {matchingUspsSet.size} / {rows.length} states highlighted
              </span>
            </div>

            <div className="viz-split">
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '14px',
                }}
              >
                <div className="states-cartogram-grid" style={{ margin: '0 auto' }}>
                  {Object.entries(CARTOGRAM_COORDS).map(([code, [col, row]]) => {
                    const stateRow = statesByUsps.get(code);
                    const isMatch = matchingUspsSet.has(code);
                    const isSelected = selectedState?.usps === code;
                    const palette = getTileStyle(stateRow);
                    const subLabel =
                      colorMode === 'region'
                        ? ''
                        : colorMode === 'statehood'
                          ? stateRow?.statehood_year || ''
                          : colorMode === 'density'
                            ? formatFloat(stateRow?.population_density_per_sq_mi, 0)
                            : formatCompact(stateRow?.[activeModeMeta.field]);

                    return (
                      <button
                        key={code}
                        type="button"
                        aria-pressed={isSelected}
                        className={`state-tile${isSelected ? ' active' : ''}`}
                        onClick={() => setSelectedUsps(code)}
                        title={
                          stateRow
                            ? `${stateRow.name_common} (${code}) — Capital: ${stateRow.capital}`
                            : code
                        }
                        style={{
                          gridColumn: col,
                          gridRow: row,
                          background: palette.bg,
                          color: palette.text,
                          borderColor: isSelected ? '#090d18' : palette.border,
                          opacity: isMatch ? 1 : 0.22,
                        }}
                      >
                        <span>{code}</span>
                        {subLabel && <small>{subLabel}</small>}
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    marginTop: '14px',
                    paddingTop: '10px',
                    borderTop: '1px solid #edf0f5',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    fontSize: '12px',
                  }}
                >
                  {colorMode === 'region' || !metricStats ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                      {['Northeast', 'Midwest', 'South', 'West'].map(r => (
                        <span key={r} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <span
                            style={{
                              width: '10px',
                              height: '10px',
                              borderRadius: '2px',
                              background: REGION_PALETTE[r].bg,
                              border: `1px solid ${REGION_PALETTE[r].border}`,
                              display: 'inline-block',
                            }}
                          />
                          <span>{r}</span>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
                      <span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)', color: 'var(--text-muted, #596273)' }}>
                        {colorMode === 'statehood' ? metricStats.min : formatCompact(metricStats.min)}
                      </span>
                      <div
                        style={{
                          flex: 1,
                          height: '8px',
                          borderRadius: '4px',
                          background:
                            colorMode === 'statehood'
                              ? 'linear-gradient(to right, #fed7aa, #fbbf24, #38bdf8, #2146e0)'
                              : 'linear-gradient(to right, #eff6ff, #60a5fa, #0f766e)',
                          border: '1px solid rgba(9,13,24,0.1)',
                        }}
                      />
                      <span style={{ fontFamily: 'var(--font-mono, ui-monospace, monospace)', color: 'var(--text-muted, #596273)' }}>
                        {colorMode === 'statehood' ? metricStats.max : formatCompact(metricStats.max)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <aside className="viz-inspector">
                {selectedState ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                      <div>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                            fontSize: '11px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            color: 'var(--text-muted, #596273)',
                          }}
                        >
                          {selectedState.subregion}
                        </div>
                        <h3>{selectedState.name_common}</h3>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted, #596273)' }}>
                          {selectedState.name_official}
                        </div>
                      </div>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                          fontWeight: 700,
                          fontSize: '14px',
                          padding: '6px 10px',
                          borderRadius: '4px',
                          background: REGION_PALETTE[getRegionBucket(selectedState.subregion)].bg,
                          color: REGION_PALETTE[getRegionBucket(selectedState.subregion)].text,
                          border: `1px solid ${REGION_PALETTE[getRegionBucket(selectedState.subregion)].border}`,
                        }}
                      >
                        {selectedState.usps}
                      </span>
                    </div>

                    <div className="viz-stat-row">
                      <div className="viz-stat-box">
                        <span>Capital</span>
                        <strong style={{ fontFamily: 'inherit', fontSize: '14px' }}>
                          {selectedState.capital || '—'}
                        </strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Statehood Year</span>
                        <strong>{selectedState.statehood_year || '—'}</strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Population</span>
                        <strong>{formatCompact(selectedState.population_approx)}</strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Density (/sq mi)</span>
                        <strong>{formatFloat(selectedState.population_density_per_sq_mi, 1)}</strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Area (sq mi)</span>
                        <strong>{formatInt(selectedState.area_sq_mi)}</strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Largest City</span>
                        <strong style={{ fontFamily: 'inherit', fontSize: '14px' }}>
                          {selectedState.biggest_city || '—'}
                        </strong>
                      </div>
                    </div>

                    <div style={{ fontSize: '12px', color: 'var(--text-muted, #596273)' }}>
                      Exact population: <strong>{formatInt(selectedState.population_approx)}</strong> · Area:{' '}
                      <strong>{formatInt(selectedState.area_sq_km)} sq km</strong>
                      {selectedState.biggest_city_population
                        ? ` · ${selectedState.biggest_city} pop: ${formatInt(selectedState.biggest_city_population)}`
                        : ''}
                    </div>

                    {selectedState.state_fact && (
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
                        {selectedState.state_fact}
                      </div>
                    )}

                    {selectedState.google_maps_url && (
                      <a
                        href={selectedState.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline"
                        style={{ width: '100%', minHeight: '38px', fontSize: '13px' }}
                      >
                        View {selectedState.name_common} on Google Maps ↗
                      </a>
                    )}
                  </>
                ) : (
                  <div style={{ color: 'var(--text-muted, #596273)', fontSize: '14px' }}>
                    Select a state tile on the atlas to inspect its profile.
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
