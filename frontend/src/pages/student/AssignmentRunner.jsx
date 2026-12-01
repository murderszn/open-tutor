import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { catalog } from '../../data/content.js';
import { useClassroom } from '../../state/Classroom.jsx';
import { reconcileEditorValue } from '../../state/editorSync.js';
import Document from '../../components/Document.jsx';
import TaskInstructions from '../../components/TaskInstructions.jsx';
import AssignmentFiles, { AttachmentList } from '../../components/AssignmentFiles.jsx';
import { EmptyState, PageHeader, Status, Button, Card } from '../../components/AppUI.jsx';
import { FocusTimer } from '../../components/student/FocusToolBelt.jsx';

export default function AssignmentRunner() {
  const { id } = useParams();
  const { data, student, dispatch, markUnsaved } = useClassroom();
  const nickSlug = student?.nickname ? `learning-center-${student.nickname.toLowerCase()}` : '';
  const task = data.tasks.find(item => item.id === id && (item.studentId === student?.id || (nickSlug && item.studentId === nickSlug)));
  const assignment = catalog.find(item => item.id === task?.assignmentId);
  const submission = data.submissions[id];
  const attachedFiles = data.attachments?.[id] || [];
  const persistedText = data.drafts[id] ?? submission?.text ?? '';
  const [text, setText] = useState(persistedText);
  const [message, setMessage] = useState('');
  const [saveState, setSaveState] = useState('saved');
  const [conflict, setConflict] = useState(false);
  const [tools, setTools] = useState(false);
  const [timerOpened, setTimerOpened] = useState(false);
  const [hint, setHint] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const previousSavedText = useRef(persistedText);

  useEffect(() => {
    const result = reconcileEditorValue({
      localValue: text,
      previousSavedValue: previousSavedText.current,
      incomingSavedValue: persistedText,
      hasFailedSave: saveState === 'failed',
    });
    previousSavedText.current = result.previousSavedValue;
    if (!result.changed) return;
    setConflict(result.conflict);
    if (!result.conflict) {
      if (result.localValue !== text) {
        setText(result.localValue);
        setMessage('A newer saved draft was loaded from another tab.');
      }
      setSaveState('saved');
      markUnsaved(`draft:${id}`, false);
    }
  }, [id, markUnsaved, persistedText, saveState, text]);

  if (!task) return <EmptyState title="This task isn’t in your plan" description="Select the learner this task belongs to, or return to your learning plan." to="/student/today" action="Back to my plan" />;
  if (data.session?.role !== 'student') return <Navigate to={`/parent/tasks/${id}`} replace />;

  const dirty = text !== persistedText;
  function saveDraft() {
    const saved = dispatch({ type: 'draft', id, text });
    setSaveState(saved ? 'saved' : 'failed');
    markUnsaved(`draft:${id}`, !saved, { kind: 'draft', taskId: id, studentId: task.studentId, text });
    if (saved) { setConflict(false); setMessage('Draft saved in this browser.'); }
  }
  function useLatestDraft() {
    setText(persistedText);
    setSaveState('saved');
    setConflict(false);
    markUnsaved(`draft:${id}`, false);
    setMessage('Using the latest saved draft.');
  }
  function turnIn() {
    const submitted = dispatch({ type: 'submit', id, text, at: new Date().toISOString() });
    setSaveState(submitted ? 'saved' : 'failed');
    markUnsaved(`draft:${id}`, !submitted, { kind: 'draft', taskId: id, studentId: task.studentId, text });
    if (submitted) {
      setConfirm(false);
      setMessage('Work turned in. It is now in the educator’s review queue.');
    }
  }

  return <div className="page-stack">
    <Link className="back-link" to="/student/today">← My learning plan</Link>
    <PageHeader eyebrow={`${task.subject} / ${task.week}`} title={task.title} description={`About ${task.minutes || 25} minutes${task.due ? ` · Due ${task.due}` : ''}`} actions={<Status value={task.status} />} />
    <div className="button-row"><Button variant="secondary" onClick={() => { setTimerOpened(true); setTools(value => !value); }} aria-expanded={tools}>Focus timer</Button><Button variant="secondary" onClick={() => setHint(value => !value)} aria-expanded={hint}>Help me get started</Button></div>
    {timerOpened && <div className="focus-panel" hidden={!tools}><FocusTimer key={id} /></div>}
    {hint && <div className="notice"><strong>Try these three steps</strong><ol className="list-decimal pl-5 mt-2"><li>Read the instructions and say the goal in your own words.</li><li>Write down what you already know and try one small example.</li><li>Show your educator the exact step where you got stuck.</li></ol></div>}
    <Card as="section">{assignment ? <Document path={assignment.path} /> : <><h2>Your task</h2><TaskInstructions task={task} /></>}</Card>
    {assignment && task.instructions && <Card as="section"><h2>From your educator</h2><TaskInstructions task={task} assignment={assignment} /></Card>}
    {submission?.review && <section className="feedback-card"><span className="section-kicker">Feedback from your educator</span><h2>{submission.review.score} / {submission.review.max}</h2><p className="whitespace-pre-wrap">{submission.review.feedback}</p>{task.status === 'In Progress' && <p>Make your changes below, then turn in your revised work.</p>}</section>}
    {submission?.history?.length > 0 && <Card as="section" className="page-stack"><h2>Earlier turns</h2>{submission.history.map((entry, index) => <details key={`${entry.submittedAt}-${index}`}><summary>Turn {index + 1} · {new Date(entry.submittedAt).toLocaleDateString()}{entry.review ? ` · ${entry.review.score}/${entry.review.max}` : ''}</summary><pre className="document-data mt-4">{entry.text}</pre><AttachmentList files={entry.files} />{entry.review && <div className="feedback-card mt-4"><span className="section-kicker">Feedback on this turn</span><p>{entry.review.feedback}</p></div>}</details>)}</Card>}
    <AssignmentFiles task={task} />
    <Card as="section" className="page-stack">
      <div className="panel-heading"><div><h2>Your work</h2><p className="muted">Write an answer, paste code, or describe the work you completed.</p></div><span className="muted">{saveState === 'failed' ? 'Could not save · your text is still here' : dirty ? 'Saving draft…' : 'Draft saved on this device'}</span></div>
      <label>Your answer<textarea rows="10" value={text} onChange={event => {
        const value = event.target.value;
        setText(value);
        if (conflict) {
          markUnsaved(`draft:${id}`, true, { kind: 'draft', taskId: id, studentId: task.studentId, text: value });
          setSaveState('failed');
        } else {
          const saved = dispatch({ type: 'draft', id, text: value });
          setSaveState(saved ? 'saved' : 'failed');
          markUnsaved(`draft:${id}`, !saved, { kind: 'draft', taskId: id, studentId: task.studentId, text: value });
        }
        setMessage('');
        setConfirm(false);
      }} placeholder="Show your thinking here…" /></label>
      {saveState === 'failed' && <p className="notice" role="alert">Your answer is still on screen, but this browser could not save it. Use “Save draft” to retry before leaving.</p>}
      {conflict && <div className="notice" role="alert"><p>A newer draft was saved elsewhere while this copy could not be saved. Choose which version to keep.</p><div className="button-row mt-3"><Button variant="secondary" onClick={useLatestDraft}>Use latest saved draft</Button><Button variant="primary" onClick={saveDraft}>Keep mine and retry save</Button></div></div>}
      <p className="muted">Turn in a written answer, attached files, or both. Your educator can download the files when reviewing your work.</p>
          <div className="button-row"><Button variant="secondary" onClick={saveDraft}>Save draft</Button><Button variant="primary" disabled={!text.trim() && !attachedFiles.length || conflict} onClick={() => setConfirm(true)}>{submission ? 'Turn in updated work' : 'Turn in work'}</Button></div>
      {confirm && <div className="notice"><p>{submission ? 'Your previous turn, including educator feedback, will stay in the revision history. This sends your updated work for a new review.' : 'Ready for your educator to review this work?'}</p><div className="button-row mt-3"><Button variant="primary" disabled={conflict} onClick={turnIn}>Confirm turn in</Button><Button variant="ghost" onClick={() => setConfirm(false)}>Keep working</Button></div></div>}
      {message && <p role="status" className="notice success">{message}</p>}
    </Card>
    {submission && <details className="card panel"><summary>Current submitted work · {new Date(submission.submittedAt).toLocaleDateString()}</summary><pre className="document-data mt-4">{submission.text}</pre><AttachmentList files={submission.files} /></details>}
  </div>;
}
