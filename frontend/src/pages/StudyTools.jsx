import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useClassroom } from '../state/Classroom.jsx';
import { reconcileEditorValue } from '../state/editorSync.js';
import { PageHeader, LearnerSelect, Card, Button, BrandMark } from '../components/AppUI.jsx';
import { FocusTimer, Calculator } from '../components/student/FocusToolBelt.jsx';
import { FractionExplorer, UnitConverter, MathPractice } from '../components/tools/LearningTools.jsx';
import RecallGame from '../components/tools/RecallGame.jsx';
import '../styles/study-tools.css';

const TOOLS = [
  { id: 'focus', title: 'Focus timer', subtitle: 'Plan a focus session', mark: 'm02-crosshair', tip: 'Pick a task and start a session. Flip the cube to see your breaks or today’s progress.', component: FocusTimer },
  { id: 'calculator', title: 'Calculator', subtitle: 'Check your arithmetic', mark: 'm01-plus', tip: 'Type a calculation or use the keypad. Use parentheses to group parts of a calculation.', component: Calculator },
  { id: 'fractions', title: 'Fraction explorer', subtitle: 'Compare equal parts', mark: 'm29-bars', tip: 'Explore equal parts, combine fractions, and see how to simplify your answer.', component: FractionExplorer },
  { id: 'convert', title: 'Unit converter', subtitle: 'Convert measurements', mark: 'm14-arrow-return', tip: 'Move between metric and US units, or compare time and temperature.', component: UnitConverter },
  { id: 'flashcards', title: 'Flashcards & trivia', subtitle: 'Play or build a deck', mark: 'm07-star', tip: 'Pick a topic, mix them up, or make your own cards. Play recall or multiple-choice trivia.', component: RecallGame },
  { id: 'practice', title: 'Math practice', subtitle: 'Try a skill at your pace', mark: 'm08-bolt', tip: 'Choose a skill and try a few questions. There’s no time limit, and you can use a hint if you get stuck.', component: MathPractice },
  { id: 'notes', title: 'Scratchpad', subtitle: 'Save ideas and questions', mark: 'm31-dashes', tip: 'Make a plan, show your thinking, or save a question for later. Notes save on this device.' },
];
export default function StudyTools() {
  const { data, student, dispatch, markUnsaved } = useClassroom();
  const [searchParams, setSearchParams] = useSearchParams();
  const active = TOOLS.find(tool => tool.id === searchParams.get('tool')) || TOOLS[0];
  const activeTool = active.id;
  function selectTool(id) {
    setSearchParams(current => {
      const next = new URLSearchParams(current);
      next.set('tool', id);
      return next;
    }, { replace: true });
  }
  const id = student?.id || 'educator';
  const [note, setNote] = useState(data.notes[id] || '');
  const [message, setMessage] = useState('');
  const [saveState, setSaveState] = useState('saved');
  const [conflict, setConflict] = useState(false);
  const persistedNote = data.notes[id] || '';
  const previousSavedNote = useRef(persistedNote);

  useEffect(() => {
    const result = reconcileEditorValue({
      localValue: note,
      previousSavedValue: previousSavedNote.current,
      incomingSavedValue: persistedNote,
      hasFailedSave: saveState === 'failed',
    });
    previousSavedNote.current = result.previousSavedValue;
    if (!result.changed) return;
    setConflict(result.conflict);
    if (!result.conflict) {
      if (result.localValue !== note) {
        setNote(result.localValue);
        setMessage('A newer saved note was loaded from another tab.');
      }
      setSaveState('saved');
      markUnsaved(`note:${id}`, false);
    }
  }, [id, markUnsaved, note, persistedNote, saveState]);

  function saveNotes(text = note) {
    const saved = dispatch({ type: 'note', id, text });
    setSaveState(saved ? 'saved' : 'failed');
    markUnsaved(`note:${id}`, !saved, { kind: 'note', noteId: id, ownerId: id, text });
    if (saved) setConflict(false);
    setMessage(saved ? 'Notes saved on this device.' : 'Notes could not be saved. Your text is still here; retry before leaving.');
  }
  function useLatestNote() {
    setNote(persistedNote);
    setSaveState('saved');
    setConflict(false);
    markUnsaved(`note:${id}`, false);
    setMessage('Using the latest saved note.');
  }
  function changeNote(event) {
    const text = event.target.value;
    setNote(text);
    if (conflict) {
      markUnsaved(`note:${id}`, true, { kind: 'note', noteId: id, ownerId: id, text });
      setSaveState('failed');
      return;
    }
    const saved = dispatch({ type: 'note', id, text });
    setSaveState(saved ? 'saved' : 'failed');
    markUnsaved(`note:${id}`, !saved, { kind: 'note', noteId: id, ownerId: id, text });
    setMessage(saved ? 'Saved on this device.' : 'Could not save. Your notes are still here.');
  }
  return <div className="page-stack study-tools-page">
    <PageHeader eyebrow="Learning workshop" title="Study tools" description="Set a timer, work through a problem, practice what you know, or save an idea for later." actions={<LearnerSelect />} />
    <div className="toolkit-layout">
      <nav className="toolkit-rail" aria-labelledby="toolkit-title">
        <div className="toolkit-rail-heading">
          <h2 id="toolkit-title">Your toolkit</h2>
          <span className="tool-counter">{TOOLS.length} tools</span>
        </div>
        <div className="toolkit-choices">
          {TOOLS.map(tool => (
            <button
              type="button"
              key={tool.id}
              className="tool-choice"
              aria-pressed={activeTool === tool.id}
              aria-controls={`tool-${tool.id}`}
              onClick={() => selectTool(tool.id)}
            >
              <span className="tool-choice-icon"><BrandMark name={tool.mark} /></span>
              <span className="tool-choice-text"><strong>{tool.title}</strong><small>{tool.subtitle}</small></span>
            </button>
          ))}
        </div>
        <div className="toolkit-rail-tips">
          <strong>Study habits</strong>
          <ul>
            <li><span aria-hidden="true">1</span>Pick one task before you start the timer.</li>
            <li><span aria-hidden="true">2</span>Switch tools any time — the timer keeps going.</li>
            <li><span aria-hidden="true">3</span>Finish with a quick recap in the scratchpad.</li>
          </ul>
        </div>
        <p className="toolkit-rail-note">The timer keeps running while you use other tools.</p>
      </nav>
      <section className="toolkit-workspace" aria-labelledby="workbench-title">
        <header className="workbench-heading">
          <span className="workbench-mark"><BrandMark name={active.mark} /></span>
          <div>
            <h2 id="workbench-title">{active.title}</h2>
            <p>{active.tip}</p>
          </div>
        </header>
        {TOOLS.filter(tool => tool.component).map(({ id: toolId, component: Tool }) => (
          <div key={toolId} id={`tool-${toolId}`} className="tool-panel" hidden={activeTool !== toolId}>
            <Tool {...(toolId === 'focus' ? { inToolkit: true } : {})} />
          </div>
        ))}
        <div id="tool-notes" className="tool-panel" hidden={activeTool !== 'notes'}>
          <Card className="tool-body scratchpad">
            <div className="scratchpad-heading">
              <label htmlFor="scratchpad-note">{student ? `${student.nickname}’s notes` : 'Your notes'}</label>
              <span className="tool-counter">{note.trim() ? note.trim().split(/\s+/).length : 0} words · {note.length} characters</span>
            </div>
            <textarea id="scratchpad-note" rows="8" value={note} onChange={changeNote} placeholder="Write an idea, a question, or your next step…" />
            {saveState === 'failed' && <p className="notice" role="alert">Your notes are still on screen. Use “Save notes” to retry before leaving.</p>}
            {conflict && (
              <div className="notice" role="alert">
                <p>A newer note was saved in another tab. Choose which version to keep.</p>
                <div className="button-row mt-3">
                  <Button type="button" variant="secondary" onClick={useLatestNote}>Use latest saved note</Button>
                  <Button type="button" onClick={() => saveNotes()}>Keep mine and retry save</Button>
                </div>
              </div>
            )}
            <div className="button-row">
              <Button type="button" onClick={() => saveNotes()}>Save notes</Button>
              <span role="status" className="muted">{message}</span>
            </div>
          </Card>
        </div>
      </section>
    </div>
  </div>;
}
