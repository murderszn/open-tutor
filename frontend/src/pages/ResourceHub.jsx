import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resources } from '../data/content.js';
import Document, { contentUrl } from '../components/Document.jsx';
import ContentIcon, { isInteractiveDatasetResource } from '../components/ContentIcon.jsx';
import { stripTitleEmojis } from '../lib/displayTitle.js';
import { useClassroom } from '../state/Classroom.jsx';
import { EmptyState, PageHeader, Card, Button, Select } from '../components/AppUI.jsx';
import { isTeacherOnlyDocument, normalizeContentPath } from '../lib/documentNavigation.js';
import '../styles/catalog-library.css';

const VIEW_STORAGE_KEY = 'opentutor.library.view';

const SHELF_FILTERS = [
  { id: 'all', label: 'All Resources' },
  { id: 'interactive', label: 'Interactive Datasets' },
  { id: 'guides', label: 'Reference Guides' },
  { id: 'saved', label: 'Saved Bookmarks' },
];

const GRADE_BAND_FILTERS = [
  { id: 'All', label: 'All grade levels' },
  { id: 'elementary', label: 'Elementary (K–5)' },
  { id: 'middle', label: 'Middle School (6–8)' },
  { id: 'high', label: 'High School (9–12)' },
  { id: 'all-ages', label: 'Multi-Grade (K–12)' },
];

const SORT_OPTIONS = [
  { id: 'featured', label: 'Featured order' },
  { id: 'title-asc', label: 'Title (A–Z)' },
  { id: 'title-desc', label: 'Title (Z–A)' },
  { id: 'subject-asc', label: 'Subject (A–Z)' },
  { id: 'saved-first', label: 'Saved bookmarks first' },
];

function readSavedViewMode(key) {
  try {
    return localStorage.getItem(key) === 'list' ? 'list' : 'cards';
  } catch {
    return 'cards';
  }
}

function GridViewIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function ListViewIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}

function parseGradeRange(grades) {
  const raw = String(grades || 'K-12').trim().toUpperCase();
  if (!raw || raw === 'K-12') return [0, 12];
  const parts = raw.split('-').map(p => (p.trim() === 'K' ? 0 : Number(p.trim())));
  if (parts.length === 1 && Number.isFinite(parts[0])) return [parts[0], parts[0]];
  if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) return parts;
  return [0, 12];
}

function matchesGradeBand(grades, bandId) {
  if (bandId === 'All') return true;
  if (bandId === 'all-ages') return !grades || String(grades).toUpperCase() === 'K-12';
  const [min, max] = parseGradeRange(grades);
  if (bandId === 'elementary') return min <= 5 && max >= 0;
  if (bandId === 'middle') return min <= 8 && max >= 6;
  if (bandId === 'high') return min <= 12 && max >= 9;
  return true;
}

function resourceCanonicalKey(resource) {
  const raw = String(resource?.path || resource?.id || '').split('/').pop().toLowerCase();
  const extMatch = raw.match(/(\.[a-z0-9]+)$/);
  const ext = extMatch ? extMatch[1] : '';
  const stem = (ext ? raw.slice(0, -ext.length) : raw).replace(/[^a-z0-9]/g, '');
  return `${stem}${ext}`;
}

function resourceQualityScore(resource) {
  const path = String(resource?.path || '');
  const title = String(resource?.title || '');
  let score = 0;
  if (!resource?.studentId) score += 4;
  if (path.startsWith('resources/')) score += 2;
  if (!/\.(csv|json|md)$/i.test(title)) score += 1;
  return score;
}

function deduplicateResources(list) {
  const byKey = new Map();
  for (const item of list) {
    const key = resourceCanonicalKey(item);
    if (!key) continue;
    const prev = byKey.get(key);
    if (!prev || resourceQualityScore(item) > resourceQualityScore(prev)) {
      byKey.set(key, item);
    }
  }
  return Array.from(byKey.values());
}

function formatGradeBand(grades) {
  if (!grades) return '';
  if (grades === 'K') return 'Kindergarten';
  if (/^\d+$/.test(grades)) return `Grade ${grades}`;
  return `Grades ${grades}`;
}

