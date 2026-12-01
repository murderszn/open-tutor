import { useRef, useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useClassroom } from '../../state/Classroom.jsx';
import { getClassroomSettings } from '../../state/preferences.js';
import { newId } from '../../state/model.js';
import { MAX_SCHEDULE_CSV_BYTES, parseScheduleCsv, serializeScheduleCsv } from '../../lib/csv.js';
import { assignmentMaterials, missingAssignmentMaterials } from '../../lib/assignmentMaterials.js';
import {
  currentWeek,
  formatDayMeta,
  formatDisplayTitle,
  formatWeekLabel,
  groupTasksByDay,
  isChessTask,
  localDate,
  selectedScheduleWeek,
} from '../../lib/scheduleDates.js';
import { Avatar } from '../../components/Avatar.jsx';
import { downloadFile, EmptyState, NeedsLearner, PageHeader, Stat, Button, Card, Select } from '../../components/AppUI.jsx';
import { MatriculationModal } from '../../components/MatriculationModal.jsx';
import { CloudSyncModal } from '../../components/CloudSyncModal.jsx';
import ScheduleConnectionNotice from '../../components/ScheduleConnectionNotice.jsx';
import { isAuthenticated } from '../../lib/api.js';
import '../../styles/schedule.css';

const blank = { title: '', subject: 'Math', week: 'Week 1', due: '', minutes: 25, instructions: '' };
const STATUS_OPTIONS = ['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked'];

function statusClassName(status) {
  return `is-${String(status || 'Pending').toLowerCase().replace(/\s+/g, '-')}`;
}

