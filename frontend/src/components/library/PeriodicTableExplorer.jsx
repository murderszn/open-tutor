import { useMemo, useState } from 'react';
import { parseCsvObjects, toNum } from '../../lib/datasetParser.js';
import GenericDataTable from './GenericDataTable.jsx';

const SHELL_CAPS = [2, 8, 18, 32, 32, 18, 8];

function slugCategory(cat) {
  const s = String(cat || 'unknown').toLowerCase().trim();
  if (s === 'alkali metal') return 'alkali-metal';
  if (s === 'alkaline earth metal') return 'alkaline-earth';
  if (s === 'transition metal') return 'transition-metal';
  if (s === 'post-transition metal') return 'post-transition';
  if (s === 'metalloid') return 'metalloid';
  if (s === 'nonmetal') return 'nonmetal';
  if (s === 'halogen') return 'halogen';
  if (s === 'noble gas') return 'noble-gas';
  if (s === 'lanthanide') return 'lanthanide';
  if (s === 'actinide') return 'actinide';
  return 'unknown';
}

function computeShells(electrons) {
  let rem = Math.max(0, Math.round(electrons || 0));
  const shells = [];
  for (const cap of SHELL_CAPS) {
    if (rem <= 0) break;
    const take = Math.min(rem, cap);
    shells.push(take);
    rem -= take;
  }
  return shells;
}

function BohrAtomSvg({ electrons, symbol }) {
  const shells = computeShells(electrons);
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 76;
  const minR = 24;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="160" height="160" role="img" aria-label={`Electron shell model for ${symbol}`}>
      <circle cx={cx} cy={cy} r={14} fill="#0f766e" />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700">
        {symbol}
      </text>
      {shells.map((count, sIdx) => {
        const r = shells.length === 1 ? 42 : minR + ((maxR - minR) * (sIdx + 1)) / shells.length;
        const dots = [];
        for (let k = 0; k < count; k += 1) {
          const angle = (2 * Math.PI * k) / count - Math.PI / 2;
          dots.push(
            <circle
              key={k}
              cx={cx + r * Math.cos(angle)}
              cy={cy + r * Math.sin(angle)}
              r={2.8}
              fill="#2146e0"
            />
          );
        }
        return (
          <g key={sIdx}>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
            {dots}
          </g>
        );
      })}
    </svg>
  );
}

