import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { catalog as allAssignments } from '../data/content.js';
import Document from '../components/Document.jsx';
import { useClassroom } from '../state/Classroom.jsx';
import { getClassroomSettings, K12_GRADES } from '../state/preferences.js';
import { currentWeek } from '../lib/scheduleDates.js';
import { newId } from '../state/model.js';
import { EmptyState, LearnerSelect, PageHeader, Button, Card, Select } from '../components/AppUI.jsx';
const catalog = allAssignments.filter(assignment => !assignment.grade || K12_GRADES.includes(assignment.grade));
export function AssignButton({ assignment }) {
  const { student, data, dispatch } = useClassroom();
  const isStudent = data.session?.role === 'student';
  const thisMonday = currentWeek().slice(8);
  const [week, setWeek] = useState('Week 1');
  const [date, setDate] = useState(thisMonday);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  if (!student) return <Button variant="primary" to="/onboarding">Add a learner to assign this</Button>;
  if (assignment.studentId && assignment.studentId !== student.id && assignment.studentId !== `learning-center-${student.nickname.toLowerCase()}`) return <p className="notice">This is another learner’s imported material. Choose their profile to assign it.</p>;
  if (assignment.grade && assignment.grade !== student.grade || isStudent && assignment.grade !== student.grade) return <p className="notice">Choose a lesson from your grade track to add it to your plan.</p>;
  const selectedWeek = isStudent && date ? currentWeek(new Date(`${date}T12:00:00`)) : week.trim();
  const duplicate = isStudent && data.tasks.some(task => task.studentId === student.id && task.assignmentId === assignment.id && task.week === selectedWeek);
  function add() {
    const due = isStudent ? selectedWeek.slice(8) : '';
    const task = { id:newId(), studentId:student.id, assignmentId:assignment.id, title:assignment.title, subject:assignment.subject, week:selectedWeek, status:'Pending', minutes:getClassroomSettings(data).defaultTaskMinutes, due, ...(isStudent ? { source:{ selfSelected:true } } : {}) };
    if (dispatch({ type:'assign', grade:assignment.grade, task })) { setSaved(true); setError(''); }
    else setError('Could not add this lesson. Check the classroom storage message and try again.');
  }
  return <div className="assignment-action"><div><h3>{isStudent ? 'Choose your study week' : 'Make this part of the plan'}</h3><p>{isStudent ? 'Add to your own plan' : `Assign to ${student.nickname}`} · {student.grade === 'K' ? 'Kindergarten' : `Grade ${student.grade}`}</p></div><div className="button-row"><label className="inline-field">{isStudent ? 'Date in your study week' : 'Week'}{isStudent ? <input type="date" aria-label="Date in your study week" min={thisMonday} value={date} onChange={e => { setDate(e.target.value); setSaved(false); setError(''); }} /> : <input aria-label="Assignment week" value={week} onChange={e => { setWeek(e.target.value); setSaved(false); setError(''); }} />}</label><Button variant="primary" disabled={!selectedWeek || isStudent && (!date || date < thisMonday) || saved || duplicate} onClick={add}>{saved ? 'Added to schedule ✓' : duplicate ? 'Already in this week' : isStudent ? 'Add to my week' : 'Assign lesson'}</Button></div>{isStudent && date && <p className="muted">{selectedWeek} · You can open the lesson as soon as you add it.</p>}{saved && <p role="status"><Link to={isStudent ? '/student/today' : '/parent/schedule'}>{isStudent ? 'View my schedule →' : 'View schedule →'}</Link></p>}{error && <p className="notice" role="alert">{error}</p>}</div>;
}
export default function Catalog({ planning = false }) {
  const { student, data, dispatch } = useClassroom();
  const isStudent = data.session?.role === 'student';
  const [gradeFilter, setGrade] = useState(planning && student ? student.grade : 'All');
  const grade = isStudent ? student?.grade : gradeFilter;
  const [subject, setSubject] = useState('All');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(24);
  const results = catalog.filter(a => (!a.studentId || a.studentId === student?.id || a.studentId === `learning-center-${student?.nickname.toLowerCase()}`) && (grade === 'All' || (grade === 'Shared' ? !a.grade : a.grade === grade)) && (subject === 'All' || a.subject === subject) && `${a.title} ${a.summary}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="page-stack">
    <PageHeader eyebrow={planning ? 'Teaching / Curriculum' : 'Learning / Discover'} title={isStudent ? 'Study ahead' : planning ? 'Build the next chapter.' : 'Assignment library'} description={isStudent ? 'Explore your grade’s lessons. Open one and choose a week to add it to your own plan.' : planning ? 'Choose work for one grade track, then add it to your learner’s schedule.' : 'Explore lessons, projects, and quizzes from the teaching library.'} actions={<LearnerSelect />} />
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
              <span>{s.avatar || '🦊'}</span>
              <span>{s.nickname}</span>
              <small style={{ opacity: 0.8 }}>· Gr {s.grade}</small>
            </Button>
          );
        })}
      </div>
    )}
    <Card as="div"><div className="catalog-filters"><label className="search-field">Search assignments<input type="search" placeholder="Search topics, skills, or projects…" value={query} onChange={e => {setQuery(e.target.value);setLimit(24);}} /></label><label>Grade<Select value={grade} onChange={e => {setGrade(e.target.value);setLimit(24);}}>{(isStudent ? [student.grade] : ['All','Shared',...K12_GRADES]).map(g => <option key={g} value={g}>{g === 'All' ? 'All tracks' : g === 'Shared' ? 'Shared activities' : `Grade ${g}`}</option>)}</Select></label><label>Subject<Select value={subject} onChange={e => {setSubject(e.target.value);setLimit(24);}}>{['All',...new Set(catalog.map(a=>a.subject))].map(s=><option key={s}>{s}</option>)}</Select></label></div><p className="muted mt-4">{results.length} results{grade === 'Shared' ? ' · Educators decide whether a shared activity fits their learner.' : ''}</p></Card>{results.length ? <><div className="catalog-grid">{results.slice(0,limit).map(a => <Link to={`/assignments/${a.id}`} className="card catalog-card" key={a.id}><div className="catalog-card-meta"><span>{a.subject}</span><span>{a.grade ? `Grade ${a.grade}` : 'Shared'}</span></div><h2>{a.title}</h2><p>{a.summary || 'Open the lesson for instructions and practice.'}</p><div className="catalog-card-footer"><small>{a.kind}</small><span>Open lesson →</span></div></Link>)}</div>{results.length > limit && <Button variant="secondary" className="self-center" onClick={()=>setLimit(n=>n+24)}>Show more assignments</Button>}</> : <EmptyState title="No lessons match yet" description="Try a different search or grade. Some grade tracks are still being developed." />}</div>;
}
export function AssignmentDetail() {
  const { id } = useParams();
  const assignment = catalog.find(a=>a.id===id);
  if (!assignment) return <EmptyState title="Assignment not found" description="This link may have changed. Pick a lesson from the library." to="/browse" action="Browse assignments" />;
  return <div className="page-stack"><Link className="back-link" to="/browse">← Assignment library</Link><PageHeader eyebrow={`${assignment.subject} / ${assignment.grade ? `Grade ${assignment.grade}` : 'Shared activity'}`} title={assignment.title} actions={<LearnerSelect />} /><AssignButton key={id} assignment={assignment} /><Card as="section"><Document path={assignment.path} /></Card><div><Button variant="secondary" onClick={()=>window.print()}>Print lesson</Button></div></div>;
}