function ScheduleTaskRow({
  task,
  showLearnerChip = false,
  learner,
  canMoveUp,
  canMoveDown,
  onToggleComplete,
  onChangeStatus,
  onEdit,
  onMoveUp,
  onMoveDown,
  onAskRemove,
  isConfirmingRemove,
  onConfirmRemove,
  onCancelRemove,
}) {
  const isDone = task.status === 'Completed';
  const displayTitle = formatDisplayTitle(task.title, task.subject);

  return (
    <div className={`sched-task${isDone ? ' is-completed' : ''}`}>
      <button
        type="button"
        className={`sched-check-btn${isDone ? ' is-done' : ''}`}
        aria-label={isDone ? `Mark ${task.title} as pending` : `Mark ${task.title} as completed`}
        aria-pressed={isDone}
        onClick={onToggleComplete}
        title={isDone ? 'Completed (click to reopen)' : 'Mark completed'}
      >
        ✓
      </button>

      <div className="sched-task-body">
        <div className="sched-task-meta">
          {showLearnerChip && learner && (
            <span className="sched-inline-learner">
              <Avatar value={learner.avatar} />
              <span>{learner.nickname}</span>
            </span>
          )}
          <span className="sched-subject-tag">{task.subject || 'General'}</span>
          <span>{task.minutes || 25}m</span>
        </div>

        <Link to={`/parent/tasks/${task.id}`} className="sched-task-title" title={task.title}>
          {displayTitle}
        </Link>

        <div className="sched-task-footer">
          <div>
            <label className="sr-only" htmlFor={`sched-status-${task.id}`}>
              Status for {task.title}
            </label>
            <select
              id={`sched-status-${task.id}`}
              className={`sched-status-select ${statusClassName(task.status)}`}
              value={task.status}
              onChange={e => onChangeStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map(opt => (
                <option key={opt} value={opt} disabled={opt === 'Submitted'}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="sched-row-tools">
            <button type="button" className="sched-icon-btn" onClick={onEdit} title="Edit task">
              Edit
            </button>
            <button
              type="button"
              className="sched-icon-btn"
              disabled={!canMoveUp}
              aria-label={`Move ${task.title} up`}
              onClick={onMoveUp}
              title="Move up"
            >
              ↑
            </button>
            <button
              type="button"
              className="sched-icon-btn"
              disabled={!canMoveDown}
              aria-label={`Move ${task.title} down`}
              onClick={onMoveDown}
              title="Move down"
            >
              ↓
            </button>
            <button
              type="button"
              className="sched-icon-btn is-danger"
              aria-label={`Remove ${task.title}`}
              onClick={onAskRemove}
              title="Remove task"
            >
              ✕
            </button>
          </div>
        </div>

        {isConfirmingRemove && (
          <div className="sched-delete-confirm" role="alert">
            <span>Remove this task?</span>
            <Button variant="danger" onClick={onConfirmRemove} style={{ minHeight: '28px', padding: '0 10px', fontSize: '12px' }}>
              Remove
            </Button>
            <Button variant="ghost" onClick={onCancelRemove} style={{ minHeight: '28px', padding: '0 10px', fontSize: '12px' }}>
              Keep
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Schedule() {
  const { data, student, dispatch, forcePullFromCloud, forcePushToCloud } = useClassroom();
  const students = data.students || [];
  const todayIso = localDate();

  // View state: 'all' for Master Schedule, or specific studentId
  const [selectedLearnerId, setSelectedLearnerId] = useState('all');
  const [viewMode, setViewMode] = useState('day'); // 'day' | 'learner' | 'list'

  useEffect(() => {
    if (data.activeStudentId && selectedLearnerId !== 'all') {
      setSelectedLearnerId(data.activeStudentId);
    }
  }, [data.activeStudentId]);

  const [weekSelection, setWeekSelection] = useState(null);
  const [filterDay, setFilterDay] = useState('All');
  const [filterSubject, setFilterSubject] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Task editing & cloud modals
  const [editing, setEditing] = useState(null);
  const [targetStudentId, setTargetStudentId] = useState(student?.id || students[0]?.id || 'all');
  const [form, setForm] = useState(() => ({ ...blank, minutes: getClassroomSettings(data).defaultTaskMinutes }));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [remove, setRemove] = useState(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [matriculatingStudent, setMatriculatingStudent] = useState(null);

  const input = useRef(null);

  const studentMap = useMemo(() => {
    const map = new Map();
    students.forEach((s, idx) => map.set(s.id, { ...s, index: idx }));
    return map;
  }, [students]);

  // Scope by selected learner (supports learning-center slug fallback)
  const scopedTasks = useMemo(() => {
    if (selectedLearnerId === 'all') return data.tasks;
    const cur = studentMap.get(selectedLearnerId);
    const nickSlug = cur?.nickname ? `learning-center-${cur.nickname.toLowerCase()}` : '';
    return data.tasks.filter(t => t.studentId === selectedLearnerId || (nickSlug && t.studentId === nickSlug));
  }, [data.tasks, selectedLearnerId, studentMap]);

  const allWeeks = useMemo(() => (
    [...new Set(scopedTasks.map(task => task.week).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  ), [scopedTasks]);
  const filterWeek = selectedScheduleWeek(scopedTasks, weekSelection, data.scheduleRevision);

  function setFilterWeek(week) {
    setWeekSelection({ week, revision: data.scheduleRevision });
  }

  useEffect(() => {
    setFilterDay('All');
    setFilterSubject('All');
  }, [filterWeek, selectedLearnerId]);

  // Scope by active Week
  const weekScopedTasks = useMemo(() => {
    if (filterWeek === 'All') return scopedTasks;
    return scopedTasks.filter(t => t.week === filterWeek);
  }, [scopedTasks, filterWeek]);

  // Day pills available in the current week + learner scope
  const dayOptions = useMemo(() => {
    return groupTasksByDay(weekScopedTasks, todayIso);
  }, [weekScopedTasks, todayIso]);

  // Subject options derived dynamically from tasks in scope
  const subjectOptions = useMemo(() => {
    return [...new Set(weekScopedTasks.map(t => t.subject).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  }, [weekScopedTasks]);

  // Final filtered task list
  const visibleTasks = useMemo(() => {
    return weekScopedTasks.filter(t => {
      if (filterDay !== 'All') {
        const key = formatDayMeta(t.due, todayIso).key;
        if (key !== filterDay) return false;
      }
      if (filterSubject !== 'All' && t.subject !== filterSubject) return false;
      if (filterStatus !== 'All' && t.status !== filterStatus) return false;
      return true;
    });
  }, [weekScopedTasks, filterDay, filterSubject, filterStatus, todayIso]);
  const dayGroups = useMemo(() => groupTasksByDay(visibleTasks, todayIso), [visibleTasks, todayIso]);

  // Scoped metrics reflect current week/learner selection
  const metrics = useMemo(() => {
    const total = weekScopedTasks.length;
    const completed = weekScopedTasks.filter(t => t.status === 'Completed').length;
    const inProgress = weekScopedTasks.filter(t => t.status === 'In Progress').length;
    const submitted = weekScopedTasks.filter(t => t.status === 'Submitted').length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, submitted, percent };
  }, [weekScopedTasks]);

  const weekIndex = allWeeks.indexOf(filterWeek);

  function stepWeek(delta) {
    if (!allWeeks.length) return;
    if (filterWeek === 'All') {
      setFilterWeek(delta > 0 ? allWeeks[0] : allWeeks[allWeeks.length - 1]);
      return;
    }
    const nextIdx = weekIndex + delta;
    if (nextIdx >= 0 && nextIdx < allWeeks.length) {
      setFilterWeek(allWeeks[nextIdx]);
    }
  }

  async function handlePull() {
    if (!isAuthenticated()) {
      setShowSyncModal(true);
      return;
    }
    setSyncLoading(true);
    setError('');
    setMessage('Pulling latest classroom from Cloudflare D1…');
    try {
      const res = await forcePullFromCloud();
      setMessage(`Classroom updated — pulled ${res.count} learner${res.count === 1 ? '' : 's'} from cloud.`);
    } catch (err) {
      setError(err.message || 'Failed to pull from cloud.');
    } finally {
      setSyncLoading(false);
    }
  }

  async function handlePush() {
    if (!isAuthenticated()) {
      setShowSyncModal(true);
      return;
    }
    setSyncLoading(true);
    setError('');
    setMessage('Uploading classroom to Cloudflare D1…');
    try {
      const res = await forcePushToCloud();
      setMessage(`Cloud sync complete — uploaded ${res.count} learner${res.count === 1 ? '' : 's'}.`);
    } catch (err) {
      setError(err.message || 'Failed to push to cloud.');
    } finally {
      setSyncLoading(false);
    }
  }

  function save(e) {
    e.preventDefault();
    const dated = isChessTask(form);
    const patch = {
      ...form,
      title: form.title.trim(),
      week: dated && form.due ? currentWeek(new Date(`${form.due}T12:00:00`)) : form.week.trim(),
      instructions: form.instructions?.trim() || '',
      minutes: Number(form.minutes) || 25,
    };
    if (!patch.title || !patch.week) return;
    if (dated && !patch.due) {
      setError('Choose a date for this chess lesson.');
      return;
    }
    if (!patch.assignmentId && (!patch.instructions || missingAssignmentMaterials(patch, assignmentMaterials(patch)?.reading))) {
      setError('Add the reading, video link, or instructions the learner needs to do this task.');
      return;
    }
    setError('');

    if (editing === 'new') {
      if (targetStudentId === 'all') {
        const newTasks = students.map(s => ({
          ...patch,
          id: newId(),
          studentId: s.id,
          status: 'Pending',
        }));
        if (dispatch({ type: 'import-tasks', tasks: newTasks })) {
          setEditing(null);
          setMessage(`Assigned to all ${students.length} learners.`);
        }
      } else {
        if (dispatch({ type: 'assign', task: { ...patch, id: newId(), studentId: targetStudentId, status: 'Pending' } })) {
          setEditing(null);
          setMessage('Task added to schedule.');
        }
      }
    } else {
      if (dispatch({ type: 'task', id: editing, patch })) {
        setEditing(null);
        setMessage('Task updated.');
      }
    }
  }

  async function importCsv(file) {
    if (!file) return;
    try {
      setMessage('');
      if (file.size > MAX_SCHEDULE_CSV_BYTES) throw new Error('CSV is too large. Choose a file smaller than 10 MB.');
      const rows = parseScheduleCsv(await file.text());
      if (!rows.length) throw new Error('The CSV has no schedule rows to import.');

      const targetId = selectedLearnerId === 'all' ? (student?.id || students[0]?.id) : selectedLearnerId;
      if (!targetId) throw new Error('Add a learner before importing tasks.');

      const imported = rows.map(r => ({
        id: newId(),
        studentId: targetId,
        title: r.task,
        subject: r.area,
        week: r.week,
        status: r.status === 'Submitted' ? 'In Progress' : r.status,
        minutes: getClassroomSettings(data).defaultTaskMinutes,
        due: '',
        instructions: '',
      }));

      if (dispatch({ type: 'import-tasks', tasks: imported })) {
        setMessage(`${rows.length} tasks imported.`);
        setError('');
      }
    } catch (e) {
      setMessage('');
      setError(e.message);
    }
    input.current.value = '';
  }

  function exportCsv() {
    try {
      const csv = serializeScheduleCsv(scopedTasks.map(t => ({
        week: t.week,
        area: t.subject,
        task: t.title,
        status: t.status,
      })));
      const filename = selectedLearnerId === 'all' ? 'master-family-schedule.csv' : `${studentMap.get(selectedLearnerId)?.nickname || 'student'}-schedule.csv`;
      downloadFile(filename, csv, 'text/csv');
      setError('');
      setMessage('Schedule exported.');
    } catch (e) {
      setMessage('');
      setError(e.message || 'The schedule could not be exported.');
    }
  }

  function openNewTaskModal(learnerId = null, dueIso = '') {
    setForm({
      ...blank,
      week: filterWeek !== 'All' ? filterWeek : (allWeeks[0] || blank.week),
      due: dueIso && dueIso !== 'unscheduled' ? dueIso : '',
      minutes: getClassroomSettings(data).defaultTaskMinutes,
    });
    setTargetStudentId(learnerId || (selectedLearnerId === 'all' ? (students[0]?.id || 'all') : selectedLearnerId));
    setEditing('new');
  }

  function renderTask(task, idx, list, showLearnerChip = false) {
    return (
      <ScheduleTaskRow
        key={task.id}
        task={task}
        showLearnerChip={showLearnerChip}
        learner={studentMap.get(task.studentId)}
        canMoveUp={idx > 0 && list[idx - 1].studentId === task.studentId}
        canMoveDown={idx < list.length - 1 && list[idx + 1].studentId === task.studentId}
        onToggleComplete={() =>
          dispatch({
            type: 'task',
            id: task.id,
            patch: { status: task.status === 'Completed' ? 'Pending' : 'Completed' },
          })
        }
        onChangeStatus={nextStatus => dispatch({ type: 'task', id: task.id, patch: { status: nextStatus } })}
        onEdit={() => {
          setForm(task);
          setEditing(task.id);
        }}
        onMoveUp={() => dispatch({ type: 'reorder', id: task.id, target: list[idx - 1].id })}
        onMoveDown={() => dispatch({ type: 'reorder', id: task.id, target: list[idx + 1].id })}
        onAskRemove={() => setRemove(task.id)}
        isConfirmingRemove={remove === task.id}
        onConfirmRemove={() => {
          dispatch({ type: 'delete-task', id: task.id });
          setRemove(null);
        }}
        onCancelRemove={() => setRemove(null)}
      />
    );
  }

  if (!students.length) {
    return (
      <div className="page-stack schedule-page">
        <PageHeader
          eyebrow="Teaching / Master Plan"
          title="Master Schedule"
          description="Coordinate daily lessons across every learner in one calm view."
          actions={
            <div className="button-row">
              <Button type="button" variant="brand" onClick={handlePull} disabled={syncLoading}>
                {syncLoading ? 'Syncing…' : '☁️ Pull Cloud'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowSyncModal(true)}>
                Cloud Sync
              </Button>
            </div>
          }
        />
        {message && <p className="notice success" role="status">{message}</p>}
        {error && <p className="notice" role="alert">{error}</p>}
        <NeedsLearner />
        {showSyncModal && <CloudSyncModal onClose={() => setShowSyncModal(false)} />}
      </div>
    );
  }

  return (
    <div className="page-stack schedule-page">
      {/* 1. Focused Page Header */}
      <PageHeader
        eyebrow="Teaching / Master Plan"
        title={selectedLearnerId === 'all' ? 'Master Schedule' : `${studentMap.get(selectedLearnerId)?.nickname}’s Schedule`}
        description={
          selectedLearnerId === 'all'
            ? `Daily and weekly pacing for ${students.length} learners · ${formatWeekLabel(filterWeek) || 'All Weeks'}.`
            : `Grade ${studentMap.get(selectedLearnerId)?.grade || 'K'} schedule · ${formatWeekLabel(filterWeek) || 'All Weeks'}.`
        }
        actions={
          <div className="button-row">
            <Button variant="brand" onClick={() => openNewTaskModal()}>
              ＋ Add task
            </Button>
            <Button variant="secondary" to="/parent/curriculum">
              Curriculum
            </Button>
            <Button type="button" variant="ghost" onClick={() => setShowSyncModal(true)}>
              ☁️ Sync
            </Button>
          </div>
        }
      />

      <ScheduleConnectionNotice />

      {/* 2. Weekly Scoped Stats */}
      <div className="stats-grid">
        <Stat
          label={filterWeek === 'All' ? 'All lessons' : 'This week'}
          value={metrics.total}
          detail={`${selectedLearnerId === 'all' ? `${students.length} learners` : studentMap.get(selectedLearnerId)?.nickname}`}
        />
        <Stat
          label="In progress"
          value={metrics.inProgress}
          detail="Actively underway"
        />
        <Stat
          label="Ready for review"
          value={metrics.submitted}
          detail={
            metrics.submitted > 0
              ? <Link to="/parent/grading" style={{ color: 'var(--color-cobalt)', fontWeight: 600 }}>Grade queue →</Link>
              : 'All reviewed'
          }
        />
        <Stat
          label="Completed"
          value={`${metrics.percent}%`}
          detail={`${metrics.completed} of ${metrics.total} done`}
        />
      </div>

      {/* 3. Unified Learner + Week + Filter Card */}
      <div className="sched-control-card">
        <div className="sched-control-row">
          <div className="sched-learner-pills" role="group" aria-label="Filter by learner">
            <button
              type="button"
              className={`sched-learner-pill is-all${selectedLearnerId === 'all' ? ' is-active' : ''}`}
              onClick={() => setSelectedLearnerId('all')}
            >
              <span>All learners</span>
              <span className="sched-pill-meta">
                {data.tasks.filter(t => filterWeek === 'All' || t.week === filterWeek).length}
              </span>
            </button>

            {students.map(s => {
              const isSelected = selectedLearnerId === s.id;
              const weekCount = data.tasks.filter(
                t => t.studentId === s.id && (filterWeek === 'All' || t.week === filterWeek)
              ).length;
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`sched-learner-pill${isSelected ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedLearnerId(s.id);
                    dispatch({ type: 'select', id: s.id });
                  }}
                >
                  <Avatar value={s.avatar} className="sched-pill-avatar" />
                  <span>{s.nickname}</span>
                  <span className="sched-pill-meta">
                    {s.grade === 'K' ? 'K' : `G${s.grade}`} · {weekCount}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="sched-view-switch" role="tablist" aria-label="Schedule layout">
            {[
              { id: 'day', label: 'By Day' },
              { id: 'learner', label: 'By Learner' },
              { id: 'list', label: 'List' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={viewMode === tab.id}
                className={`sched-view-tab${viewMode === tab.id ? ' is-active' : ''}`}
                onClick={() => setViewMode(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sched-control-row">
          <div className="sched-week-group">
            <div className="sched-week-nav">
              <button
                type="button"
                className="sched-step-btn"
                aria-label="Previous week"
                title="Previous week"
                disabled={!allWeeks.length || (filterWeek !== 'All' && weekIndex <= 0)}
                onClick={() => stepWeek(-1)}
              >
                ‹
              </button>
              <Select
                aria-label="Filter by week"
                className="sched-filter-select sched-week-select"
                value={filterWeek}
                onChange={e => setFilterWeek(e.target.value)}
              >
                <option value="All">All Weeks</option>
                {allWeeks.map(w => (
                  <option key={w} value={w}>{formatWeekLabel(w)}</option>
                ))}
              </Select>
              <button
                type="button"
                className="sched-step-btn"
                aria-label="Next week"
                title="Next week"
                disabled={!allWeeks.length || (filterWeek !== 'All' && weekIndex >= allWeeks.length - 1)}
                onClick={() => stepWeek(1)}
              >
                ›
              </button>
            </div>

            <Select
              aria-label="Filter by subject"
              className="sched-filter-select"
              value={filterSubject}
              onChange={e => setFilterSubject(e.target.value)}
            >
              <option value="All">All Subjects</option>
              {subjectOptions.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>

            <Select
              aria-label="Filter by status"
              className="sched-filter-select"
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </div>

          <div className="sched-utility-actions">
            {selectedLearnerId !== 'all' && (
              <button
                type="button"
                className="sched-utility-btn"
                onClick={() => setMatriculatingStudent(studentMap.get(selectedLearnerId))}
              >
                Change grade 🎓
              </button>
            )}
            <button type="button" className="sched-utility-btn" onClick={handlePull} disabled={syncLoading} title="Pull latest from Cloudflare">
              {syncLoading ? 'Syncing…' : '↓ Pull'}
            </button>
            <button type="button" className="sched-utility-btn" onClick={handlePush} disabled={syncLoading} title="Push local changes to Cloudflare">
              ↑ Push
            </button>
            <button type="button" className="sched-utility-btn" onClick={() => input.current.click()}>
              Import CSV
            </button>
            <button type="button" className="sched-utility-btn" disabled={!scopedTasks.length} onClick={exportCsv}>
              Export CSV
            </button>
            <input ref={input} type="file" accept=".csv" hidden onChange={e => importCsv(e.target.files?.[0])} />
          </div>
        </div>
      </div>

      {/* Interactive Day Pills */}
      {dayOptions.length > 0 && (
        <div className="sched-day-strip">
          <div className="sched-day-pills" role="group" aria-label="Filter by day">
            <button
              type="button"
              className={`sched-day-pill${filterDay === 'All' ? ' is-active' : ''}`}
              onClick={() => setFilterDay('All')}
            >
              <span>{filterWeek === 'All' ? 'All Days' : 'All Week'}</span>
              <span className="sched-pill-meta">{weekScopedTasks.length}</span>
            </button>

            {dayOptions.map(day => (
              <button
                key={day.key}
                type="button"
                className={`sched-day-pill${filterDay === day.key ? ' is-active' : ''}`}
                onClick={() => setFilterDay(day.key)}
              >
                {day.isToday && <span className="sched-today-dot" aria-hidden="true" />}
                <span>{day.pillLabel}</span>
                <span className="sched-pill-meta">{day.tasks.length}</span>
              </button>
            ))}
          </div>

          <span className="sched-count-meta">
            Showing {visibleTasks.length} task{visibleTasks.length === 1 ? '' : 's'}
          </span>
        </div>
      )}

      {message && <p className="notice success" role="status">{message}</p>}
      {error && <p className="notice" role="alert">{error}</p>}

      {/* Add / Edit Task Form */}
      {editing && (
        <Card as="form" className="page-stack" onSubmit={save}>
          <div className="panel-heading">
            <h2>{editing === 'new' ? 'Add a task' : 'Edit task'}</h2>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
          </div>

          {editing === 'new' && (
            <label>
              Assign to learner
              <Select value={targetStudentId} onChange={e => setTargetStudentId(e.target.value)}>
                <option value="all">Assign to all {students.length} learners</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nickname} ({s.grade === 'K' ? 'Kindergarten' : `Grade ${s.grade}`})
                  </option>
                ))}
              </Select>
            </label>
          )}

          <label>
            Task title
            <input
              required
              autoFocus
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="What will we work on?"
            />
          </label>

          <div className="form-grid">
            <label>
              Subject
              <Select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                {[...new Set(['Math', 'Language Arts', 'Science', 'Social Studies', 'Technology', 'Bible', 'Chess', 'STEM', 'General', form.subject])].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </label>

            {!isChessTask(form) && <label>
              Week
              <input required value={form.week} onChange={e => setForm({ ...form, week: e.target.value })} />
            </label>}

            <label>
              {isChessTask(form) ? 'Lesson date' : 'Due date (optional)'}
              <input type="date" required={isChessTask(form)} value={form.due || ''} onChange={e => setForm({ ...form, due: e.target.value })} />
            </label>

            <label>
              Minutes
              <input type="number" min="1" max="480" required value={form.minutes} onChange={e => setForm({ ...form, minutes: e.target.value })} />
            </label>
          </div>

          <label>
            {form.assignmentId ? 'Additional instructions' : 'Instructions and materials'}
            <textarea
              rows="3"
              required={!form.assignmentId}
              value={form.instructions || ''}
              onChange={e => setForm({ ...form, instructions: e.target.value })}
              placeholder="Paste the passage or link, or describe an activity the learner can start."
            />
          </label>

          <div>
            <Button variant="brand" type="submit">Save task</Button>
          </div>
        </Card>
      )}

      {/* 4. Main Schedule Views */}
      {!visibleTasks.length ? (
        <EmptyState
          title="No lessons match this filter"
          description="Try selecting All Week, switching filters, or adding a new task."
        />
      ) : viewMode === 'day' ? (
        /* BY DAY: Succinct day cards; parallel student columns when viewing all learners */
        <div className="sched-days-stack">
          {dayGroups.map(day => {
            const doneCount = day.tasks.filter(t => t.status === 'Completed').length;
            const pct = day.tasks.length ? Math.round((doneCount / day.tasks.length) * 100) : 0;
            const displayedLearners = selectedLearnerId === 'all'
              ? students
              : students.filter(s => s.id === selectedLearnerId);

            return (
              <section key={day.key} className="sched-day-card">
                <div className="sched-day-head">
                  <div className="sched-day-title-wrap">
                    <h2>{day.fullLabel}</h2>
                    {day.isToday && <span className="sched-today-badge">Today</span>}
                  </div>
                  <div className="sched-day-progress">
                    <span>{doneCount} / {day.tasks.length} done</span>
                    <div className="sched-progress-bar" aria-hidden="true">
                      <div className="sched-progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>

                <div
                  className="sched-day-grid"
                  style={{ '--learner-cols': Math.max(1, displayedLearners.length) }}
                >
                  {displayedLearners.map(learner => {
                    const colTasks = day.tasks.filter(t => t.studentId === learner.id);
                    return (
                      <div key={learner.id} className="sched-day-col">
                        {selectedLearnerId === 'all' && (
                          <div className="sched-day-col-head">
                            <div className="sched-day-col-student">
                              <Avatar value={learner.avatar} className="sched-col-avatar" />
                              <strong>{learner.nickname}</strong>
                              <span className="sched-grade-chip">
                                {learner.grade === 'K' ? 'K' : `G${learner.grade}`}
                              </span>
                            </div>
                            <div className="sched-day-col-actions">
                              <span className="sched-day-col-count">{colTasks.length}</span>
                              <button
                                type="button"
                                className="sched-mini-add"
                                title={`Add ${day.pillLabel} task for ${learner.nickname}`}
                                aria-label={`Add ${day.pillLabel} task for ${learner.nickname}`}
                                onClick={() => openNewTaskModal(learner.id, day.key)}
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}

                        {!colTasks.length ? (
                          <p className="sched-empty-col">No lessons on {day.shortWeekday}</p>
                        ) : (
                          <div className="sched-task-list">
                            {colTasks.map((t, idx, list) => renderTask(t, idx, list, false))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : viewMode === 'learner' ? (
        /* BY LEARNER: Columns per learner, grouped cleanly by day internally */
        <div className="sched-learner-grid">
          {(selectedLearnerId === 'all' ? students : students.filter(s => s.id === selectedLearnerId)).map(learner => {
            const learnerTasks = visibleTasks.filter(t => t.studentId === learner.id);
            const doneCount = learnerTasks.filter(t => t.status === 'Completed').length;
            const learnerDays = groupTasksByDay(learnerTasks, todayIso);

            return (
              <section key={learner.id} className="sched-learner-card">
                <div className="sched-learner-head">
                  <div className="sched-learner-title">
                    <Avatar value={learner.avatar} className="sched-learner-avatar-lg" />
                    <div>
                      <h2>{learner.nickname}</h2>
                      <span className="sched-learner-sub">
                        {learner.grade === 'K' ? 'Kindergarten' : `Grade ${learner.grade}`} · {doneCount} of {learnerTasks.length} done
                      </span>
                    </div>
                  </div>
                  <div className="button-row">
                    <Button
                      type="button"
                      variant="ghost"
                      style={{ minHeight: '32px', padding: '0 8px', fontSize: '12px' }}
                      onClick={() => openNewTaskModal(learner.id)}
                    >
                      ＋ Add
                    </Button>
                  </div>
                </div>

                {!learnerTasks.length ? (
                  <p className="sched-empty-col">No tasks match the active filter.</p>
                ) : (
                  learnerDays.map(day => (
                    <div key={day.key}>
                      <div className="sched-day-subband">
                        <span>{day.fullLabel}{day.isToday ? ' · Today' : ''}</span>
                        <span>{day.tasks.length}</span>
                      </div>
                      <div className="sched-task-list">
                        {day.tasks.map((t, idx, list) => renderTask(t, idx, list, false))}
                      </div>
                    </div>
                  ))
                )}
              </section>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW: Clean unified chronological list grouped by day with inline learner pills */
        <div className="sched-days-stack">
          {dayGroups.map(day => {
            const doneCount = day.tasks.filter(t => t.status === 'Completed').length;
            return (
              <section key={day.key} className="sched-day-card">
                <div className="sched-day-head">
                  <div className="sched-day-title-wrap">
                    <h2>{day.fullLabel}</h2>
                    {day.isToday && <span className="sched-today-badge">Today</span>}
                  </div>
                  <span className="sched-day-progress">
                    {doneCount} / {day.tasks.length} done
                  </span>
                </div>
                <div className="sched-task-list">
                  {day.tasks.map((t, idx, list) => renderTask(t, idx, list, selectedLearnerId === 'all'))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {matriculatingStudent && (
        <MatriculationModal
          student={matriculatingStudent}
          onClose={() => setMatriculatingStudent(null)}
        />
      )}

      {showSyncModal && (
        <CloudSyncModal
          onClose={() => setShowSyncModal(false)}
        />
      )}
    </div>
  );
}
