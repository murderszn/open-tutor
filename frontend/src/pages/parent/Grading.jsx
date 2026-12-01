import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useClassroom } from '../../state/Classroom.jsx';
import { runAgents } from '../../lib/agentRunner.js';
import { parseAssignmentQuizScore } from '../../lib/assignmentQuiz.js';
import { parseMathSubmissionScore } from '../../lib/mathQuizGenerator.js';
import { stripTitleEmojis } from '../../lib/displayTitle.js';
import { EmptyState, LearnerSelect, NeedsLearner, PageHeader, Status, Card, Button, Select } from '../../components/AppUI.jsx';
import { AttachmentList } from '../../components/AssignmentFiles.jsx';

function Review({ task, submission, student, joinCode }) {
  const { dispatch } = useClassroom();
  const quizScore = submission.review ? null : (submission.text.startsWith('Math Quiz: ')
    ? parseMathSubmissionScore(submission.text) : parseAssignmentQuizScore(submission.text));
  const [score, setScore] = useState(submission.review?.score ?? quizScore?.score ?? '');
  const [max, setMax] = useState(submission.review?.max ?? quizScore?.max ?? 10);
  const [feedback, setFeedback] = useState(submission.review?.feedback || '');
  const [revise, setRevise] = useState(false);
  const [message, setMessage] = useState('');
  const [aiDrafting, setAiDrafting] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiError, setAiError] = useState('');

  function save(e) {
    e.preventDefault();
    if (dispatch({
      type: 'review',
      id: task.id,
      revise,
      review: {
        score: Number(score),
        max: Number(max),
        feedback: feedback.trim(),
        reviewedAt: new Date().toISOString(),
      },
    })) {
      setMessage(revise ? 'Feedback saved. This task is back in the learner’s plan for revision.' : 'Review saved. This task is complete.');
    }
  }

  async function draftAiReview() {
    setAiDrafting(true);
    setAiError('');
    try {
      const res = await runAgents({
        mode: 'single',
        agentId: 'assessment-grader',
        grade: student?.grade,
        subject: task.subject,
        taskTitle: task.title,
        rubric: task.instructions || `Score out of ${max || 10} for conceptual clarity, evidence, and effort.`,
        submissionText: submission.text || '(Attachments only)',
        learnerContext: student ? { nickname: student.nickname, grade: student.grade, pacing: student.pacing } : null,
        prompt: `Evaluate ${student?.nickname || 'the learner'}'s submission for "${task.title}" against the criteria and suggest a score out of ${max || 10}.`,
        joinCode,
      });
      setAiSuggestion(res);
    } catch (err) {
      setAiError(err?.message || 'Could not draft AI rubric review.');
    } finally {
      setAiDrafting(false);
    }
  }

  function applyAiSuggestion() {
    if (!aiSuggestion) return;
    const parsed = aiSuggestion.suggestedReview;
    if (parsed?.score !== null && parsed?.score !== undefined) setScore(String(parsed.score));
    if (parsed?.max) setMax(parsed.max);
    if (typeof parsed?.recommendRevision === 'boolean') setRevise(parsed.recommendRevision);
    const cleanFeedback = parsed?.feedback
      ? `${parsed.feedback}${parsed.nextStep ? `\n\nNext step: ${parsed.nextStep}` : ''}`
      : aiSuggestion.finalOutput;
    setFeedback(cleanFeedback);
    setMessage('AI draft applied to the review form. Edit as needed and click Save review.');
  }

  return (
    <div className="review-grid">
      <Card as="section">
        <div className="panel-heading"><h2>Submitted work</h2><Status value={task.status} /></div>
        <h3>{stripTitleEmojis(task.title)}</h3>
        <p className="muted mb-4">Submitted {new Date(submission.submittedAt).toLocaleString()}</p>
        <pre className="document-data">{submission.text}</pre>
        <AttachmentList files={submission.files} />
        <Link className="back-link mt-5 inline-block" to={`/parent/tasks/${task.id}`}>View task and revision history →</Link>
      </Card>
      <Card as="form" className="page-stack" onSubmit={save}>
        <div className="panel-heading">
          <div>
            <h2>Your review</h2>
            <p className="muted">Use the assignment’s criteria and your judgment. Give one clear next step.</p>
            {quizScore && <p className="muted">Score suggested by the quiz’s answer key.</p>}
          </div>
          <Button type="button" variant="secondary" onClick={draftAiReview} disabled={aiDrafting}>
            {aiDrafting ? 'Drafting…' : '✨ Draft AI Rubric Review'}
          </Button>
        </div>
        {aiError && <p className="notice" role="alert">{aiError}</p>}
        {aiSuggestion && (
          <div className="notice page-stack">
            <div className="panel-heading">
              <strong>AI Rubric Draft {aiSuggestion.isSimulated ? '(Sandbox Preview)' : `(${aiSuggestion.model})`}</strong>
              <Button type="button" variant="primary" onClick={applyAiSuggestion}>Apply to Review Form</Button>
            </div>
            <pre className="document-data">{aiSuggestion.finalOutput}</pre>
          </div>
        )}
        <div className="form-grid">
          <label>Score<input type="number" min="0" max={max} step="0.1" required value={score} onChange={e => setScore(e.target.value)} /></label>
          <label>Out of<input type="number" min="1" step="0.1" required value={max} onChange={e => setMax(e.target.value)} /></label>
        </div>
        <label>Feedback<textarea required rows="7" value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="What worked well? What could they try next?" /></label>
        <label className="checkbox-label"><input type="checkbox" checked={revise} onChange={e => setRevise(e.target.checked)} />Ask for a revision before completing this task</label>
        <Button variant="primary" type="submit">Save review</Button>
        {message && <p className="notice success" role="status">{message}</p>}
      </Card>
    </div>
  );
}