export default function PeriodicTableExplorer({ rawBody }) {
  const { headers, rows } = useMemo(() => parseCsvObjects(rawBody), [rawBody]);
  const elements = useMemo(
    () => rows.map(r => ({
      ...r,
      z: toNum(r.atomic_number) || 0,
      p: toNum(r.period) || 1,
      g: toNum(r.group) || 1,
      electrons: toNum(r.electrons_neutral) || toNum(r.atomic_number) || 1,
      catSlug: slugCategory(r.category),
    })),
    [rows]
  );

  const categories = useMemo(
    () => ['All', ...new Set(elements.map(e => e.category).filter(Boolean))],
    [elements]
  );

  const [view, setView] = useState('table-grid');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [selectedZ, setSelectedZ] = useState(6);

  const selected = elements.find(e => e.z === selectedZ) || elements[0] || null;
  const q = query.trim().toLowerCase();

  function matches(el) {
    if (category !== 'All' && el.category !== category) return false;
    if (stateFilter !== 'All' && (el.state_at_room_temp || '').toLowerCase() !== stateFilter) return false;
    if (q) {
      const hit =
        String(el.z) === q ||
        (el.symbol || '').toLowerCase().includes(q) ||
        (el.name || '').toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  }

  const mainGridElements = elements.filter(e => !(e.z >= 57 && e.z <= 71) && !(e.z >= 89 && e.z <= 103));
  const lanthanides = elements.filter(e => e.z >= 57 && e.z <= 71);
  const actinides = elements.filter(e => e.z >= 89 && e.z <= 103);

  return (
    <section className="viz-shell">
      <div className="viz-header-bar">
        <div>
          <h2>Periodic Table of the Elements</h2>
          <p>{elements.length} elements · click any tile to inspect its electron shells, group, block, and facts</p>
        </div>
        <div className="viz-tab-group" role="tablist" aria-label="Periodic table views">
          <button type="button" className={`viz-tab ${view === 'table-grid' ? 'active' : ''}`} onClick={() => setView('table-grid')}>
            Periodic Table
          </button>
          <button type="button" className={`viz-tab ${view === 'data-table' ? 'active' : ''}`} onClick={() => setView('data-table')}>
            Sortable Table
          </button>
          <button type="button" className={`viz-tab ${view === 'raw' ? 'active' : ''}`} onClick={() => setView('raw')}>
            Raw CSV
          </button>
        </div>
      </div>

      {view === 'data-table' ? (
        <GenericDataTable
          headers={headers}
          rows={rows}
          embedded
          selectedKey={selected?.atomic_number}
          onSelectRow={row => {
            const z = toNum(row.atomic_number);
            if (z) setSelectedZ(z);
          }}
        />
      ) : view === 'raw' ? (
        <div className="viz-body">
          <pre className="document-data">{rawBody}</pre>
        </div>
      ) : (
        <>
          <div className="viz-toolbar">
            <div className="viz-toolbar-group">
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search element, symbol, or Z…"
                aria-label="Search elements"
              />
              <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by element category">
                {categories.map(cat => <option key={cat} value={cat}>{cat === 'All' ? 'All categories' : cat}</option>)}
              </select>
            </div>
            <div className="viz-pill-group" role="group" aria-label="Filter by room-temperature state">
              {['All', 'solid', 'liquid', 'gas'].map(st => (
                <button
                  key={st}
                  type="button"
                  className={`viz-pill ${stateFilter === st ? 'active' : ''}`}
                  onClick={() => setStateFilter(st)}
                >
                  {st === 'All' ? 'All states' : st}
                </button>
              ))}
            </div>
          </div>

          <div className="viz-body">
            {selected && (
              <div className="viz-inspector">
                <div className="viz-split" style={{ alignItems: 'center' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="subject-tag">
                      Element #{selected.atomic_number} · {selected.category} · {selected.state_at_room_temp} · {selected.block}-block
                    </div>
                    <h3>{selected.name} ({selected.symbol})</h3>
                    <p style={{ margin: 0, fontSize: '13.5px', lineHeight: 1.6 }}>{selected.fact}</p>
                    <div className="viz-stat-row">
                      <div className="viz-stat-box"><span>Atomic # (Protons)</span><strong>{selected.protons}</strong></div>
                      <div className="viz-stat-box"><span>Period · Group</span><strong>P{selected.period} · G{selected.group}</strong></div>
                      <div className="viz-stat-box"><span>Electron Shells</span><strong>{computeShells(selected.electrons).join('–')}</strong></div>
                    </div>
                    {selected.google_search_url && (
                      <div>
                        <a href={selected.google_search_url} target="_blank" rel="noopener noreferrer" className="library-card-link">
                          Look up {selected.name} references ↗
                        </a>
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                    <BohrAtomSvg electrons={selected.electrons} symbol={selected.symbol} />
                    <span className="muted" style={{ fontSize: '11.5px' }}>Neutral atom shell diagram ({selected.electrons}e⁻)</span>
                  </div>
                </div>
              </div>
            )}

            <div className="ptable-legend">
              {categories.filter(c => c !== 'All').map(cat => {
                const slug = slugCategory(cat);
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`viz-pill pt-cat-${slug} ${active ? 'active' : ''}`}
                    style={!active ? { background: 'var(--pt-bg)', borderColor: 'var(--pt-border)', color: 'var(--pt-ink)' } : undefined}
                    onClick={() => setCategory(active ? 'All' : cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="ptable-scroll">
              <div className="ptable-grid" role="grid" aria-label="Periodic table elements 1 to 118">
                {mainGridElements.map(el => {
                  const dim = !matches(el);
                  return (
                    <button
                      key={el.z}
                      type="button"
                      data-category={el.catSlug}
                      aria-pressed={selected?.z === el.z}
                      className={`ptable-tile ${selected?.z === el.z ? 'active' : ''} ${dim ? 'is-dimmed' : ''}`}
                      style={{ gridRow: el.p, gridColumn: el.g }}
                      onClick={() => setSelectedZ(el.z)}
                      title={`${el.z} ${el.name} (${el.category})`}
                    >
                      <span className="ptable-num">{el.atomic_number}</span>
                      <span className="ptable-sym">{el.symbol}</span>
                      <span className="ptable-name">{el.name}</span>
                    </button>
                  );
                })}
                <div className="ptable-tile" data-category="lanthanide" style={{ gridRow: 6, gridColumn: 3, cursor: 'default', justifyContent: 'center', alignItems: 'center' }}>
                  <span className="ptable-num">57–71</span>
                  <span className="ptable-name">La–Lu</span>
                </div>
                <div className="ptable-tile" data-category="actinide" style={{ gridRow: 7, gridColumn: 3, cursor: 'default', justifyContent: 'center', alignItems: 'center' }}>
                  <span className="ptable-num">89–103</span>
                  <span className="ptable-name">Ac–Lr</span>
                </div>
              </div>

              <div className="ptable-fblock" aria-label="Lanthanides and Actinides">
                {lanthanides.map((el, idx) => (
                  <button
                    key={el.z}
                    type="button"
                    data-category={el.catSlug}
                    aria-pressed={selected?.z === el.z}
                    className={`ptable-tile ${selected?.z === el.z ? 'active' : ''} ${!matches(el) ? 'is-dimmed' : ''}`}
                    style={{ gridRow: 1, gridColumn: 4 + idx }}
                    onClick={() => setSelectedZ(el.z)}
                  >
                    <span className="ptable-num">{el.atomic_number}</span>
                    <span className="ptable-sym">{el.symbol}</span>
                    <span className="ptable-name">{el.name}</span>
                  </button>
                ))}
                {actinides.map((el, idx) => (
                  <button
                    key={el.z}
                    type="button"
                    data-category={el.catSlug}
                    aria-pressed={selected?.z === el.z}
                    className={`ptable-tile ${selected?.z === el.z ? 'active' : ''} ${!matches(el) ? 'is-dimmed' : ''}`}
                    style={{ gridRow: 2, gridColumn: 4 + idx }}
                    onClick={() => setSelectedZ(el.z)}
                  >
                    <span className="ptable-num">{el.atomic_number}</span>
                    <span className="ptable-sym">{el.symbol}</span>
                    <span className="ptable-name">{el.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