export default function ResourceHub() {
  const { data, student, dispatch } = useClassroom();
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('All');
  const [gradeBandFilter, setGradeBandFilter] = useState('All');
  const [shelfFilter, setShelfFilter] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState(() => readSavedViewMode(VIEW_STORAGE_KEY));

  function changeViewMode(nextMode) {
    setViewMode(nextMode);
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, nextMode);
    } catch {
      // ignore storage failure
    }
  }

  const normalizedQuery = query.trim().toLowerCase();
  const visibleResources = useMemo(() => (
    deduplicateResources(
      resources.filter(
        r => !r.studentId || r.studentId === student?.id || r.studentId === `learning-center-${student?.nickname.toLowerCase()}`,
      ),
    ).map(r => ({ ...r, displayTitle: stripTitleEmojis(r.title) }))
  ), [student]);

  const availableSubjects = useMemo(
    () => ['All', ...new Set(visibleResources.map(r => r.subject).sort((a, b) => a.localeCompare(b)))],
    [visibleResources],
  );

  const baseResults = useMemo(() => (
    visibleResources.filter(r => (
      (subject === 'All' || r.subject === subject) &&
      matchesGradeBand(r.grades, gradeBandFilter) &&
      (!normalizedQuery || `${r.displayTitle} ${r.summary} ${r.subject}`.toLowerCase().includes(normalizedQuery))
    ))
  ), [gradeBandFilter, normalizedQuery, subject, visibleResources]);

  const counts = useMemo(() => ({
    all: baseResults.length,
    interactive: baseResults.filter(r => isInteractiveDatasetResource(r)).length,
    guides: baseResults.filter(r => r.type !== 'dataset').length,
    saved: baseResults.filter(r => data.bookmarks.includes(r.path)).length,
  }), [baseResults, data.bookmarks]);

  const results = useMemo(() => {
    const filtered = baseResults.filter(r => {
      if (shelfFilter === 'interactive') return isInteractiveDatasetResource(r);
      if (shelfFilter === 'guides') return r.type !== 'dataset';
      if (shelfFilter === 'saved') return data.bookmarks.includes(r.path);
      return true;
    });

    if (sortBy === 'featured') return filtered;
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === 'title-asc') return a.displayTitle.localeCompare(b.displayTitle);
      if (sortBy === 'title-desc') return b.displayTitle.localeCompare(a.displayTitle);
      if (sortBy === 'subject-asc') return a.subject.localeCompare(b.subject) || a.displayTitle.localeCompare(b.displayTitle);
      if (sortBy === 'saved-first') {
        const aSaved = data.bookmarks.includes(a.path) ? 0 : 1;
        const bSaved = data.bookmarks.includes(b.path) ? 0 : 1;
        return aSaved - bSaved || a.displayTitle.localeCompare(b.displayTitle);
      }
      return 0;
    });
    return sorted;
  }, [baseResults, data.bookmarks, shelfFilter, sortBy]);

  const interactiveResults = results.filter(r => isInteractiveDatasetResource(r));
  const guideResults = results.filter(r => !isInteractiveDatasetResource(r));
  const showSplitShelves = shelfFilter === 'all' && sortBy === 'featured' && interactiveResults.length > 0;

  const hasActiveFilters = Boolean(
    query.trim() ||
    subject !== 'All' ||
    gradeBandFilter !== 'All' ||
    shelfFilter !== 'all' ||
    sortBy !== 'featured',
  );

  function resetFilters() {
    setQuery('');
    setSubject('All');
    setGradeBandFilter('All');
    setShelfFilter('all');
    setSortBy('featured');
  }

  function renderResourceCard(r, isInteractiveCard = false) {
    const isBookmarked = data.bookmarks.includes(r.path);
    const gradeBand = formatGradeBand(r.grades);
    const docUrl = `/document?path=${encodeURIComponent(r.path)}`;
    const cardClass = isInteractiveCard ? 'library-explorer-card' : 'library-shelf-card';
    const metaLabel = gradeBand ? `${r.subject} · ${gradeBand}` : r.subject;

    return (
      <article className={cardClass} key={r.id}>
        <div className="library-card-head">
          <span className="icon-tile icon-tile-library">
            <ContentIcon item={r} size={20} />
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="library-card-meta">
              <span className="subject-tag">{metaLabel}</span>
            </div>
            <Link to={docUrl}>
              <h3>{r.displayTitle}</h3>
            </Link>
          </div>
        </div>

        <p className="library-card-summary">
          {r.summary.replace(/[*_>]/g, '')}
        </p>

        <div className="library-card-footer">
          <Link to={docUrl}>
            {isInteractiveCard ? 'Launch explorer →' : 'Read guide →'}
          </Link>
          <button
            type="button"
            className="bookmark-button"
            aria-label={`${isBookmarked ? 'Unsave' : 'Save'} ${r.displayTitle}`}
            aria-pressed={isBookmarked}
            onClick={() => dispatch({ type: 'bookmark', path: r.path })}
          >
            {isBookmarked ? 'Saved ✓' : 'Save ＋'}
          </button>
        </div>
      </article>
    );
  }

  function renderResourceRow(r, isInteractiveItem = false) {
    const isBookmarked = data.bookmarks.includes(r.path);
    const gradeBand = formatGradeBand(r.grades);
    const docUrl = `/document?path=${encodeURIComponent(r.path)}`;
    const metaLabel = gradeBand ? `${r.subject} · ${gradeBand}` : r.subject;

    return (
      <div className="library-list-row" key={r.id}>
        <span className="icon-tile icon-tile-library">
          <ContentIcon item={r} size={18} />
        </span>
        <div className="list-row-main">
          <Link to={docUrl} style={{ textDecoration: 'none' }}>
            <h3 className="list-row-title">{r.displayTitle}</h3>
          </Link>
          <p className="list-row-summary">{r.summary.replace(/[*_>]/g, '')}</p>
        </div>
        <span className="list-row-meta">{metaLabel}</span>
        <button
          type="button"
          className="bookmark-button"
          aria-label={`${isBookmarked ? 'Unsave' : 'Save'} ${r.displayTitle}`}
          aria-pressed={isBookmarked}
          onClick={() => dispatch({ type: 'bookmark', path: r.path })}
        >
          {isBookmarked ? 'Saved ✓' : 'Save ＋'}
        </button>
        <Link to={docUrl} className="list-row-cta">
          {isInteractiveItem ? 'Launch explorer →' : 'Read guide →'}
        </Link>
      </div>
    );
  }

  return (
    <div className="page-stack library-page">
      <PageHeader
        title="Reference Library"
        description="Interactive explorers, data tables, and offline guides to look things up anytime — nothing to turn in."
      />

      <section className="catalog-controls" aria-label="Library filters and view options">
        <div className="filter-panel-top">
          <label className="search-field">
            Search resources
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search explorers, guides, or topics…"
            />
          </label>
          <div className="view-toggle-wrap">
            <span>View</span>
            <div className="view-mode-toggle" role="group" aria-label="Library view mode">
              <button
                type="button"
                className={`view-mode-btn${viewMode === 'cards' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'cards'}
                onClick={() => changeViewMode('cards')}
              >
                <GridViewIcon />
                <span>Cards</span>
              </button>
              <button
                type="button"
                className={`view-mode-btn${viewMode === 'list' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'list'}
                onClick={() => changeViewMode('list')}
              >
                <ListViewIcon />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        <div className="filter-select-row is-3col">
          <label>
            Subject
            <Select value={subject} onChange={e => setSubject(e.target.value)}>
              {availableSubjects.map(s => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </label>
          <label>
            Grade level
            <Select value={gradeBandFilter} onChange={e => setGradeBandFilter(e.target.value)}>
              {GRADE_BAND_FILTERS.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </Select>
          </label>
          <label>
            Sort by
            <Select value={sortBy} onChange={e => setSortBy(e.target.value)}>
              {SORT_OPTIONS.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </Select>
          </label>
        </div>

        <div className="subject-chip-row" role="group" aria-label="Filter library shelf by type">
          {SHELF_FILTERS.map(pill => {
            const active = shelfFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                className={`subject-chip${active ? ' active' : ''}`}
                aria-pressed={active}
                onClick={() => setShelfFilter(pill.id)}
              >
                <span>{pill.label}</span>
                <span style={{ opacity: 0.78 }}>({counts[pill.id]})</span>
              </button>
            );
          })}
        </div>

        <div className="filter-panel-footer">
          <p className="muted" style={{ margin: 0 }}>{results.length} resources on the shelf</p>
          {hasActiveFilters && (
            <button type="button" className="filter-reset-btn" onClick={resetFilters}>
              Reset filters
            </button>
          )}
        </div>
      </section>

      {!results.length ? (
        <EmptyState
          title="No resources match yet"
          description={
            shelfFilter === 'saved'
              ? 'Save a guide or interactive explorer using its bookmark button, or switch back to All Resources.'
              : 'Try another keyword, format filter, or clear the subject filter.'
          }
        />
      ) : showSplitShelves ? (
        <>
          <section className="library-interactive-shelf" aria-label="Interactive Explorers and Datasets">
            <div className="library-shelf-header">
              <h2>Interactive Explorers &amp; Visual Datasets</h2>
              <p>Click any dataset to explore interactive charts, timelines, maps, and sortable tables.</p>
            </div>
            {viewMode === 'list' ? (
              <div className="library-list">
                {interactiveResults.map(r => renderResourceRow(r, true))}
              </div>
            ) : (
              <div className="library-interactive-grid">
                {interactiveResults.map(r => renderResourceCard(r, true))}
              </div>
            )}
          </section>

          {guideResults.length > 0 && (
            <section className="page-stack" aria-label="Reference Guides">
              <div className="library-shelf-header">
                <h2>Reference Guides &amp; Study Shelf ({guideResults.length})</h2>
                <p>Self-contained reading guides paired with worked examples and quick concept checks.</p>
              </div>
              {viewMode === 'list' ? (
                <div className="library-list">
                  {guideResults.map(r => renderResourceRow(r, false))}
                </div>
              ) : (
                <div className="library-guides-grid">
                  {guideResults.map(r => renderResourceCard(r, false))}
                </div>
              )}
            </section>
          )}
        </>
      ) : viewMode === 'list' ? (
        <div className="library-list">
          {results.map(r => renderResourceRow(r, isInteractiveDatasetResource(r)))}
        </div>
      ) : (
        <div className={shelfFilter === 'interactive' ? 'library-interactive-grid' : 'library-guides-grid'}>
          {results.map(r => renderResourceCard(r, isInteractiveDatasetResource(r)))}
        </div>
      )}
    </div>
  );
}

export function ResourceReader() {
  const { data } = useClassroom();
  const [params] = useSearchParams();
  const path = params.get('path') || '';
  const safePath = normalizeContentPath(path);
  const resource = resources.find(r => r.path === path);
  const teacherOnly = isTeacherOnlyDocument(safePath || path);
  const canDownload = safePath && !(data.session?.role === 'student' && teacherOnly);
  const readerItem = resource || { title: safePath, path: safePath, type: safePath.endsWith('.csv') || safePath.endsWith('.json') ? 'dataset' : 'guide' };

  return (
    <div className="page-stack library-page">
      <Link className="back-link" to="/library">← Reference Library</Link>
      <PageHeader
        eyebrow={resource ? resource.subject : 'Reference Library / Reading room'}
        title={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
            <span className="icon-tile icon-tile-library">
              <ContentIcon item={readerItem} size={20} />
            </span>
            <span>{stripTitleEmojis(resource?.title) || 'Teaching library'}</span>
          </span>
        }
        actions={
          <div className="button-row">
            <Button variant="secondary" onClick={() => window.print()}>Print</Button>
            {canDownload && <Button variant="ghost" href={contentUrl(safePath)} download>Download source</Button>}
          </div>
        }
      />
      <Card as="section" className="reading-panel">
        <Document path={path} />
      </Card>
    </div>
  );
}
