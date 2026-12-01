import { useMemo, useState } from 'react';
import { parseCsvObjects, parseJsonRecords, toNum } from '../../lib/datasetParser.js';
import GenericDataTable from './GenericDataTable.jsx';

const BASE_REGIONS = ['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
const RAW_PREVIEW_LIMIT = 25000;
const RAW_LARGE_THRESHOLD = 50000;

const REGION_COLORS = {
  Africa: { dot: '#d97706', bg: '#fef3c7', text: '#78350f', border: '#d97706' },
  Americas: { dot: '#059669', bg: '#d1fae5', text: '#064e3b', border: '#059669' },
  Asia: { dot: '#dc2626', bg: '#fee2e2', text: '#7f1d1d', border: '#dc2626' },
  Europe: { dot: '#2563eb', bg: '#dbeafe', text: '#1e3a8a', border: '#2563eb' },
  Oceania: { dot: '#7c3aed', bg: '#ede9fe', text: '#4c1d95', border: '#7c3aed' },
  Antarctic: { dot: '#0891b2', bg: '#cffafe', text: '#164e63', border: '#0891b2' },
  Other: { dot: '#475569', bg: '#f1f5f9', text: '#1e293b', border: '#64748b' },
};

const NORMALIZED_HEADERS = [
  'name_common',
  'name_official',
  'cca2',
  'cca3',
  'region',
  'subregion',
  'capital',
  'population',
  'area_km2',
  'lat',
  'lng',
  'un_status',
  'google_maps_url',
];

function getRegionStyle(region) {
  return REGION_COLORS[region] || REGION_COLORS.Other;
}

function formatNumber(val) {
  const n = toNum(val);
  return n === null ? '—' : n.toLocaleString();
}

function extractLanguages(langs) {
  if (!langs || typeof langs !== 'object') return '';
  return Object.values(langs).filter(Boolean).join(', ');
}

function extractCurrencies(currencies) {
  if (!currencies || typeof currencies !== 'object') return '';
  return Object.entries(currencies)
    .map(([code, info]) => {
      const name = info?.name || code;
      const sym = info?.symbol ? ` (${info.symbol})` : '';
      return `${name}${sym}`;
    })
    .join(', ');
}

function normalizeJsonEntry(item) {
  const common = item?.name?.common || item?.name_common || '';
  const official = item?.name?.official || item?.name_official || common;
  const capitalVal = Array.isArray(item?.capital)
    ? item.capital.join(', ')
    : item?.capital || '';
  const latVal = Array.isArray(item?.latlng) ? toNum(item.latlng[0]) : toNum(item?.lat);
  const lngVal = Array.isArray(item?.latlng) ? toNum(item.latlng[1]) : toNum(item?.lng);
  const unStatus =
    typeof item?.unMember === 'boolean'
      ? item.unMember
        ? 'Member'
        : 'Non-Member'
      : item?.un_status || '';
  const mapsUrl =
    item?.google_maps_url ||
    (common ? `https://www.google.com/maps/place/${encodeURIComponent(common)}` : '');

  return {
    name_common: common,
    name_official: official,
    cca2: item?.cca2 || '',
    cca3: item?.cca3 || '',
    region: item?.region || '',
    subregion: item?.subregion || '',
    capital: capitalVal,
    population: toNum(item?.population),
    area_km2: toNum(item?.area_km2 ?? item?.area),
    lat: latVal,
    lng: lngVal,
    un_status: unStatus,
    google_maps_url: mapsUrl,
    flag: item?.flag || '',
    independent: typeof item?.independent === 'boolean' ? item.independent : null,
    landlocked: typeof item?.landlocked === 'boolean' ? item.landlocked : null,
    borders: Array.isArray(item?.borders) ? item.borders : [],
    languagesText: extractLanguages(item?.languages),
    currenciesText: extractCurrencies(item?.currencies),
  };
}

function normalizeCsvRow(row) {
  return {
    name_common: row.name_common || '',
    name_official: row.name_official || row.name_common || '',
    cca2: row.cca2 || '',
    cca3: row.cca3 || '',
    region: row.region || '',
    subregion: row.subregion || '',
    capital: row.capital || '',
    population: toNum(row.population),
    area_km2: toNum(row.area_km2),
    lat: toNum(row.lat),
    lng: toNum(row.lng),
    un_status: row.un_status || '',
    google_maps_url:
      row.google_maps_url ||
      (row.name_common
        ? `https://www.google.com/maps/place/${encodeURIComponent(row.name_common)}`
        : ''),
    flag: '',
    independent:
      row.independent === 'True' || row.independent === 'true'
        ? true
        : row.independent === 'False' || row.independent === 'false'
          ? false
          : null,
    landlocked: null,
    borders: [],
    languagesText: '',
    currenciesText: '',
  };
}

/**
 * Interactive world countries explorer supporting both CSV and full RestCountries JSON.
 */
export default function WorldCountriesExplorer({ rawBody = '', isJson = false }) {
  const [view, setView] = useState('explorer');
  const [regionFilter, setRegionFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedCode, setSelectedCode] = useState('');

  const { countries, tableHeaders, tableRows } = useMemo(() => {
    const trimmed = typeof rawBody === 'string' ? rawBody.trim() : '';
    const looksJson = isJson || trimmed.startsWith('[') || trimmed.startsWith('{');

    if (looksJson && trimmed) {
      const parsed = parseJsonRecords(rawBody);
      const normalized = parsed.rows
        .map(normalizeJsonEntry)
        .filter(c => c.name_common)
        .sort((a, b) => a.name_common.localeCompare(b.name_common));
      return {
        countries: normalized,
        tableHeaders: NORMALIZED_HEADERS,
        tableRows: normalized,
      };
    }

    const csvParsed = parseCsvObjects(rawBody);
    const normalized = csvParsed.rows.map(normalizeCsvRow);
    return {
      countries: normalized,
      tableHeaders: csvParsed.headers.length ? csvParsed.headers : NORMALIZED_HEADERS,
      tableRows: csvParsed.rows,
    };
  }, [rawBody, isJson]);

  const regionPills = useMemo(() => {
    const hasAntarctic = countries.some(c => c.region === 'Antarctic');
    return hasAntarctic ? [...BASE_REGIONS, 'Antarctic'] : BASE_REGIONS;
  }, [countries]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter(c => {
      if (regionFilter !== 'All' && c.region !== regionFilter) return false;
      if (q) {
        const hay = [
          c.name_common,
          c.name_official,
          c.capital,
          c.cca2,
          c.cca3,
          c.subregion,
          c.region,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [countries, regionFilter, query]);

  const mappableCountries = useMemo(
    () =>
      filteredCountries.filter(
        c =>
          c.lat !== null &&
          c.lng !== null &&
          Number.isFinite(c.lat) &&
          Number.isFinite(c.lng),
      ),
    [filteredCountries],
  );

  const selectedCountry = useMemo(() => {
    if (selectedCode) {
      const match = filteredCountries.find(
        c => (c.cca3 || c.cca2 || c.name_common) === selectedCode,
      );
      if (match) return match;
    }
    return filteredCountries[0] || countries[0] || null;
  }, [selectedCode, filteredCountries, countries]);

  const selectedKey = selectedCountry
    ? selectedCountry.cca3 || selectedCountry.cca2 || selectedCountry.name_common
    : '';

  const isTruncatedRaw = rawBody.length > RAW_LARGE_THRESHOLD;
  const rawPreview = isTruncatedRaw ? rawBody.slice(0, RAW_PREVIEW_LIMIT) : rawBody;

  const lonLines = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
  const latLines = [-60, -30, 0, 30, 60];

  return (
    <div className="viz-shell">
      <div className="viz-toolbar">
        <div className="viz-tab-group" role="tablist" aria-label="World countries view">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'explorer'}
            className={`viz-tab${view === 'explorer' ? ' active' : ''}`}
            onClick={() => setView('explorer')}
          >
            World Explorer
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
            Raw Source
          </button>
        </div>

        {view === 'explorer' && (
          <div className="viz-toolbar-group">
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search country, capital, ISO…"
              aria-label="Search countries"
              style={{ minWidth: '220px', maxWidth: '320px', width: '100%', padding: '7px 12px', fontSize: '13px' }}
            />
          </div>
        )}
      </div>

      <div className="viz-body">
        {view === 'raw' && (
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
              {rawPreview}
            </pre>
          </div>
        )}

        {view === 'table' && (
          <GenericDataTable
            headers={tableHeaders}
            rows={tableRows}
            rawBody={rawBody}
            title="World Countries"
            externalEmbed
          />
        )}

        {view === 'explorer' && (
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
                {regionPills.map(region => (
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
                {filteredCountries.length} / {countries.length} countries
                {mappableCountries.length > 0 ? ` (${mappableCountries.length} mapped)` : ''}
              </span>
            </div>

            <div className="viz-split">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  className="world-map-wrap"
                  style={{ background: '#0b1324', borderColor: '#1e293b' }}
                >
                  <svg
                    viewBox="0 0 720 360"
                    role="img"
                    aria-label="Equirectangular world country coordinate explorer"
                  >
                    <rect x="0" y="0" width="720" height="360" fill="#0b1324" />

                    {lonLines.map(lon => {
                      const x = (lon + 180) * 2;
                      return (
                        <line
                          key={`lon-${lon}`}
                          x1={x}
                          y1={0}
                          x2={x}
                          y2={360}
                          stroke={lon === 0 ? 'rgba(148, 163, 184, 0.35)' : 'rgba(148, 163, 184, 0.14)'}
                          strokeWidth={lon === 0 ? 1.2 : 0.8}
                          strokeDasharray={lon === 0 ? undefined : '3 3'}
                        />
                      );
                    })}

                    {latLines.map(lat => {
                      const y = (90 - lat) * 2;
                      return (
                        <line
                          key={`lat-${lat}`}
                          x1={0}
                          y1={y}
                          x2={720}
                          y2={y}
                          stroke={lat === 0 ? 'rgba(178, 245, 34, 0.35)' : 'rgba(148, 163, 184, 0.14)'}
                          strokeWidth={lat === 0 ? 1.2 : 0.8}
                          strokeDasharray={lat === 0 ? undefined : '3 3'}
                        />
                      );
                    })}

                    {[60, 30, 0, -30, -60].map(lat => (
                      <text
                        key={`lbl-lat-${lat}`}
                        x={6}
                        y={(90 - lat) * 2 - 4}
                        fill="rgba(148, 163, 184, 0.65)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {lat === 0 ? '0° EQ' : lat > 0 ? `${lat}°N` : `${Math.abs(lat)}°S`}
                      </text>
                    ))}
                    {[-120, -60, 0, 60, 120].map(lon => (
                      <text
                        key={`lbl-lon-${lon}`}
                        x={(lon + 180) * 2 + 3}
                        y={354}
                        fill="rgba(148, 163, 184, 0.65)"
                        fontSize="9"
                        fontFamily="monospace"
                      >
                        {lon === 0 ? '0°' : lon > 0 ? `${lon}°E` : `${Math.abs(lon)}°W`}
                      </text>
                    ))}

                    {mappableCountries.map(c => {
                      const key = c.cca3 || c.cca2 || c.name_common;
                      const x = (c.lng + 180) * 2;
                      const y = (90 - c.lat) * 2;
                      const isSelected = key === selectedKey;
                      const rStyle = getRegionStyle(c.region);
                      return (
                        <g
                          key={key}
                          onClick={() => setSelectedCode(key)}
                          style={{ cursor: 'pointer' }}
                        >
                          <title>
                            {c.flag ? `${c.flag} ` : ''}
                            {c.name_common}
                            {c.capital ? ` — ${c.capital}` : ''}
                            {` (${c.lat.toFixed(1)}°, ${c.lng.toFixed(1)}°)`}
                          </title>
                          {isSelected && (
                            <circle cx={x} cy={y} r={9} fill="none" stroke="#b2f522" strokeWidth={2}>
                              <animate
                                attributeName="r"
                                values="6;14;6"
                                dur="1.8s"
                                repeatCount="indefinite"
                              />
                              <animate
                                attributeName="opacity"
                                values="0.95;0.2;0.95"
                                dur="1.8s"
                                repeatCount="indefinite"
                              />
                            </circle>
                          )}
                          <circle
                            cx={x}
                            cy={y}
                            r={isSelected ? 5.5 : 3.5}
                            fill={rStyle.dot}
                            stroke={isSelected ? '#ffffff' : 'rgba(11, 19, 36, 0.85)'}
                            strokeWidth={isSelected ? 1.8 : 0.9}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {mappableCountries.length === 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: '12px',
                        display: 'grid',
                        placeItems: 'center',
                        padding: '16px',
                        textAlign: 'center',
                        pointerEvents: 'none',
                      }}
                    >
                      <div
                        style={{
                          background: 'rgba(15, 23, 42, 0.88)',
                          border: '1px solid rgba(148, 163, 184, 0.35)',
                          borderRadius: '6px',
                          color: '#e2e8f0',
                          padding: '12px 16px',
                          fontSize: '12px',
                          maxWidth: '380px',
                          lineHeight: 1.5,
                        }}
                      >
                        {filteredCountries.length === 0
                          ? 'No countries match your current search or region filter.'
                          : 'Coordinate pins are available in the full JSON dataset (un_countries.json). Select any country from the directory below to inspect its profile.'}
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      marginTop: '10px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '12px',
                      fontSize: '11px',
                      color: '#cbd5e1',
                    }}
                  >
                    {['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'].map(r => (
                      <span key={r} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <span
                          style={{
                            width: '9px',
                            height: '9px',
                            borderRadius: '50%',
                            background: getRegionStyle(r).dot,
                            display: 'inline-block',
                          }}
                        />
                        <span>{r}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    maxHeight: '230px',
                    overflowY: 'auto',
                    border: '1px solid #d6dce5',
                    borderRadius: '6px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                    gap: '1px',
                    backgroundColor: '#e2e8f0',
                  }}
                >
                  {filteredCountries.map(c => {
                    const key = c.cca3 || c.cca2 || c.name_common;
                    const isSelected = key === selectedKey;
                    const rStyle = getRegionStyle(c.region);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedCode(key)}
                        style={{
                          textAlign: 'left',
                          padding: '8px 10px',
                          border: 'none',
                          background: isSelected ? '#f0fdfa' : '#ffffff',
                          boxShadow: isSelected ? 'inset 3px 0 0 #0f766e' : 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '6px',
                        }}
                      >
                        <span style={{ minWidth: 0 }}>
                          <span
                            style={{
                              display: 'block',
                              fontWeight: 600,
                              fontSize: '12px',
                              color: 'var(--color-ink, #090d18)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {c.flag ? `${c.flag} ` : ''}
                            {c.name_common}
                          </span>
                          <span
                            style={{
                              display: 'block',
                              fontSize: '11px',
                              color: 'var(--text-muted, #596273)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {c.capital || c.subregion || c.region}
                          </span>
                        </span>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '2px 5px',
                            borderRadius: '3px',
                            background: rStyle.bg,
                            color: rStyle.text,
                            flexShrink: 0,
                          }}
                        >
                          {c.cca3 || c.cca2 || '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <aside className="viz-inspector">
                {selectedCountry ? (
                  <>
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
                        {selectedCountry.region}
                        {selectedCountry.subregion ? ` · ${selectedCountry.subregion}` : ''}
                        {(selectedCountry.cca2 || selectedCountry.cca3) ? ` · ${[selectedCountry.cca2, selectedCountry.cca3].filter(Boolean).join(' / ')}` : ''}
                      </div>
                      <h3>
                        {selectedCountry.flag ? `${selectedCountry.flag} ` : ''}
                        {selectedCountry.name_common}
                      </h3>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted, #596273)' }}>
                        {selectedCountry.name_official}
                      </div>
                    </div>

                    <div className="viz-stat-row">
                      <div className="viz-stat-box">
                        <span>Capital</span>
                        <strong style={{ fontFamily: 'inherit', fontSize: '14px' }}>
                          {selectedCountry.capital || '—'}
                        </strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>UN Status</span>
                        <strong style={{ fontFamily: 'inherit', fontSize: '14px' }}>
                          {selectedCountry.un_status || '—'}
                        </strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Area</span>
                        <strong>
                          {selectedCountry.area_km2 !== null
                            ? `${formatNumber(selectedCountry.area_km2)} km²`
                            : '—'}
                        </strong>
                      </div>
                      <div className="viz-stat-box">
                        <span>Coordinates</span>
                        <strong style={{ fontSize: '13px' }}>
                          {selectedCountry.lat !== null && selectedCountry.lng !== null
                            ? `${selectedCountry.lat.toFixed(2)}°, ${selectedCountry.lng.toFixed(2)}°`
                            : '—'}
                        </strong>
                      </div>
                      {selectedCountry.population !== null && (
                        <div className="viz-stat-box">
                          <span>Population</span>
                          <strong>{formatNumber(selectedCountry.population)}</strong>
                        </div>
                      )}
                      {selectedCountry.landlocked !== null && (
                        <div className="viz-stat-box">
                          <span>Coastline</span>
                          <strong style={{ fontFamily: 'inherit', fontSize: '13px' }}>
                            {selectedCountry.landlocked ? 'Landlocked' : 'Coastline / island'}
                          </strong>
                        </div>
                      )}
                    </div>

                    {(selectedCountry.languagesText ||
                      selectedCountry.currenciesText ||
                      selectedCountry.borders?.length > 0) && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                        {selectedCountry.languagesText && (
                          <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted, #596273)', textTransform: 'uppercase', display: 'block' }}>
                              Languages
                            </span>
                            <span>{selectedCountry.languagesText}</span>
                          </div>
                        )}
                        {selectedCountry.currenciesText && (
                          <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted, #596273)', textTransform: 'uppercase', display: 'block' }}>
                              Currencies
                            </span>
                            <span>{selectedCountry.currenciesText}</span>
                          </div>
                        )}
                        {selectedCountry.borders?.length > 0 && (
                          <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted, #596273)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                              Bordering ISO Codes
                            </span>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                              {selectedCountry.borders.map(code => (
                                <button
                                  key={code}
                                  type="button"
                                  onClick={() => setSelectedCode(code)}
                                  style={{
                                    fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                                    fontSize: '11px',
                                    padding: '2px 6px',
                                    border: '1px solid var(--border-strong, #cbd2dc)',
                                    background: '#ffffff',
                                    borderRadius: '3px',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {code}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {selectedCountry.google_maps_url && (
                      <a
                        href={selectedCountry.google_maps_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline"
                        style={{ width: '100%', minHeight: '38px', fontSize: '13px' }}
                      >
                        Explore {selectedCountry.name_common} on Google Maps ↗
                      </a>
                    )}
                  </>
                ) : (
                  <div style={{ color: 'var(--text-muted, #596273)', fontSize: '14px' }}>
                    Select a country pin or directory entry to view details.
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
