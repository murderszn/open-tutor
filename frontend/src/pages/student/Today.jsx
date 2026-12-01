import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useClassroom } from '../../state/Classroom.jsx';
import { formatWeekLabel, isChessTask, selectedScheduleWeek } from '../../lib/scheduleDates.js';
import { assignmentScheduleLabel } from '../../lib/assignmentMaterials.js';
import { classifyTaskInteraction } from '../../lib/taskInteraction.js';
import { bandForLevel, defaultLevelForGrade } from '../../lib/primerEngine.js';
import { stripTitleEmojis } from '../../lib/displayTitle.js';
import { catalog } from '../../data/content.js';
import ContentIcon from '../../components/ContentIcon.jsx';
import { EmptyState, LearnerSelect, NeedsLearner, PageHeader, Button, Select } from '../../components/AppUI.jsx';
import ScheduleConnectionNotice from '../../components/ScheduleConnectionNotice.jsx';
import '../../styles/student-today.css';

const assignmentById = new Map(catalog.map(assignment => [assignment.id, assignment]));
const modeLabels = {
  'math-mc': 'Multiple choice',
  quiz: 'Quiz',
  acknowledge: 'Read & confirm',
  activity: 'Activity',
};

function formatDuration(minutes) {
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) return `${total}m`;
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  return mins ? `${hrs}h ${mins}m` : `${hrs}h`;
}

function isTaskFinished(status) {
  return status === 'Completed' || status === 'Submitted';
}

function statusSlug(status) {
  return String(status || 'Pending').toLowerCase().replace(/\s+/g, '-');
}

