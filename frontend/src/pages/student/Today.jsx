import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useClassroom } from '../../state/Classroom.jsx';
import { defaultScheduleWeek } from '../../lib/scheduleDates.js';
import { EmptyState, LearnerSelect, NeedsLearner, PageHeader, Status, Button, Select } from '../../components/AppUI.jsx';

export default function Today() {
  const { data, student } = useClassroom();

  const tasks = useMemo(() => {
    if (!student) return [];
    const nickSlug = student.nickname ? `learning-center-${student.nickname.toLowerCase()}` : '';
    return data.tasks.filter(t => t.studentId === student.id || (nickSlug && t.studentId === nickSlug));
  }, [data.tasks, student]);

  const [week, setWeek] = useState(() => defaultScheduleWeek(tasks));

  useEffect(() => {
    if (tasks.length) {
      const def = defaultScheduleWeek(tasks);
      if (def !== 'All' && (!week || !tasks.some(t => t.week === week))) {
        setWeek(def);
      }
    }
  }, [student?.id, tasks.length]);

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

  const done = shown.filter(t => t.status === 'Completed').length;
  const pct = shown.length ? Math.round(done / shown.length * 100) : 0;
  return <div className="page-stack"><PageHeader eyebrow="Learning / Your plan" title={student ? `Let’s learn, ${student.nickname}.` : 'Your learning plan'} description="Take one task at a time. Save your thinking, then share it for feedback." actions={<LearnerSelect />} />{!student ? <NeedsLearner /> : <><section className="learning-progress"><div><span className="section-kicker">Small steps add up</span><h2>{done && done===shown.length ? 'You finished your plan. Nicely done!' : 'A little more understanding, every day.'}</h2><p>{done} of {shown.length} tasks completed</p><progress max="100" value={pct} aria-label="Task completion" /></div><strong>{pct}<span>%</span></strong></section><div className="notice flex flex-wrap items-center justify-between gap-3"><div><strong>The Primer · Daily Reading Practice</strong><p className="text-xs text-ink/75">Practice reading aloud with instant phonics hints and watch your reading level grow.</p></div><Button to="/primer" variant="primary">Open The Primer →</Button></div><div className="toolbar"><label className="inline-field">Show week<Select value={week} onChange={e=>setWeek(e.target.value)}><option>All</option>{[...new Set(tasks.map(t=>t.week))].map(w=><option key={w}>{w}</option>)}</Select></label><Button to="/browse" variant="secondary">Study ahead ＋</Button><Button to="/library" variant="ghost">Open resource library →</Button></div>{!shown.length ? <EmptyState title="Nothing assigned yet" description="Choose a lesson from your grade and add it to a week, or ask your educator for a plan." to="/browse" action="Study ahead" /> : <div className="learning-task-grid">{shown.map(t=><Link className="card learning-task" to={`/student/assignments/${t.id}`} key={t.id}><div className="catalog-card-meta"><span>{t.subject}</span><Status value={t.status}/></div><h2>{t.title}</h2><p>{t.week} · About {t.minutes || 25} minutes{t.due ? ` · Due ${t.due}` : ''}</p>{data.submissions[t.id]?.review && <p className="feedback-preview">Feedback is ready to read.</p>}<span className="task-open">{t.status==='Submitted' ? 'View submitted work' : t.status==='Completed' ? 'Review your work' : 'Open task'} →</span></Link>)}</div>}</>}</div>;
}
