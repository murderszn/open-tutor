import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { taskReading } from '../../data/content.js';
import { useClassroom } from '../../state/Classroom.jsx';
import { reconcileEditorValue } from '../../state/editorSync.js';
import { classifyTaskInteraction } from '../../lib/taskInteraction.js';
import { buildAssignmentQuiz, decodeQuizDraft, isQuizDraft } from '../../lib/assignmentQuiz.js';
import { stripAssignmentQuizAnswers } from '../../lib/assignmentQuizSource.js';
import { assignmentMaterials, assignmentScheduleLabel, missingAssignmentMaterials } from '../../lib/assignmentMaterials.js';
import { isChessTask } from '../../lib/scheduleDates.js';
import { stripTitleEmojis } from '../../lib/displayTitle.js';
import Document from '../../components/Document.jsx';
import TaskInstructions from '../../components/TaskInstructions.jsx';
import AssignmentFiles, { AttachmentList } from '../../components/AssignmentFiles.jsx';
import { EmptyState, PageHeader, Status, Button, Card } from '../../components/AppUI.jsx';
import { FocusTimer } from '../../components/student/FocusToolBelt.jsx';
import QuizWorkspace from '../../components/student/QuizWorkspace.jsx';
import AcknowledgeWorkspace from '../../components/student/AcknowledgeWorkspace.jsx';
import AssignmentStudyMaterials from '../../components/student/AssignmentStudyMaterials.jsx';
import ScratchPad from '../../components/student/ScratchPad.jsx';
import '../../styles/assignment-runner.css';