export default function Today() {
  const { data, student } = useClassroom();

  const tasks = useMemo(() => {
    if (!student) return [];
    const nickSlug = student.nickname ? `learning-center-${student.nickname.toLowerCase()}` : '';
    return data.tasks.filter(t => t.studentId === student.id || (nickSlug && t.studentId === nickSlug));
  }, [data.tasks, student]);

  const [weekSelection, setWeekSelection] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'todo' | 'done'
  const week = selectedScheduleWeek(tasks, weekSelection, data.scheduleRevision);
  const weekOptions = useMemo(
    () => [...new Set(tasks.map(task => task.week).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [tasks],
  );

  const shown = useMemo(() => {
    return tasks
      .filter(t => week === 'All' || t.week === week)
      .sort((a, b) => {
        if (a.due && b.due) return a.due.localeCompare(b.due);
        if (a.due) return -1;
        if (b.due) return 1;
        return 0;
      });
  }, [tasks, week]);

  const readingProfile = useMemo(() => {
    if (!student) return null;
    return data.readingProfiles?.[student.id] || {
      ...bandForLevel(defaultLevelForGrade(student.grade)),
      sessions: [],
    };
  }, [data.readingProfiles, student]);

  const doneCount = shown.filter(t => t.status === 'Completed').length;
  const submittedCount = shown.filter(t => t.status === 'Submitted').length;
  const remainingTasks = shown.filter(t => !isTaskFinished(t.status));
  const remainingMinutes = remainingTasks.reduce((sum, t) => sum + (Number(t.minutes) || 25), 0);
  const pct = shown.length ? Math.round((doneCount / shown.length) * 100) : 0;

  const unreadFeedback = useMemo(
    () => tasks.filter(t => {
      const sub = data.submissions?.[t.id];
      return Boolean(sub?.review && !sub?.acknowledged);
    }),
    [data.submissions, tasks],
  );

  const weakOrRevisionTasks = useMemo(
    () => tasks.filter(t => {
      const sub = data.submissions?.[t.id];
      if (t.status === 'In Progress' && sub?.review) return true;
      if (sub?.review && Number(sub.review.max) > 0 && (Number(sub.review.score) / Number(sub.review.max)) < 0.75) {
        return true;
      }
      return false;
    }),
    [data.submissions, tasks],
  );

  const nextSteps = useMemo(() => {
    if (!student) return [];
    const steps = [];
    const usedTaskIds = new Set();

    // 1. Unread feedback / weak revision work first
    const priorityFeedback = weakOrRevisionTasks[0] || unreadFeedback[0];
    if (priorityFeedback) {
      usedTaskIds.add(priorityFeedback.id);
      const rev = data.submissions?.[priorityFeedback.id]?.review;
      steps.push({
        id: `feedback-${priorityFeedback.id}`,
        stepLabel: 'Review Feedback',
        title: stripTitleEmojis(priorityFeedback.title),
        reason: rev ? `Educator left notes (${rev.score}/${rev.max}). Review and apply feedback.` : 'Educator feedback is ready to read.',
        to: `/student/assignments/${priorityFeedback.id}`,
        cta: 'Open feedback →',
        highlight: true,
      });
    }

    // 2. Top remaining priority tasks from the active week (prefer In Progress, then core subjects before daily chess)
    const prioritizedRemaining = [...remainingTasks].sort((a, b) => {
      const aProg = a.status === 'In Progress' ? 0 : 1;
      const bProg = b.status === 'In Progress' ? 0 : 1;
      if (aProg !== bProg) return aProg - bProg;
      const aChess = isChessTask(a) ? 1 : 0;
      const bChess = isChessTask(b) ? 1 : 0;
      if (aChess !== bChess) return aChess - bChess;
      if (a.due && b.due) return a.due.localeCompare(b.due);
      return 0;
    });

    for (const candidate of prioritizedRemaining) {
      if (steps.length >= 2) break;
      if (usedTaskIds.has(candidate.id)) continue;
      usedTaskIds.add(candidate.id);
      const { mode } = classifyTaskInteraction(candidate, assignmentById.get(candidate.assignmentId), student.grade);
      steps.push({
        id: `task-${candidate.id}`,
        stepLabel: candidate.status === 'In Progress' ? 'Resume Work' : `Priority · ${candidate.subject}`,
        title: stripTitleEmojis(candidate.title),
        reason: `${assignmentScheduleLabel(candidate)} · About ${candidate.minutes || 25} min${candidate.due && !isChessTask(candidate) ? ` · Due ${candidate.due}` : ''}`,
        to: `/student/assignments/${candidate.id}`,
        cta: mode === 'acknowledge' ? 'Open & confirm →' : mode === 'activity' ? 'Open activity →' : 'Start quiz →',
        highlight: steps.length === 0,
      });
    }

    // 3. Daily Primer reading step
    if (steps.length < 3 && readingProfile) {
      steps.push({
        id: 'primer-daily',
        stepLabel: 'Daily Reading · The Primer',
        title: `Read today’s Level ${readingProfile.level} passage`,
        reason: `${readingProfile.bandLabel} (${readingProfile.lexileBand}). One short read-aloud keeps momentum steady.`,
        to: '/primer',
        cta: 'Open The Primer →',
        highlight: steps.length === 0,
      });
    }

    // Fill to 3 symmetrical steps if the learner already cleared everything
    for (const candidate of prioritizedRemaining) {
      if (steps.length >= 3) break;
      if (usedTaskIds.has(candidate.id)) continue;
      usedTaskIds.add(candidate.id);
      steps.push({
        id: `extra-${candidate.id}`,
        stepLabel: `Up Next · ${candidate.subject}`,
        title: stripTitleEmojis(candidate.title),
        reason: `${assignmentScheduleLabel(candidate)} · About ${candidate.minutes || 25} min`,
        to: `/student/assignments/${candidate.id}`,
        cta: 'Open task →',
        highlight: false,
      });
    }

    if (steps.length < 3) {
      steps.push({
        id: 'study-ahead',
        stepLabel: 'Study Ahead',
        title: 'Choose an extra lesson in your grade track',
        reason: 'Add a math, science, or history lesson directly to your plan.',
        to: '/browse',
        cta: 'Browse lessons →',
        highlight: false,
      });
    }

    if (steps.length < 3) {
      steps.push({
        id: 'reference-library',
        stepLabel: 'Reference Shelf',
        title: 'Explore interactive atlases and study guides',
        reason: 'Use the Periodic Table, Solar System, States Atlas, and more.',
        to: '/library',
        cta: 'Open library →',
        highlight: false,
      });
    }

    return steps.slice(0, 3);
  }, [data.submissions, readingProfile, remainingTasks, student, unreadFeedback, weakOrRevisionTasks]);

  const filteredTasks = useMemo(() => {
    if (statusFilter === 'todo') return shown.filter(t => !isTaskFinished(t.status));
    if (statusFilter === 'done') return shown.filter(t => isTaskFinished(t.status));
    return shown;
  }, [shown, statusFilter]);

  const attentionTaskIds = useMemo(() => {
    const ids = new Set();
    for (const t of weakOrRevisionTasks) ids.add(t.id);
    for (const t of unreadFeedback) ids.add(t.id);
    return ids;
  }, [unreadFeedback, weakOrRevisionTasks]);

  const readingSessions = readingProfile?.sessions?.length || 0;
  const weekScopeLabel = week === 'All' ? 'all scheduled weeks' : formatWeekLabel(week);
  const briefingLead = useMemo(() => {
    if (!student) return 'Select your learner profile to see today’s priorities, suggested next steps, and weekly assignments.';
    if (!shown.length) return `No tasks are scheduled in ${weekScopeLabel}. Open The Primer for daily reading or choose a lesson from Study Ahead.`;
    if (remainingTasks.length === 0) {
      return `You finished all ${shown.length} assignments in ${weekScopeLabel}.${unreadFeedback.length ? ` You also have ${unreadFeedback.length} feedback note${unreadFeedback.length === 1 ? '' : 's'} waiting.` : ' Read a daily Primer passage or study ahead below.'}`;
    }
    const leadStep = nextSteps[0];
    return `${remainingTasks.length} of ${shown.length} assignments remain in ${weekScopeLabel} (~${formatDuration(remainingMinutes)} estimated). Start with "${leadStep?.title}" and keep your daily Primer reading current.`;
  }, [nextSteps, remainingMinutes, remainingTasks.length, shown.length, student, unreadFeedback.length, weekScopeLabel]);

  return (
    <div className="page-stack today-page">
      <PageHeader
        eyebrow={student ? `Daily Briefing · ${week === 'All' ? 'All Weeks' : formatWeekLabel(week)}` : 'Learning Briefing'}
        title={student ? `Welcome back, ${student.nickname}.` : 'Your learning briefing'}
        description={briefingLead}
        actions={<LearnerSelect />}
      />

      {!student ? (
        <NeedsLearner />
      ) : (
        <>
          <ScheduleConnectionNotice learner />

          {/* 1. Executive KPI Strip */}
          <section className="today-kpi-grid" aria-label="Weekly summary">
            <div className="today-kpi-card is-primary">
              <span className="today-kpi-label">Week Completion</span>
              <strong className="today-kpi-value">{pct}%</strong>
              <div>
                <p className="today-kpi-sub">{doneCount} of {shown.length} assignments completed</p>
                <span className="today-kpi-bar" aria-hidden="true">
                  <span style={{ width: `${pct}%` }} />
                </span>
              </div>
            </div>

            <div className="today-kpi-card">
              <span className="today-kpi-label">Remaining</span>
              <strong className="today-kpi-value">{remainingTasks.length}</strong>
              <p className="today-kpi-sub">
                {remainingMinutes > 0
                  ? `About ${formatDuration(remainingMinutes)} left in this view`
                  : 'All assignments finished'}
              </p>
            </div>

            <div className="today-kpi-card">
              <span className="today-kpi-label">Primer Reading</span>
              <strong className="today-kpi-value">Gr {readingProfile.level}</strong>
              <p className="today-kpi-sub">
                {readingSessions} session{readingSessions === 1 ? '' : 's'} · {readingProfile.bandLabel}
              </p>
            </div>

            <div className="today-kpi-card">
              <span className="today-kpi-label">Needs Attention</span>
              <strong className="today-kpi-value">
                {attentionTaskIds.size || submittedCount}
              </strong>
              <p className="today-kpi-sub">
                {weakOrRevisionTasks.length > 0
                  ? `${weakOrRevisionTasks.length} assignment${weakOrRevisionTasks.length === 1 ? '' : 's'} need revision`
                  : unreadFeedback.length > 0
                    ? `${unreadFeedback.length} educator note${unreadFeedback.length === 1 ? '' : 's'} ready to read`
                    : submittedCount > 0
                      ? `${submittedCount} turned in for review`
                      : 'Nothing flagged for revision'}
              </p>
            </div>
          </section>

          {/* 2. Suggested Next Steps */}
          <section aria-label="Suggested next steps">
            <div className="today-section-head">
              <h2>Suggested next steps</h2>
              <p>Ordered by educator feedback, active work, and daily reading.</p>
            </div>
            <div className="today-next-grid">
              {nextSteps.map((step, index) => (
                <Link
                  key={step.id}
                  to={step.to}
                  className={`today-next-card${step.highlight ? ' is-highlight' : ''}`}
                >
                  <span className="today-next-step">
                    {String(index + 1).padStart(2, '0')} · {step.stepLabel}
                  </span>
                  <h3>{step.title}</h3>
                  <p className="today-next-reason">{step.reason}</p>
                  <span className="today-next-cta">{step.cta}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* 3. Weekly Assignments */}
          <section aria-label="This week’s assignments">
            <div className="today-section-head">
              <h2>This week’s assignments ({filteredTasks.length})</h2>
              <p>{week === 'All' ? 'Showing all scheduled weeks' : formatWeekLabel(week)}</p>
            </div>

            <div className="today-toolbar">
              <div className="today-toolbar-left">
                <label className="inline-field">
                  Show week
                  <Select
                    value={week}
                    onChange={e => setWeekSelection({ week: e.target.value, revision: data.scheduleRevision })}
                  >
                    <option value="All">All Weeks</option>
                    {weekOptions.map(value => (
                      <option key={value} value={value}>{formatWeekLabel(value)}</option>
                    ))}
                  </Select>
                </label>

                <div className="today-filter-group" role="group" aria-label="Filter assignments by completion">
                  {[
                    ['all', `All (${shown.length})`],
                    ['todo', `To do (${remainingTasks.length})`],
                    ['done', `Done (${shown.length - remainingTasks.length})`],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={`today-filter-btn${statusFilter === id ? ' is-active' : ''}`}
                      aria-pressed={statusFilter === id}
                      onClick={() => setStatusFilter(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="today-toolbar-actions">
                <Button to="/browse" variant="secondary">Study ahead</Button>
                <Button to="/library" variant="ghost">Reference library →</Button>
              </div>
            </div>

            {!filteredTasks.length ? (
              <EmptyState
                title={shown.length ? 'No tasks in this filter' : 'Nothing assigned yet'}
                description={
                  shown.length
                    ? 'Switch back to All to inspect every assignment for this week.'
                    : 'Choose a lesson from your grade and add it to a week, or ask your educator for a plan.'
                }
                to={shown.length ? undefined : '/browse'}
                action={shown.length ? undefined : 'Study ahead'}
              />
            ) : (
              <div className="today-task-grid">
                {filteredTasks.map(t => {
                  const assignment = assignmentById.get(t.assignmentId);
                  const { mode } = classifyTaskInteraction(t, assignment, student.grade);
                  const modeLabel = modeLabels[mode];
                  const review = data.submissions[t.id]?.review;
                  const unreadReview = Boolean(review && !data.submissions[t.id]?.acknowledged);
                  const actionLabel = t.status === 'Submitted'
                    ? 'View submitted work'
                    : t.status === 'Completed'
                      ? 'Review your work'
                      : mode === 'acknowledge'
                        ? 'Open & confirm'
                        : mode === 'activity'
                          ? 'Open activity'
                          : 'Open quiz';

                  return (
                    <Link className="today-task-card" to={`/student/assignments/${t.id}`} key={t.id}>
                      <div className="today-task-top">
                        <span className="today-task-subject">
                          <ContentIcon item={{ title: t.title, subject: t.subject, path: assignment?.path || '' }} size={16} />
                          <span>{t.subject}</span>
                        </span>
                        <span className={`today-task-status is-${statusSlug(t.status)}`}>
                          {t.status}
                        </span>
                      </div>

                      <h3>{stripTitleEmojis(t.title)}</h3>

                      <p className="today-task-meta">
                        {assignmentScheduleLabel(t)} · About {t.minutes || 25} min
                        {t.due && !isChessTask(t) ? ` · Due ${t.due}` : ''}
                      </p>

                      {unreadReview && (
                        <p className="today-task-alert">
                          Feedback ready to read{review.max ? ` (${review.score}/${review.max})` : ''}.
                        </p>
                      )}

                      <div className="today-task-footer">
                        <span className="today-task-mode">{modeLabel || 'Assignment'}</span>
                        <span>{actionLabel} →</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
