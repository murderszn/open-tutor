import { useMemo, useState } from 'react';
import { parseCsvObjects, toNum } from '../../lib/datasetParser.js';
import GenericDataTable from './GenericDataTable.jsx';

const PLANET_COLORS = {
  Mercury: '#a8a29e',
  Venus: '#facc15',
  Earth: '#3b82f6',
  Mars: '#ef4444',
  Jupiter: '#f97316',
  Saturn: '#eab308',
  Uranus: '#22d3ee',
  Neptune: '#6366f1',
};

const METRICS = [
  { key: 'equatorial_diameter_km', label: 'Diameter (km)' },
  { key: 'distance_from_sun_million_km', label: 'Distance (M km)' },
  { key: 'orbital_period_days', label: 'Orbital Year (days)' },
  { key: 'surface_gravity_m_s2', label: 'Gravity (m/s²)' },
  { key: 'known_moons', label: 'Known Moons' },
];

const ORBIT_X = [108, 174, 244, 316, 424, 548, 666, 756];

export default function SolarSystemExplorer({ rawBody }) {
  const { headers, rows } = useMemo(() => parseCsvObjects(rawBody), [rawBody]);
  const planets = useMemo(
    () => rows.map((r, idx) => ({
      ...r,
      order: toNum(r.planet_order_from_sun) || idx + 1,
      diameter: toNum(r.equatorial_diameter_km) || 5000,
      distance: toNum(r.distance_from_sun_million_km) || 0,
      period: toNum(r.orbital_period_days) || 0,
      gravity: toNum(r.surface_gravity_m_s2) || 9.81,
      moons: toNum(r.known_moons) || 0,
      color: PLANET_COLORS[r.name] || '#94a3b8',
    })),
    [rows]
  );

  const [view, setView] = useState('explorer');
  const [selectedName, setSelectedName] = useState('Earth');
  const [metric, setMetric] = useState('equatorial_diameter_km');
  const [earthWeight, setEarthWeight] = useState(100);

  const selected = planets.find(p => p.name === selectedName) || planets[0] || null;
  const maxMetric = Math.max(1, ...planets.map(p => toNum(p[metric]) || 0));

  return (
    <section className="viz-shell">
      <div className="viz-header-bar">
        <div>
          <h2>Solar System Planets Explorer</h2>
          <p>{planets.length} planets · click any planet in orbit to inspect size, gravity, moons, and your weight there</p>
        </div>
        <div className="viz-tab-group" role="tablist" aria-label="Solar system views">
          <button type="button" className={`viz-tab ${view === 'explorer' ? 'active' : ''}`} onClick={() => setView('explorer')}>
            Orbit Explorer
          </button>
          <button type="button" className={`viz-tab ${view === 'table' ? 'active' : ''}`} onClick={() => setView('table')}>
            Sortable Table
          </button>
          <button type="button" className={`viz-tab ${view === 'raw' ? 'active' : ''}`} onClick={() => setView('raw')}>
            Raw CSV
          </button>
        </div>
      </div>

      {view === 'table' ? (
        <GenericDataTable
          headers={headers}
          rows={rows}
          embedded
          selectedKey={selected?.planet_order_from_sun}
          onSelectRow={r => r.name && setSelectedName(r.name)}
        />
      ) : view === 'raw' ? (
        <div className="viz-body"><pre className="document-data">{rawBody}</pre></div>
      ) : (
        <div className="viz-body">
          <div className="solar-stage">
            <svg viewBox="0 0 820 210" width="820" height="210" role="img" aria-label="Solar system clickable orbital diagram">
              <defs>
                <radialGradient id="otSunGrad" cx="30%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="65%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#b45309" />
                </radialGradient>
              </defs>
              <circle cx="-22" cy="105" r="78" fill="url(#otSunGrad)" />
              <text x="14" y="34" fill="#fde047" fontSize="11" fontWeight="700">Sun</text>
              {planets.map((p, idx) => {
                const x = ORBIT_X[idx] ?? (110 + idx * 90);
                const r = Math.max(7, Math.min(28, 6 + Math.log10(p.diameter / 3000) * 12));
                const isSel = selected?.name === p.name;
                const labelY = idx % 2 === 0 ? 105 - r - 14 : 105 + r + 22;
                return (
                  <g key={p.name} onClick={() => setSelectedName(p.name)} style={{ cursor: 'pointer' }}>
                    <line x1={x} y1={24} x2={x} y2={186} stroke="rgba(148,163,184,0.18)" strokeDasharray="3,4" />
                    {isSel && <circle cx={x} cy={105} r={r + 6} fill="none" stroke="#b2f522" strokeWidth="2.2" />}
                    {p.name === 'Saturn' && (
                      <ellipse cx={x} cy={105} rx={r + 12} ry={6} fill="none" stroke="#fde68a" strokeWidth="2.4" opacity="0.85" />
                    )}
                    <circle cx={x} cy={105} r={r} fill={p.color} stroke="#ffffff" strokeWidth={isSel ? '1.5' : '0.6'} />
                    <text
                      x={x}
                      y={labelY}
                      textAnchor="middle"
                      fill={isSel ? '#b2f522' : '#e2e8f0'}
                      fontSize="11.5"
                      fontWeight={isSel ? '700' : '500'}
                    >
                      {p.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {selected && (
            <div className="viz-split">
              <div className="viz-inspector">
                <div className="subject-tag">
                  Planet #{selected.order} from Sun · {selected.order <= 4 ? 'Rocky Inner Planet' : 'Gas / Ice Giant'}
                </div>
                <h3>{selected.name}</h3>
                <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.6 }}>{selected.fact}</p>
                <div className="viz-stat-row">
                  <div className="viz-stat-box"><span>Diameter</span><strong>{selected.diameter.toLocaleString()} km</strong></div>
                  <div className="viz-stat-box"><span>Sun Distance</span><strong>{selected.distance} M km</strong></div>
                  <div className="viz-stat-box"><span>Orbital Year</span><strong>{selected.period.toLocaleString()} d</strong></div>
                  <div className="viz-stat-box"><span>Gravity</span><strong>{selected.gravity} m/s²</strong></div>
                  <div className="viz-stat-box"><span>Known Moons</span><strong>{selected.moons}</strong></div>
                </div>
              </div>

              <div className="viz-inspector" style={{ borderLeftColor: '#2146e0' }}>
                <div className="subject-tag">Gravity Calculator</div>
                <h3>Your Weight on {selected.name}</h3>
                <label style={{ fontSize: '13px', fontWeight: 600 }}>
                  Earth weight: <strong>{earthWeight} lbs</strong>
                  <input
                    type="range"
                    min="30"
                    max="250"
                    value={earthWeight}
                    onChange={e => setEarthWeight(Number(e.target.value))}
                    aria-label="Earth weight in pounds"
                    style={{ width: '100%', marginTop: '6px' }}
                  />
                </label>
                <div className="viz-stat-box">
                  <span>On {selected.name} ({selected.gravity} m/s²)</span>
                  <strong style={{ fontSize: '24px', color: '#0f766e' }}>
                    {((earthWeight * selected.gravity) / 9.81).toFixed(1)} lbs
                  </strong>
                </div>
              </div>
            </div>
          )}

          <div className="viz-inspector" style={{ background: '#ffffff' }}>
            <div className="viz-toolbar" style={{ padding: 0, borderBottom: 'none', background: 'transparent' }}>
              <strong>Compare Planets</strong>
              <div className="viz-pill-group">
                {METRICS.map(m => (
                  <button
                    key={m.key}
                    type="button"
                    className={`viz-pill ${metric === m.key ? 'active' : ''}`}
                    onClick={() => setMetric(m.key)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {planets.map(p => {
                const val = toNum(p[metric]) || 0;
                const pct = Math.max(2, Math.round((val / maxMetric) * 100));
                return (
                  <button
                    key={p.name}
                    type="button"
                    className={`pres-row ${selected?.name === p.name ? 'active' : ''}`}
                    onClick={() => setSelectedName(p.name)}
                    style={{ gridTemplateColumns: '110px 1fr 90px' }}
                  >
                    <span style={{ fontWeight: 700, fontSize: '13px' }}>{p.name}</span>
                    <span className="pres-duration-track">
                      <span className="pres-duration-bar" style={{ left: 0, width: `${pct}%`, background: p.color }} />
                    </span>
                    <span className="pres-row-years" style={{ textAlign: 'right' }}>{val.toLocaleString()}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