export default function AssignmentRunner() {
  const { id } = useParams();
  const { data, student, dispatch, markUnsaved } = useClassroom();
  const nickSlug = student?.nickname ? `learning-center-${student.nickname.toLowerCase()}` : '';
  const task = data.tasks.find(item => item.id === id && (item.studentId === student?.id || (nickSlug && item.studentId === nickSlug)));
  const assignment = useMemo(() => taskReading(task), [task]);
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
  const [documentContent, setDocumentContent] = useState(null);
  const previousSavedText = useRef(persistedText);
  const interaction = useMemo(
    () => (task ? classifyTaskInteraction(task, assignment, student?.grade) : null),
    [task, assignment, student?.grade]
  );
  const mode = interaction?.mode;
  const isQuiz = mode === 'quiz' || mode === 'math-mc';
  const readingReady = Boolean(documentContent?.body?.trim());
  const waitingForReading = Boolean(assignment && !documentContent);
  const materials = !waitingForReading ? assignmentMaterials(task) : null;
  const hasBuiltInWork = mode === 'math-mc' || Boolean(interaction?.starterContent);
  const missingLinkedReading = assignment && !readingReady && !materials && !hasBuiltInWork;
  const needsMaterials = task && !waitingForReading && (missingLinkedReading ||
    missingAssignmentMaterials(task, materials?.reading || documentContent?.body, hasBuiltInWork));
  const transformBody = isQuiz ? stripAssignmentQuizAnswers : undefined;
  const quiz = useMemo(() => {
    if (mode !== 'quiz' || (assignment && !documentContent)) return null;
    return buildAssignmentQuiz(task, student?.grade, assignment, documentContent?.body, interaction.starterContent, readingReady ? undefined : materials?.prompts);
  }, [mode, task, student?.grade, assignment, documentContent, interaction, materials?.prompts, readingReady]);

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

  function useLatestDraft() {
    setText(persistedText);
    setSaveState('saved');
    setConflict(false);
    markUnsaved(`draft:${id}`, false);
    setMessage('Using the latest saved draft.');
  }
  function trackSave(saved, value) {
    setSaveState(saved ? 'saved' : 'failed');
    markUnsaved(`draft:${id}`, !saved, { kind: 'draft', taskId: id, studentId: task.studentId, text: value });
    return saved;
  }
  function saveDraftValue(value, replaceConflict = false) {
    setText(value);
    setMessage('');
    setConfirm(false);
    const saved = (!conflict || replaceConflict) && dispatch({ type: 'draft', id, text: value });
    if (saved) setConflict(false);
    return trackSave(saved, value);
  }
  function turnIn(submissionText, draftText = submissionText) {
    if (conflict) return false;
    const submitted = dispatch({ type: 'submit', id, text: submissionText, draftText, at: new Date().toISOString() });
    if (submitted) {
      setText(draftText);
      setConfirm(false);
      setMessage('Work turned in for educator review.');
    }
    return trackSave(submitted, draftText);
  }
  function acknowledgeTask(noteText) {
    if (conflict) return false;
    const note = noteText.trim();
    const saved = dispatch({ type: 'acknowledge', id, note, at: new Date().toISOString() });
    if (saved) setText(note);
    return trackSave(saved, noteText);
  }
  function unacknowledgeTask() {
    return dispatch({ type: 'unacknowledge', id, at: new Date().toISOString() });
  }

  const workText = isQuizDraft(text) ? decodeQuizDraft(text).scratchNotes : text;

  return <div className="page-stack">
    <Link className="back-link" to="/student/today">← My learning plan</Link>
    <PageHeader eyebrow={`${task.subject} / ${assignmentScheduleLabel(task)}`} title={stripTitleEmojis(task.title)} description={`About ${task.minutes || 25} minutes${task.due && !isChessTask(task) ? ` · Due ${task.due}` : ''}`} actions={<Status value={task.status} />} />
    <div className="button-row"><Button variant="secondary" onClick={() => { setTimerOpened(true); setTools(value => !value); }} aria-expanded={tools}>Focus timer</Button><Button variant="secondary" onClick={() => setHint(value => !value)} aria-expanded={hint}>Help me get started</Button></div>
    {timerOpened && <div className="focus-panel" hidden={!tools}><FocusTimer key={id} /></div>}
    {hint && <div className="notice"><strong>Try these three steps</strong><ol className="list-decimal pl-5 mt-2"><li>Read the instructions and say the goal in your own words.</li><li>Write down what you already know and try one small example.</li><li>Show your educator the exact step where you got stuck.</li></ol></div>}
    {assignment ? <Card as="section"><Document path={assignment.path} transformBody={transformBody} onContent={setDocumentContent} /></Card> : task.instructions?.trim() && <Card as="section"><h2>Your task</h2><TaskInstructions task={task} transformBody={transformBody} /></Card>}
    {assignment && task.instructions && <Card as="section"><h2>From your educator</h2><TaskInstructions task={task} assignment={assignment} transformBody={transformBody} /></Card>}
    <AssignmentStudyMaterials materials={materials} heading={isChessTask(task) ? 'Play and review' : 'Assignment materials'} showReading={!readingReady} />
    {interaction.hasLegacyFolderNote && (
      <div className="notice">
        <strong>Complete this task in OpenTutor.</strong> Turn in your work on this page.
      </div>
    )}
    {mode === 'activity' && interaction.starterContent && (
      <section className="starter-box">
        <strong>{interaction.starterContent.title}</strong>
        <p style={{ fontSize: '13.5px', margin: 0 }}>{interaction.starterContent.intro}</p>
        <ul>
          {interaction.starterContent.items.map((item, idx) => <li key={idx}>{item}</li>)}
        </ul>
      </section>
    )}
    {submission?.review && !submission?.acknowledged && <section className="feedback-card"><span className="section-kicker">Feedback from your educator</span><h2>{submission.review.score} / {submission.review.max}</h2><p className="whitespace-pre-wrap">{submission.review.feedback}</p>{task.status === 'In Progress' && <p>Make your changes below, then turn in your revised work.</p>}</section>}
    {submission?.history?.length > 0 && <Card as="section" className="page-stack"><h2>Earlier turns</h2>{submission.history.map((entry, index) => <details key={`${entry.submittedAt}-${index}`}><summary>Turn {index + 1} · {new Date(entry.submittedAt).toLocaleDateString()}{entry.review ? ` · ${entry.review.score}/${entry.review.max}` : ''}</summary><pre className="document-data mt-4">{entry.text}</pre><AttachmentList files={entry.files} />{entry.review && <div className="feedback-card mt-4"><span className="section-kicker">Feedback on this turn</span><p>{entry.review.feedback}</p></div>}</details>)}</Card>}

    {saveState === 'failed' && !conflict && <p className="notice" role="alert">Your draft is still on screen. Try saving again before leaving.</p>}
    {conflict && <div className="notice" role="alert"><p>A draft saved elsewhere is newer. Choose which draft to keep.</p><div className="button-row mt-3"><Button type="button" variant="secondary" onClick={useLatestDraft}>Use latest saved draft</Button><Button type="button" onClick={() => saveDraftValue(text, true)}>Keep mine and retry save</Button></div></div>}

    {waitingForReading ? <p className="loading-state" role="status">Opening assignment materials…</p> : needsMaterials ? <Card as="section">
      <h2>Waiting for assignment materials</h2><p>Ask your educator to add the reading, video, or activity directions to this task.</p>
    </Card> : isQuiz ? (
      mode === 'quiz' && !quiz ? <p className="loading-state" role="status">Preparing assignment questions…</p> : <QuizWorkspace
        key={id}
        task={task}
        grade={student?.grade || assignment?.grade || '5'}
        quiz={quiz}
        path={task.instructionPath || assignment?.path}
        draftText={text}
        submission={submission}
        saveState={saveState}
        conflict={conflict}
        onSaveDraft={saveDraftValue}
        onSubmitQuiz={turnIn}
      />
    ) : mode === 'acknowledge' ? (
      <AcknowledgeWorkspace
        key={id}
        task={task}
        config={interaction}
        note={workText.startsWith('Acknowledged completed by learner.') ? '' : workText}
        submission={submission}
        conflict={conflict}
        onSaveDraftNote={saveDraftValue}
        onAcknowledge={acknowledgeTask}
        onUnacknowledge={unacknowledgeTask}
      />
    ) : (
      <>
        {interaction.needsSketchPad && (
          <ScratchPad
            key={`sketch-${id}`}
            defaultSketchOpen
            value={workText}
            onChange={saveDraftValue}
            title="Sketch pad & activity notes"
            placeholder="Describe your diagram or record what you observed…"
          />
        )}
        <AssignmentFiles task={task} />
        <Card as="section" className="page-stack">
          <div className="panel-heading"><div><h2>Your activity work</h2><p className="muted">Attach a file, describe what you made or observed, or do both.</p></div><span className="runner-mode-tag">Activity</span></div>
          {!interaction.needsSketchPad && <label>Activity notes<textarea rows="5" value={workText} onChange={event => saveDraftValue(event.target.value)} placeholder="Record your results or describe the work you completed…" /></label>}
          <div className="button-row">
            <Button type="button" variant="secondary" disabled={conflict} onClick={() => { if (saveDraftValue(workText)) setMessage('Draft saved.'); }}>Save draft</Button>
            <Button type="button" disabled={(!workText.trim() && !attachedFiles.length) || conflict} onClick={() => setConfirm(true)}>{submission ? 'Turn in updated work' : 'Turn in activity'}</Button>
            {interaction.isHandsOnOrOffline && !workText.trim() && !attachedFiles.length && (
              <Button
                variant="secondary"
                type="button"
                disabled={conflict}
                onClick={() => turnIn('Completed this activity on paper or in person.')}
              >
                I completed this on paper or in person
              </Button>
            )}
          </div>
          {confirm && <div className="notice"><p>Ready for your educator to review this work?</p><div className="button-row mt-3"><Button type="button" disabled={conflict} onClick={() => turnIn(workText)}>Confirm turn in</Button><Button type="button" variant="ghost" onClick={() => setConfirm(false)}>Keep working</Button></div></div>}
          {message && <p role="status" className="notice success">{message}</p>}
        </Card>
      </>
    )}
    {mode !== 'activity' && !submission && attachedFiles.length > 0 && <Card as="section"><h2>Previously attached files</h2><AttachmentList files={attachedFiles} /></Card>}
    {submission && !submission.acknowledged && <details className="card panel"><summary>Current submitted work · {new Date(submission.submittedAt).toLocaleDateString()}</summary><pre className="document-data mt-4">{submission.text}</pre><AttachmentList files={submission.files} /></details>}
  </div>;
}
