import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { catalog as allAssignments } from '../data/content.js';
import Document from '../components/Document.jsx';
import ContentIcon from '../components/ContentIcon.jsx';
import { useClassroom } from '../state/Classroom.jsx';
import { getClassroomSettings, K12_GRADES } from '../state/preferences.js';
import { currentWeek } from '../lib/scheduleDates.js';
import { stripTitleEmojis } from '../lib/displayTitle.js';
import { newId } from '../state/model.js';
import { EmptyState, LearnerSelect, PageHeader, Button, Card, Select } from '../components/AppUI.jsx';
import '../styles/catalog-library.css';

const catalog = allAssignments.filter(assignment => !assignment.grade || K12_GRADES.includes(assignment.grade));
const VIEW_STORAGE_KEY = 'opentutor.assignments.view';

const SORT_OPTIONS = [
  { id: 'default', label: 'Recommended order' },
  { id: 'title-asc', label: 'Title (A–Z)' },
  { id: 'title-desc', label: 'Title (Z–A)' },
  { id: 'grade-asc', label: 'Grade (K–12)' },
  { id: 'grade-desc', label: 'Grade (12–K)' },
  { id: 'subject-asc', label: 'Subject (A–Z)' },
];

function readSavedViewMode(key) {
  try {
    return localStorage.getItem(key) === 'list' ? 'list' : 'cards';
  } catch {
    return 'cards';
  }
}

