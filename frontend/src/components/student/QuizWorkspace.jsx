import { useMemo, useState } from 'react';
import {
  decodeQuizDraft,
  encodeQuizDraft,
  formatQuizSubmission,
  gradeAssignmentQuiz,
  hasQuizKey,
  isQuizDraft,
} from '../../lib/assignmentQuiz.js';
import { formatMathSubmissionText, generateMathQuiz } from '../../lib/mathQuizGenerator.js';
import { Button, Card } from '../AppUI.jsx';
import { MarkdownContent } from '../Document.jsx';
import ScratchPad from './ScratchPad.jsx';

function QuizQuestion({ question, number, taskId, path, answer, locked, checked, onAnswer }) {
  const [hintOpen, setHintOpen] = useState(false);
  const { id, prompt, choices, correctIndex, hint, explanation } = question;
  const revealed = checked && hasQuizKey(question) && Number.isInteger(answer);
  const right = revealed && answer === correctIndex;
  const questionLabel = `${taskId}-${id}-prompt`;
  return <fieldset className={`mc-question-card${revealed ? right ? ' is-correct' : ' is-wrong' : ''}`} aria-labelledby={questionLabel}>
    <legend className="sr-only">Question {number}</legend>
    <div className="mc-question-head">
      <div>
        <span className="mc-question-num">Question {number}</span>
        <div id={questionLabel} className="mc-question-prompt"><MarkdownContent body={prompt} path={path} /></div>
      </div>
      {hint && <Button type="button" variant="ghost" onClick={() => setHintOpen(open => !open)} aria-expanded={hintOpen}>
        {hintOpen ? 'Hide hint' : 'Hint'}
      </Button>}
    </div>
    {hintOpen && <p className="mc-hint-box"><strong>Hint:</strong> {hint}</p>}
    {choices ? <div className="mc-choices-grid">
      {choices.map((choice, index) => (
        <label className={`mc-choice-btn${index === answer ? ' selected' : ''}${revealed && index === correctIndex && !right ? ' correct-reveal' : ''}`} key={index}>
          <input className="sr-only" type="radio" name={`${taskId}-${id}`} checked={answer === index} disabled={locked} onChange={() => onAnswer(index)} />
          <span className="mc-choice-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
          <span>{choice}</span>
        </label>
      ))}
    </div> : <label>Your response<textarea rows={4} value={typeof answer === 'string' ? answer : ''} onChange={event => onAnswer(event.target.value)} readOnly={locked} /></label>}
    {revealed && <div className="mc-explain-box">
      <strong>{right ? 'Correct' : `Correct answer · ${choices[correctIndex]}`}</strong>
      {explanation && <p>{explanation}</p>}
    </div>}
  </fieldset>;
}