export default function Grading() {
  const { data, student, dispatch } = useClassroom();
  const [selected, setSelected] = useState('');
  const [filter, setFilter] = useState('All submissions');
  const submissions = data.tasks.filter(task => {
    const submission = data.submissions[task.id];
    return submission && !submission.acknowledged;
  });
  const tasks = submissions.filter(t => t.studentId === student?.id);
  const shown = tasks.filter(t => filter === 'All submissions' || !data.submissions[t.id].review);
  const task = shown.find(t => t.id === selected) || shown[0];

  const otherStudentsWithPending = data.students.filter(
    s => s.id !== student?.id && submissions.some(t => t.studentId === s.id && !data.submissions[t.id].review)
  );

  return (
    <div className="page-stack">
      <PageHeader eyebrow="Teaching / Feedback" title="Work worth a closer look." description="Read a submission, draft evidence-based feedback with the Rubric Grader, and help your learner take the next step." actions={<LearnerSelect />} />
      {!student ? <NeedsLearner /> : <>
        {data.students?.length > 1 && (
          <div className="button-row" style={{ borderBottom: '1px solid var(--border-panel, #d6dce5)', paddingBottom: '12px' }}>
            {data.students.map(s => {
              const isSelected = s.id === student?.id;
              const pendingCount = submissions.filter(t => t.studentId === s.id && !data.submissions[t.id].review).length;
              return (
                <Button
                  key={s.id}
                  type="button"
                  variant={isSelected ? 'dark' : 'ghost'}
                  onClick={() => dispatch({ type: 'select', id: s.id })}
                >
                  <span>{s.avatar || '🦊'}</span>
                  <span>{s.nickname}</span>
                  {pendingCount > 0 ? (
                    <span style={{ background: '#fef08a', color: '#854d0e', padding: '1px 6px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700 }}>
                      {pendingCount} review{pendingCount === 1 ? '' : 's'}
                    </span>
                  ) : (
                    <small style={{ opacity: 0.7 }}>· Gr {s.grade}</small>
                  )}
                </Button>
              );
            })}
          </div>
        )}

        <div className="toolbar">
          <label className="inline-field">Review queue<Select value={filter} onChange={e => setFilter(e.target.value)}><option>All submissions</option><option>Awaiting review</option></Select></label>
          <p className="muted">{shown.length} submission{shown.length === 1 ? '' : 's'}</p>
        </div>

        {!shown.length ? (
          <div className="page-stack">
            <EmptyState
              title={`Caught up with ${student.nickname}`}
              description={otherStudentsWithPending.length > 0 ? `${otherStudentsWithPending.map(s => s.nickname).join(', ')} has submissions waiting for review.` : 'When your learner turns in work, it will appear here for review.'}
              to="/parent/schedule"
              action="View schedule"
            />
            {otherStudentsWithPending.length > 0 && (
              <div className="button-row justify-center">
                {otherStudentsWithPending.map(s => (
                  <Button key={s.id} variant="brand" onClick={() => dispatch({ type: 'select', id: s.id })}>
                    Review {s.nickname}’s submissions →
                  </Button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            <label className="card panel">Choose a submission<Select value={task.id} onChange={e => setSelected(e.target.value)}>{shown.map(t => <option key={t.id} value={t.id}>{stripTitleEmojis(t.title)} · {data.submissions[t.id].review ? 'Reviewed' : 'Awaiting review'}</option>)}</Select></label>
            <Review key={`${task.id}-${data.submissions[task.id].submittedAt}`} task={task} submission={data.submissions[task.id]} student={student} joinCode={data?.settings?.school?.joinCode} />
          </>
        )}
      </>}
    </div>
  );
}