function gradeSortValue(grade) {
  if (!grade) return 99;
  if (grade === 'K') return 0;
  const num = Number(grade);
  return Number.isFinite(num) ? num : 98;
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

export function AssignButton({ assignment }) {
  const { student, data, dispatch } = useClassroom();
  const isStudent = data.session?.role === 'student';
  const thisMonday = currentWeek().slice(8);
  const [week, setWeek] = useState('Week 1');
  const [date, setDate] = useState(thisMonday);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  if (!student) return <Button variant="primary" to="/onboarding">Add a learner to assign this</Button>;
  if (assignment.studentId && assignment.studentId !== student.id && assignment.studentId !== `learning-center-${student.nickname.toLowerCase()}`) {
    return <p className="notice">This is another learner’s imported material. Choose their profile to assign it.</p>;
  }
  if ((assignment.grade && assignment.grade !== student.grade) || (isStudent && assignment.grade !== student.grade)) {
    return <p className="notice">Choose a lesson from your grade track to add it to your plan.</p>;
  }
  const selectedWeek = isStudent && date ? currentWeek(new Date(`${date}T12:00:00`)) : week.trim();
  const duplicate = isStudent && data.tasks.some(task => task.studentId === student.id && task.assignmentId === assignment.id && task.week === selectedWeek);
  const cleanTitle = stripTitleEmojis(assignment.title);

  function add() {
    const due = isStudent ? selectedWeek.slice(8) : '';
    const task = {
      id: newId(),
      studentId: student.id,
      assignmentId: assignment.id,
      title: cleanTitle,
      subject: assignment.subject,
      week: selectedWeek,
      status: 'Pending',
      minutes: getClassroomSettings(data).defaultTaskMinutes,
      due,
      ...(isStudent ? { source: { selfSelected: true } } : {}),
    };
    if (dispatch({ type: 'assign', grade: assignment.grade, task })) {
      setSaved(true);
      setError('');
    } else {
      setError('Could not add this lesson. Check the classroom storage message and try again.');
    }
  }

  return (
    <div className="assignment-action">
      <div>
        <h3>{isStudent ? 'Choose your study week' : 'Make this part of the plan'}</h3>
        <p>
          {isStudent ? 'Add to your own plan' : `Assign to ${student.nickname}`} · {student.grade === 'K' ? 'Kindergarten' : `Grade ${student.grade}`}
        </p>
      </div>
      <div className="button-row">
        <label className="inline-field">
          {isStudent ? 'Date in your study week' : 'Week'}
          {isStudent ? (
            <input
              type="date"
              aria-label="Date in your study week"
              min={thisMonday}
              value={date}
              onChange={e => { setDate(e.target.value); setSaved(false); setError(''); }}
            />
          ) : (
            <input
              aria-label="Assignment week"
              value={week}
              onChange={e => { setWeek(e.target.value); setSaved(false); setError(''); }}
            />
          )}
        </label>
        <Button
          variant="primary"
          disabled={!selectedWeek || (isStudent && (!date || date < thisMonday)) || saved || duplicate}
          onClick={add}
        >
          {saved ? 'Added to schedule ✓' : duplicate ? 'Already in this week' : isStudent ? 'Add to my week' : 'Assign lesson'}
        </Button>
      </div>
      {isStudent && date && <p className="muted">{selectedWeek} · You can open the lesson as soon as you add it.</p>}
      {saved && (
        <p role="status">
          <Link to={isStudent ? '/student/today' : '/parent/schedule'}>
            {isStudent ? 'View my schedule →' : 'View schedule →'}
          </Link>
        </p>
      )}
      {error && <p className="notice" role="alert">{error}</p>}
    </div>
  );
}

export default function Catalog({ planning = false }) {
  const { student, data, dispatch } = useClassroom();
  const isStudent = data.session?.role === 'student';
  const defaultGrade = planning && student ? student.grade : 'All';
  const [gradeFilter, setGrade] = useState(defaultGrade);
  const grade = isStudent ? student?.grade : gradeFilter;
  const [subject, setSubject] = useState('All');
  const [kindFilter, setKindFilter] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  const [query, setQuery] = useState('');
  const [viewMode, setViewMode] = useState(() => readSavedViewMode(VIEW_STORAGE_KEY));
  const [limit, setLimit] = useState(24);

  function changeViewMode(nextMode) {
    setViewMode(nextMode);
    try {
      localStorage.setItem(VIEW_STORAGE_KEY, nextMode);
    } catch {
      // ignore storage failure
    }
  }

  const visibleCatalog = useMemo(() => (
    catalog
      .filter(a => !a.studentId || a.studentId === student?.id || a.studentId === `learning-center-${student?.nickname.toLowerCase()}`)
      .map(a => ({ ...a, displayTitle: stripTitleEmojis(a.title) }))
  ), [student]);

  const availableSubjects = useMemo(
    () => ['All', ...new Set(visibleCatalog.map(a => a.subject))],
    [visibleCatalog],
  );
  const availableKinds = useMemo(
    () => ['All', ...new Set(visibleCatalog.map(a => a.kind || 'Lesson').sort((a, b) => a.localeCompare(b)))],
    [visibleCatalog],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = visibleCatalog.filter(a => (
      (grade === 'All' || (grade === 'Shared' ? !a.grade : a.grade === grade)) &&
      (subject === 'All' || a.subject === subject) &&
      (kindFilter === 'All' || (a.kind || 'Lesson') === kindFilter) &&
      (!q || `${a.displayTitle} ${a.summary} ${a.subject} ${a.kind || ''}`.toLowerCase().includes(q))
    ));

    if (sortBy === 'default') return filtered;
    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === 'title-asc') return a.displayTitle.localeCompare(b.displayTitle);
      if (sortBy === 'title-desc') return b.displayTitle.localeCompare(a.displayTitle);
      if (sortBy === 'grade-asc') return gradeSortValue(a.grade) - gradeSortValue(b.grade) || a.displayTitle.localeCompare(b.displayTitle);
      if (sortBy === 'grade-desc') return gradeSortValue(b.grade) - gradeSortValue(a.grade) || a.displayTitle.localeCompare(b.displayTitle);
      if (sortBy === 'subject-asc') return a.subject.localeCompare(b.subject) || a.displayTitle.localeCompare(b.displayTitle);
      return 0;
    });
    return sorted;
  }, [grade, kindFilter, query, sortBy, subject, visibleCatalog]);

  const hasActiveFilters = Boolean(
    query.trim() ||
    subject !== 'All' ||
    kindFilter !== 'All' ||
    sortBy !== 'default' ||
    (!isStudent && gradeFilter !== defaultGrade),
  );

  function resetFilters() {
    setQuery('');
    setSubject('All');
    setKindFilter('All');
    setSortBy('default');
    if (!isStudent) setGrade(defaultGrade);
    setLimit(24);
  }

  return (
    <div className="page-stack assignments-page">
      <PageHeader
        eyebrow={planning ? 'Teaching / Curriculum Workbench' : 'Coursework / Assignable Lessons'}
        title={isStudent ? 'Study ahead' : planning ? 'Build the next chapter.' : 'Assignments & Lessons'}
        description={
          isStudent
            ? 'Pick a lesson, quiz, or lab in your grade track to add directly to your weekly schedule.'
            : 'Structured lessons, quizzes, and labs you can assign to a learner’s weekly plan.'
        }
        actions={<LearnerSelect />}
      />

      {planning && data.students?.length > 1 && (
        <div className="button-row" style={{ borderBottom: '1px solid var(--border-panel, #d6dce5)', paddingBottom: '12px' }}>
          {data.students.map(s => {
            const isSelected = s.id === student?.id;
            return (
              <Button
                key={s.id}
                type="button"
                variant={isSelected ? 'dark' : 'ghost'}
                onClick={() => {
                  dispatch({ type: 'select', id: s.id });
                  setGrade(s.grade);
                }}
              >
                <span>{s.nickname}</span>
                <small style={{ opacity: 0.8 }}>· Gr {s.grade}</small>
              </Button>
            );
          })}
        </div>
      )}

      <Card as="div">
        <div className="filter-panel-top">
          <label className="search-field">
            Search assignments
            <input
              type="search"
              placeholder="Search topics, skills, or projects…"
              value={query}
              onChange={e => { setQuery(e.target.value); setLimit(24); }}
            />
          </label>
          <div className="view-toggle-wrap">
            <span>View</span>
            <div className="view-mode-toggle" role="group" aria-label="Assignment view mode">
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

        <div className="filter-select-row">
          <label>
            Grade
            <Select value={grade} onChange={e => { setGrade(e.target.value); setLimit(24); }}>
              {(isStudent ? [student.grade] : ['All', 'Shared', ...K12_GRADES]).map(g => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All tracks' : g === 'Shared' ? 'Shared activities' : g === 'K' ? 'Kindergarten' : `Grade ${g}`}
                </option>
              ))}
            </Select>
          </label>
          <label>
            Subject
            <Select value={subject} onChange={e => { setSubject(e.target.value); setLimit(24); }}>
              {availableSubjects.map(s => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </label>
          <label>
            Type
            <Select value={kindFilter} onChange={e => { setKindFilter(e.target.value); setLimit(24); }}>
              {availableKinds.map(k => (
                <option key={k} value={k}>{k === 'All' ? 'All types' : k}</option>
              ))}
            </Select>
          </label>
          <label>
            Sort by
            <Select value={sortBy} onChange={e => { setSortBy(e.target.value); setLimit(24); }}>
              {SORT_OPTIONS.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </Select>
          </label>
        </div>

        <div className="subject-chip-row" role="group" aria-label="Quick filter by subject">
          {availableSubjects.map(s => {
            const active = subject === s;
            return (
              <button
                key={s}
                type="button"
                className={`subject-chip${active ? ' active' : ''}`}
                aria-pressed={active}
                onClick={() => { setSubject(s); setLimit(24); }}
              >
                {s === 'All' ? 'All subjects' : s}
              </button>
            );
          })}
        </div>

        <div className="filter-panel-footer">
          <p className="muted" style={{ margin: 0 }}>
            Showing {Math.min(limit, results.length)} of {results.length} assignable items
            {grade === 'Shared' ? ' · Educators decide whether a shared activity fits their learner.' : ''}
          </p>
          {hasActiveFilters && (
            <button type="button" className="filter-reset-btn" onClick={resetFilters}>
              Reset filters
            </button>
          )}
        </div>
      </Card>

      {results.length ? (
        <>
          {viewMode === 'list' ? (
            <div className="assignments-list">
              {results.slice(0, limit).map(a => {
                const gradeText = a.grade ? (a.grade === 'K' ? 'Kindergarten' : `Grade ${a.grade}`) : 'Shared';
                const metaLine = a.kind && a.kind !== 'Lesson'
                  ? `${a.subject} · ${gradeText} · ${a.kind}`
                  : `${a.subject} · ${gradeText}`;
                return (
                  <Link to={`/assignments/${a.id}`} className="assignment-list-row" key={a.id}>
                    <span className="icon-tile icon-tile-assignment">
                      <ContentIcon item={a} size={18} />
                    </span>
                    <div className="list-row-main">
                      <h2 className="list-row-title">{a.displayTitle}</h2>
                      <p className="list-row-summary">
                        {a.summary || 'Open the lesson for instructions, practice prompts, and deliverables.'}
                      </p>
                    </div>
                    <span className="list-row-meta">{metaLine}</span>
                    <span className="list-row-cta">{isStudent ? 'Add to week →' : 'View & assign →'}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="assignments-grid">
              {results.slice(0, limit).map(a => {
                const gradeText = a.grade ? (a.grade === 'K' ? 'Kindergarten' : `Grade ${a.grade}`) : 'Shared';
                const metaLine = a.kind && a.kind !== 'Lesson'
                  ? `${a.subject} · ${gradeText} · ${a.kind}`
                  : `${a.subject} · ${gradeText}`;
                return (
                  <Link to={`/assignments/${a.id}`} className="assignment-sheet-card" key={a.id}>
                    <div className="assignment-card-head">
                      <div className="assignment-card-title-row">
                        <span className="icon-tile icon-tile-assignment">
                          <ContentIcon item={a} size={20} />
                        </span>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <span className="subject-tag">{metaLine}</span>
                          <h2>{a.displayTitle}</h2>
                        </div>
                      </div>
                    </div>
                    <p className="assignment-card-summary">
                      {a.summary || 'Open the lesson for instructions, practice prompts, and deliverables.'}
                    </p>
                    <div className="assignment-sheet-footer">
                      <span className="assignment-sheet-cta">{isStudent ? 'Add to week →' : 'View & assign →'}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
          {results.length > limit && (
            <Button variant="secondary" className="self-center" onClick={() => setLimit(n => n + 24)}>
              Show more assignments ({results.length - limit} remaining)
            </Button>
          )}
        </>
      ) : (
        <EmptyState
          title="No lessons match yet"
          description="Try a different search, subject, type, or grade track."
        />
      )}
    </div>
  );
}

export function AssignmentDetail() {
  const { id } = useParams();
  const assignment = catalog.find(a => a.id === id);
  if (!assignment) {
    return (
      <EmptyState
        title="Assignment not found"
        description="This link may have changed. Pick a lesson from Assignments & Lessons."
        to="/browse"
        action="Browse assignments"
      />
    );
  }
  return (
    <div className="page-stack assignments-page">
      <Link className="back-link" to="/browse">← Assignments &amp; Lessons</Link>
      <PageHeader
        eyebrow={`${assignment.subject} / ${assignment.grade ? `Grade ${assignment.grade}` : 'Shared activity'}`}
        title={stripTitleEmojis(assignment.title)}
        actions={<LearnerSelect />}
      />
      <AssignButton key={id} assignment={assignment} />
      <Card as="section">
        <Document path={assignment.path} />
      </Card>
      <div>
        <Button variant="secondary" onClick={() => window.print()}>Print lesson</Button>
      </div>
    </div>
  );
}