export default function QuizWorkspace({
  task, grade, quiz: authoredQuiz, path, draftText, submission, saveState, conflict, onSaveDraft, onSubmitQuiz,
}) {
  const math = !authoredQuiz;
  const attempt = useMemo(() => decodeQuizDraft(draftText).attempt, [draftText]);
  const quiz = useMemo(() => authoredQuiz || generateMathQuiz(task, grade, attempt), [authoredQuiz, task, grade, attempt]);
  const legacySummary = draftText === submission?.text && /^(?:Math Quiz|Assignment quiz):/.test(draftText);
  const draft = useMemo(() => decodeQuizDraft(legacySummary ? '' : draftText, quiz), [draftText, legacySummary, quiz]);
  const { answers, scratchNotes } = draft;
  const gradeResult = gradeAssignmentQuiz(quiz, answers);
  const { answeredCount, total, correct, scorable } = gradeResult;
  const locked = task.status === 'Submitted' || task.status === 'Completed';
  const [showCheck, setShowCheck] = useState(false);
  const [confirmAction, setConfirmAction] = useState('');
  const [message, setMessage] = useState('');
  const hasChoices = quiz.questions.some(question => question.choices);
  const hasWritten = quiz.questions.some(question => !question.choices);

  function save(update) {
    return onSaveDraft(encodeQuizDraft({ ...draft, ...update }));
  }

  function startFresh() {
    save({ attempt: attempt + 1, answers: {} });
    setShowCheck(false);
    setConfirmAction('');
    setMessage('A new practice set is ready.');
  }

  function turnIn() {
    const summary = math ? formatMathSubmissionText(quiz, answers, scratchNotes) : formatQuizSubmission(quiz, answers, scratchNotes);
    if (onSubmitQuiz(summary, encodeQuizDraft(draft))) {
      setConfirmAction('');
      setMessage('Quiz turned in for review.');
    }
  }

  if (locked && !isQuizDraft(draftText)) {
    return <Card as="section"><h2>Quiz</h2><p className="muted">Your earlier work is in the submission record below.</p></Card>;
  }

  return <Card as="section" className="page-stack quiz-workspace" aria-label="Assignment quiz">
    <header className="runner-badge-row">
      <div>
        <h2>{math ? quiz.topicLabel : hasChoices ? (hasWritten ? 'Multiple choice & written quiz' : 'Assignment quiz') : 'Written quiz'}</h2>
        <p className="muted">{answeredCount} of {total} answered{locked ? ' · Turned in' : saveState === 'failed' ? ' · Save failed' : ' · Progress autosaved'}</p>
      </div>
      <div className="button-row">
        {scorable > 0 && !locked && <Button type="button" variant="secondary" onClick={() => setShowCheck(open => !open)} aria-expanded={showCheck}>
          {showCheck ? 'Hide answer check' : 'Check my answers'}
        </Button>}
        {math && !locked && <Button type="button" variant="ghost" onClick={() => answeredCount ? setConfirmAction('restart') : startFresh()}>
          New practice set
        </Button>}
      </div>
    </header>
    <progress className="mc-progress-bar" max={total} value={answeredCount} aria-label="Quiz questions answered" />
    {confirmAction === 'restart' && <div className="notice">
      <p>Start a new set? Your notes will carry over.</p>
      <div className="button-row mt-3"><Button type="button" onClick={startFresh}>Start new set</Button><Button type="button" variant="ghost" onClick={() => setConfirmAction('')}>Keep working</Button></div>
    </div>}
    {(showCheck || locked) && scorable > 0 && <p className="notice" role="status">
      <strong>{correct} of {scorable} answers correct</strong>{scorable < total && ' · Your educator will review the other answers.'}
    </p>}
    {scorable < total && !showCheck && !locked && <p className="muted">{scorable ? 'Your educator will review answers without an instant check.' : 'Your educator will review your answers after turn-in.'}</p>}

    <div className="mc-question-list">
      {quiz.questions.map((question, index) => <QuizQuestion
        key={`${attempt}-${question.id}`} question={question} number={index + 1} taskId={task.id} path={path}
        answer={answers[question.id]} locked={locked} checked={showCheck || locked}
        onAnswer={value => {
          save({ answers: { ...answers, [question.id]: value } });
          setConfirmAction('');
          setMessage('');
        }}
      />)}
    </div>

    <ScratchPad
      showMathSymbols={math} value={scratchNotes} onChange={value => save({ scratchNotes: value })} readOnly={locked}
      placeholder={math ? 'Show your steps, jot down a reminder, or open the sketch pad…' : 'Collect evidence, plan an answer, or jot down a question…'}
    />
    {!locked && <>
      <div className="button-row">
        <Button type="button" variant="secondary" disabled={conflict} onClick={() => {
          if (save({})) setMessage('Quiz progress saved.');
        }}>Save progress</Button>
        <Button type="button" disabled={!answeredCount || conflict} onClick={() => setConfirmAction('submit')}>
          {submission ? 'Turn in revised quiz' : `Turn in quiz (${answeredCount}/${total})`}
        </Button>
      </div>
      {confirmAction === 'submit' && <div className="notice">
        <p>{answeredCount < total ? `You’ve answered ${answeredCount} of ${total} questions. Ready to turn it in?` : 'Ready to send your answers and notes to your educator?'}</p>
        <div className="button-row mt-3"><Button type="button" disabled={conflict} onClick={turnIn}>Confirm turn in</Button><Button type="button" variant="ghost" onClick={() => setConfirmAction('')}>Keep working</Button></div>
      </div>}
    </>}
    {message && <p role="status" className="notice success">{message}</p>}
  </Card>;
}
