import { useRef, useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useClassroom } from '../../state/Classroom.jsx';
import { getClassroomSettings } from '../../state/preferences.js';
import { newId } from '../../state/model.js';
import { MAX_SCHEDULE_CSV_BYTES, parseScheduleCsv, serializeScheduleCsv } from '../../lib/csv.js';
import { defaultScheduleWeek } from '../../lib/scheduleDates.js';
import { downloadFile, EmptyState, NeedsLearner, PageHeader, Stat, Status, Button, Card, Select } from '../../components/AppUI.jsx';
import { MatriculationModal } from '../../components/MatriculationModal.jsx';
import { CloudSyncModal } from '../../components/CloudSyncModal.jsx';
import { isAuthenticated } from '../../lib/api.js';

const blank = { title: '', subject: 'Math', week: 'Week 1', due: '', minutes: 25, instructions: '' };

export default function Schedule() {
  const { data, student, dispatch, forcePullFromCloud, forcePushToCloud, remoteSyncStatus } = useClassroom();
  const students = data.students || [];

  // View state: 'all' for Master Schedule, or specific studentId
  const [selectedLearnerId, setSelectedLearnerId] = useState('all');
  const [masterLayout, setMasterLayout] = useState('columns'); // 'columns' (swimlanes) or 'timeline'

  // When activeStudentId changes externally and we are viewing a specific learner, follow along
  useEffect(() => {
    if (data.activeStudentId && selectedLearnerId !== 'all') {
      setSelectedLearnerId(data.activeStudentId);
    }
  }, [data.activeStudentId]);

  // Filters
  const allWeeks = useMemo(() => {
    return [...new Set(data.tasks.map(t => t.week))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [data.tasks]);

  const [filterWeek, setFilterWeek] = useState(() => defaultScheduleWeek(data.tasks));
  const [filterSubject, setFilterSubject] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Task editing
  const [editing, setEditing] = useState(null);
  const [targetStudentId, setTargetStudentId] = useState(student?.id || students[0]?.id || 'all');
  const [form, setForm] = useState(() => ({ ...blank, minutes: getClassroomSettings(data).defaultTaskMinutes }));
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [remove, setRemove] = useState(null);
  const [syncLoading, setSyncLoading] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);

  // Matriculation modal target
  const [matriculatingStudent, setMatriculatingStudent] = useState(null);

  const input = useRef(null);

  // Student quick lookup
  const studentMap = useMemo(() => {
    const map = new Map();
    students.forEach((s, idx) => {
      map.set(s.id, { ...s, index: idx });
    });
    return map;
  }, [students]);

  // Tasks filtered by learner selection
  const scopedTasks = useMemo(() => {
    if (selectedLearnerId === 'all') return data.tasks;
    const cur = studentMap.get(selectedLearnerId);
    const nickSlug = cur?.nickname ? `learning-center-${cur.nickname.toLowerCase()}` : '';
    return data.tasks.filter(t => t.studentId === selectedLearnerId || (nickSlug && t.studentId === nickSlug));
  }, [data.tasks, selectedLearnerId, studentMap]);

  // Tasks filtered by all active controls
  const visibleTasks = useMemo(() => {
    return scopedTasks.filter(t => {
      if (filterWeek !== 'All' && t.week !== filterWeek) return false;
      if (filterSubject !== 'All' && t.subject !== filterSubject) return false;
      if (filterStatus !== 'All' && t.status !== filterStatus) return false;
      return true;
    });
  }, [scopedTasks, filterWeek, filterSubject, filterStatus]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = scopedTasks.length;
    const completed = scopedTasks.filter(t => t.status === 'Completed').length;
    const inProgress = scopedTasks.filter(t => t.status === 'In Progress').length;
    const submitted = scopedTasks.filter(t => t.status === 'Submitted').length;
    const pending = scopedTasks.filter(t => t.status === 'Pending').length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, submitted, pending, percent };
  }, [scopedTasks]);

  async function handlePull() {
    if (!isAuthenticated()) {
      setShowSyncModal(true);
      return;
    }
    setSyncLoading(true);
    setError('');
    setMessage('Pulling latest classroom from Cloudflare D1...');
    try {
      const res = await forcePullFromCloud();
      setMessage(`Classroom updated! Successfully pulled ${res.count} learner${res.count === 1 ? '' : 's'} and latest work from cloud.`);
    } catch (err) {
      setError(err.message || 'Failed to pull from cloud. Make sure you are signed in on this computer.');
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
    setMessage('Uploading classroom to Cloudflare D1...');
    try {
      const res = await forcePushToCloud();
      setMessage(`Cloud sync complete! Uploaded ${res.count} learner${res.count === 1 ? '' : 's'} to Cloudflare.`);
    } catch (err) {
      setError(err.message || 'Failed to push to cloud. Make sure you are signed in on this computer.');
    } finally {
      setSyncLoading(false);
    }
  }

  function save(e) {
    e.preventDefault();
    const patch = {
      ...form,
      title: form.title.trim(),
      week: form.week.trim(),
      minutes: Number(form.minutes) || 25,
    };
    if (!patch.title || !patch.week) return;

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

  if (!students.length) {
    return (
      <div className="page-stack">
        <PageHeader
          eyebrow="Teaching / Master Plan"
          title="Master Schedule"
          description="Coordinate learning for all your students in one workspace."
          actions={
            <div className="button-row">
              <Button type="button" variant="brand" onClick={handlePull} disabled={syncLoading}>
                {syncLoading ? 'Syncing...' : '⬇️ Pull Cloud'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowSyncModal(true)}>
                ☁️ Cloud Sync
              </Button>
            </div>
          }
        />
        {message && <p className="notice success" role="status">{message}</p>}
        {error && <p className="notice" role="alert">{error}</p>}
        <Card className="page-stack" style={{ border: '1px dashed var(--border-panel)', padding: '24px', background: 'var(--surface-subtle, #f8faff)' }}>
          <div className="panel-heading">
            <div>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Sync your classroom from another device</h2>
              <p className="muted" style={{ margin: '4px 0 0' }}>
                Already created learners or lessons on your other computer? Pull them down immediately from Cloudflare D1.
              </p>
            </div>
            <div className="button-row">
              <Button type="button" variant="brand" onClick={handlePull} disabled={syncLoading}>
                {syncLoading ? 'Syncing...' : '⬇️ Pull from Cloud'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setShowSyncModal(true)}>
                ☁️ Connect Cloud Account
              </Button>
            </div>
          </div>
        </Card>
        <NeedsLearner />
        {showSyncModal && <CloudSyncModal onClose={() => setShowSyncModal(false)} />}
      </div>
    );
  }

  return (
    <div className="page-stack">
      {/* 1. Page Header */}
      <PageHeader
        eyebrow="Teaching / Master Plan"
        title={selectedLearnerId === 'all' ? 'Master Schedule' : `${studentMap.get(selectedLearnerId)?.nickname}’s Schedule`}
        description={
          selectedLearnerId === 'all'
            ? `Unified master schedule for all ${students.length} learners across grade tracks.`
            : `Individual weekly plan for Grade ${studentMap.get(selectedLearnerId)?.grade || 'K'}.`
        }
        actions={
          <div className="button-row">
            <Button
              type="button"
              variant="secondary"
              onClick={handlePull}
              disabled={syncLoading}
              title="Download latest students and tasks from Cloudflare D1"
            >
              {syncLoading ? 'Syncing...' : '⬇️ Pull Cloud'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handlePush}
              disabled={syncLoading}
              title="Upload local students and tasks to Cloudflare D1"
            >
              ⬆️ Push Cloud
            </Button>
            <Button
              variant="brand"
              onClick={() => {
                setForm({ ...blank, minutes: getClassroomSettings(data).defaultTaskMinutes });
                setTargetStudentId(selectedLearnerId === 'all' ? (students[0]?.id || 'all') : selectedLearnerId);
                setEditing('new');
              }}
            >
              ＋ Add task
            </Button>
            <Button variant="secondary" to="/parent/curriculum">
              Choose from curriculum
            </Button>
          </div>
        }
      />

      {/* 2. Theme-Aligned School Stats Grid */}
      <div className="stats-grid">
        <Stat
          label="Learners"
          value={students.length}
          detail={`${metrics.total} scheduled lesson${metrics.total === 1 ? '' : 's'}`}
        />
        <Stat
          label="In progress"
          value={metrics.inProgress}
          detail="Learning underway"
        />
        <Stat
          label="Ready for review"
          value={metrics.submitted}
          detail={metrics.submitted > 0 ? <Link to="/parent/grading" style={{ color: 'var(--color-cobalt)', fontWeight: 600 }}>Review submissions →</Link> : "All reviewed"}
        />
        <Stat
          label="Completed"
          value={`${metrics.percent}%`}
          detail={`${metrics.completed} of ${metrics.total} completed`}
        />
      </div>

      {/* 3. Architectural Learner Switcher & Action Bar */}
      <div className="toolbar" style={{ borderBottom: '1px solid var(--border-panel)', paddingBottom: '16px' }}>
        <div className="button-row">
          <Button
            type="button"
            variant={selectedLearnerId === 'all' ? 'dark' : 'ghost'}
            onClick={() => setSelectedLearnerId('all')}
          >
            Master Schedule (All) [{data.tasks.length}]
          </Button>

          {students.map(s => {
            const isSelected = selectedLearnerId === s.id;
            const count = data.tasks.filter(t => t.studentId === s.id).length;
            return (
              <Button
                key={s.id}
                type="button"
                variant={isSelected ? 'dark' : 'ghost'}
                onClick={() => {
                  setSelectedLearnerId(s.id);
                  dispatch({ type: 'select', id: s.id });
                }}
              >
                <span>{s.avatar || '🦊'}</span>
                <span>{s.nickname}</span>
                <small style={{ opacity: 0.8 }}>· Gr {s.grade}</small>
                <span>[{count}]</span>
              </Button>
            );
          })}
        </div>

        <div className="button-row">
          {selectedLearnerId === 'all' && (
            <>
              <Button
                type="button"
                variant={masterLayout === 'columns' ? 'secondary' : 'ghost'}
                onClick={() => setMasterLayout('columns')}
              >
                Swimlanes
              </Button>
              <Button
                type="button"
                variant={masterLayout === 'timeline' ? 'secondary' : 'ghost'}
                onClick={() => setMasterLayout('timeline')}
              >
                Timeline
              </Button>
            </>
          )}

          <Button
            type="button"
            variant="ghost"
            onClick={handlePull}
            disabled={syncLoading}
            title="Download latest students and tasks from Cloudflare D1"
          >
            {syncLoading ? 'Syncing...' : '⬇️ Pull Cloud'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={handlePush}
            disabled={syncLoading}
            title="Upload local students and tasks to Cloudflare D1"
          >
            ⬆️ Push Cloud
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setShowSyncModal(true)}
            title="Open cloud sync account settings"
          >
            ☁️ {isAuthenticated() ? 'Cloud Synced' : 'Connect Cloud'}
          </Button>

          <Button variant="ghost" onClick={() => input.current.click()}>Import CSV</Button>
          <Button variant="ghost" disabled={!scopedTasks.length} onClick={exportCsv}>Export CSV</Button>
          <input ref={input} type="file" accept=".csv" hidden onChange={e => importCsv(e.target.files?.[0])} />
        </div>
      </div>

      {/* 4. Filter Toolbar */}
      <div className="toolbar">
        <div className="button-row">
          <label className="inline-field">
            <span>Week</span>
            <Select value={filterWeek} onChange={e => setFilterWeek(e.target.value)}>
              <option value="All">All Weeks</option>
              {allWeeks.map(w => (
                <option key={w} value={w}>{w}</option>
              ))}
            </Select>
          </label>

          <label className="inline-field">
            <span>Subject</span>
            <Select value={filterSubject} onChange={e => setFilterSubject(e.target.value)}>
              <option value="All">All Subjects</option>
              {['Math', 'Language Arts', 'Science', 'Social Studies', 'Technology', 'Bible', 'General'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </label>

          <label className="inline-field">
            <span>Status</span>
            <Select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="All">All Statuses</option>
              {['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
          </label>
        </div>

        <p className="muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span>{visibleTasks.length} task{visibleTasks.length === 1 ? '' : 's'}</span>
          {selectedLearnerId !== 'all' && (
            <Button
              type="button"
              variant="ghost"
              style={{ padding: '4px 8px', fontSize: '12px' }}
              onClick={() => setMatriculatingStudent(studentMap.get(selectedLearnerId))}
            >
              Change grade 🎓
            </Button>
          )}
        </p>
      </div>

      {message && <p className="notice success" role="status">{message}</p>}
      {error && <p className="notice" role="alert">{error}</p>}

      {/* 5. Add / Edit Task Modal Form */}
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
                    {s.avatar} {s.nickname} (Grade {s.grade})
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
                {[...new Set(['Math', 'Language Arts', 'Science', 'Social Studies', 'Technology', 'Bible', 'General', form.subject])].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </label>

            <label>
              Week
              <input required value={form.week} onChange={e => setForm({ ...form, week: e.target.value })} />
            </label>

            <label>
              Due date (optional)
              <input type="date" value={form.due || ''} onChange={e => setForm({ ...form, due: e.target.value })} />
            </label>

            <label>
              Minutes
              <input type="number" min="1" max="480" required value={form.minutes} onChange={e => setForm({ ...form, minutes: e.target.value })} />
            </label>
          </div>

          <label>
            Instructions
            <textarea
              rows="3"
              value={form.instructions || ''}
              onChange={e => setForm({ ...form, instructions: e.target.value })}
              placeholder="Give your learner a clear starting point and what to turn in."
            />
          </label>

          <div>
            <Button variant="brand" type="submit">Save task</Button>
          </div>
        </Card>
      )}

      {/* 6. Main Schedule Presentation */}
      {!visibleTasks.length ? (
        <EmptyState
          title="Space for something good"
          description="Add a task or choose an assignment from the curriculum."
        />
      ) : selectedLearnerId === 'all' && masterLayout === 'columns' ? (
        /* Parallel Swimlanes: Clean architectural columns per student */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(auto-fit, minmax(${Math.min(340, Math.floor(100 / Math.max(1, students.length)))}px, 1fr))`,
            gap: '20px',
            alignItems: 'start',
          }}
        >
          {students.map(learner => {
            const learnerTasks = visibleTasks.filter(t => t.studentId === learner.id);
            const doneCount = learnerTasks.filter(t => t.status === 'Completed').length;

            return (
              <Card as="section" key={learner.id} style={{ padding: 0 }}>
                {/* Column Header */}
                <div
                  className="panel-heading"
                  style={{
                    padding: '16px 20px',
                    margin: 0,
                    background: 'var(--surface-muted)',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '20px' }}>{learner.avatar || '🦊'}</span>
                      <h2>{learner.nickname}</h2>
                      <span className="muted">· Grade {learner.grade}</span>
                    </div>
                    <small className="muted">{doneCount} of {learnerTasks.length} tasks completed</small>
                  </div>

                  <div className="button-row">
                    <Button
                      type="button"
                      variant="ghost"
                      style={{ padding: '4px 8px', fontSize: '12px' }}
                      onClick={() => setMatriculatingStudent(learner)}
                    >
                      🎓 Grade
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      style={{ padding: '4px 8px', fontSize: '12px' }}
                      onClick={() => {
                        setForm({ ...blank, minutes: getClassroomSettings(data).defaultTaskMinutes });
                        setTargetStudentId(learner.id);
                        setEditing('new');
                      }}
                    >
                      ＋ Add
                    </Button>
                  </div>
                </div>

                {/* Tasks List */}
                <div style={{ padding: '0 20px' }}>
                  {!learnerTasks.length ? (
                    <p className="muted" style={{ padding: '30px 0', textAlign: 'center' }}>
                      No tasks scheduled for this week.
                    </p>
                  ) : (
                    learnerTasks.map((t, idx, list) => (
                      <div className="schedule-task" key={t.id}>
                        <div className="schedule-task-main">
                          <small>{t.subject} · {t.week}{t.due ? ` · Due ${t.due}` : ''} · {t.minutes || 25} min</small>
                          <Link to={`/parent/tasks/${t.id}`}>
                            <h3>{t.title}</h3>
                          </Link>
                          <Status value={t.status} />
                        </div>

                        <div className="button-row">
                          <label className="sr-only" htmlFor={`status-${t.id}`}>Status for {t.title}</label>
                          <Select
                            id={`status-${t.id}`}
                            value={t.status}
                            onChange={e => dispatch({ type: 'task', id: t.id, patch: { status: e.target.value } })}
                            style={{ height: '36px', minHeight: '36px', fontSize: '13px' }}
                          >
                            {['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked'].map(s => (
                              <option key={s} disabled={s === 'Submitted'}>{s}</option>
                            ))}
                          </Select>
                          <Button variant="ghost" onClick={() => { setForm(t); setEditing(t.id); }}>Edit</Button>
                          <Button variant="ghost" disabled={idx === 0} aria-label={`Move ${t.title} up`} onClick={() => dispatch({ type: 'reorder', id: t.id, target: list[idx - 1].id })}>↑</Button>
                          <Button variant="ghost" disabled={idx === list.length - 1} aria-label={`Move ${t.title} down`} onClick={() => dispatch({ type: 'reorder', id: t.id, target: list[idx + 1].id })}>↓</Button>
                          <Button variant="danger" aria-label={`Remove ${t.title}`} onClick={() => setRemove(t.id)}>Remove</Button>
                        </div>

                        {remove === t.id && (
                          <div className="notice" style={{ width: '100%', marginTop: '8px' }}>
                            Remove this task and its saved work?{' '}
                            <Button variant="danger" onClick={() => { dispatch({ type: 'delete-task', id: t.id }); setRemove(null); }}>
                              Yes, remove
                            </Button>{' '}
                            <Button variant="ghost" onClick={() => setRemove(null)}>Keep task</Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        /* Timeline View: Unified schedule grouped by week */
        allWeeks
          .filter(w => filterWeek === 'All' || w === filterWeek)
          .map(w => {
            const weekTasks = visibleTasks.filter(t => t.week === w);
            if (!weekTasks.length) return null;

            return (
              <Card as="section" key={w}>
                <div className="panel-heading">
                  <div>
                    <h2>{w}</h2>
                    <span className="muted">{weekTasks.length} tasks scheduled</span>
                  </div>
                  <span className="muted">
                    {weekTasks.filter(t => t.status === 'Completed').length} of {weekTasks.length} completed
                  </span>
                </div>

                <div className="task-list">
                  {weekTasks.map((t, idx, list) => {
                    const assignedStudent = studentMap.get(t.studentId);
                    return (
                      <div className="schedule-task" key={t.id}>
                        <div className="schedule-task-main">
                          <small>
                            {selectedLearnerId === 'all' && assignedStudent && (
                              <strong style={{ color: 'var(--color-ink)', marginRight: '6px' }}>
                                {assignedStudent.avatar} {assignedStudent.nickname} (Gr {assignedStudent.grade}) ·
                              </strong>
                            )}
                            {t.subject}{t.due ? ` · Due ${t.due}` : ''} · {t.minutes || 25} min
                          </small>
                          <Link to={`/parent/tasks/${t.id}`}>
                            <h3>{t.title}</h3>
                          </Link>
                          <Status value={t.status} />
                        </div>

                        <div className="button-row">
                          <label className="sr-only" htmlFor={`timeline-status-${t.id}`}>Status for {t.title}</label>
                          <Select
                            id={`timeline-status-${t.id}`}
                            value={t.status}
                            onChange={e => dispatch({ type: 'task', id: t.id, patch: { status: e.target.value } })}
                            style={{ height: '36px', minHeight: '36px', fontSize: '13px' }}
                          >
                            {['Pending', 'In Progress', 'Submitted', 'Completed', 'Blocked'].map(s => (
                              <option key={s} disabled={s === 'Submitted'}>{s}</option>
                            ))}
                          </Select>
                          <Button variant="ghost" onClick={() => { setForm(t); setEditing(t.id); }}>Edit</Button>
                          <Button variant="ghost" disabled={idx === 0 || list[idx - 1].studentId !== t.studentId} aria-label={`Move ${t.title} up`} onClick={() => dispatch({ type: 'reorder', id: t.id, target: list[idx - 1].id })}>↑</Button>
                          <Button variant="ghost" disabled={idx === list.length - 1 || list[idx + 1].studentId !== t.studentId} aria-label={`Move ${t.title} down`} onClick={() => dispatch({ type: 'reorder', id: t.id, target: list[idx + 1].id })}>↓</Button>
                          <Button variant="danger" aria-label={`Remove ${t.title}`} onClick={() => setRemove(t.id)}>Remove</Button>
                        </div>

                        {remove === t.id && (
                          <div className="notice" style={{ width: '100%', marginTop: '8px' }}>
                            Remove this task and its saved work?{' '}
                            <Button variant="danger" onClick={() => { dispatch({ type: 'delete-task', id: t.id }); setRemove(null); }}>
                              Yes, remove
                            </Button>{' '}
                            <Button variant="ghost" onClick={() => setRemove(null)}>Keep task</Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })
      )}

      {/* Matriculation Modal */}
      {matriculatingStudent && (
        <MatriculationModal
          student={matriculatingStudent}
          onClose={() => setMatriculatingStudent(null)}
        />
      )}

      {/* Cloud Sync Modal */}
      {showSyncModal && (
        <CloudSyncModal
          onClose={() => setShowSyncModal(false)}
        />
      )}
    </div>
  );
}
