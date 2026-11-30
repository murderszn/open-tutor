import { useEffect, useRef, useState } from 'react';
import { useClassroom } from '../state/Classroom.jsx';
import { reconcileEditorValue } from '../state/editorSync.js';
import { PageHeader, LearnerSelect, Card, Button, BrandMark } from '../components/AppUI.jsx';
import { Pomodoro, Calculator } from '../components/student/FocusToolBelt.jsx';
import { FractionExplorer, UnitConverter, Flashcards, MathPractice } from '../components/tools/LearningTools.jsx';
import '../styles/study-tools.css';

const TOOLS = [
  { id: 'focus', title: 'Focus timer', subtitle: 'Make room for one small task', mark: 'm02-crosshair', group: 'Focus', tip: 'Pick a task, set your time, and give it your attention. Try five minutes for a small start.', component: Pomodoro },
  { id: 'calculator', title: 'Calculator', subtitle: 'Check your arithmetic', mark: 'm01-plus', group: 'Math', tip: 'Work it out first, then check your result. Use parentheses to group parts of a calculation.', component: Calculator },
  { id: 'fractions', title: 'Fraction explorer', subtitle: 'See the parts. Find the whole.', mark: 'm07-star', group: 'Math', tip: 'Explore equal parts, combine fractions, and see how to simplify your answer.', component: FractionExplorer },
  { id: 'convert', title: 'Unit converter', subtitle: 'A different way to measure', mark: 'm12-arrow-right', group: 'Math + science', tip: 'Move between metric and US units, or compare time and temperature.', component: UnitConverter },
  { id: 'flashcards', title: 'Flashcards', subtitle: 'A little recall goes a long way', mark: 'm07-star', group: 'Recall', tip: 'Try a ready-made deck or make your own. Think of the answer before you reveal it.', component: Flashcards },
  { id: 'practice', title: 'Math practice', subtitle: 'Build confidence, one question at a time', mark: 'm08-bolt', group: 'Practice', tip: 'Choose a skill and try a few questions. There’s no time limit, and a hint is here if you need it.', component: MathPractice },
  { id: 'notes', title: 'Scratchpad', subtitle: 'Keep ideas and questions close', mark: 'm01-plus', group: 'Write', tip: 'Make a plan, show your thinking, or save a question for later. Notes save on this device.' },
];
export default function StudyTools() {
  const { data, student, dispatch, markUnsaved } = useClassroom();
  const [activeTool, setActiveTool] = useState('focus');
  const active = TOOLS.find(tool => tool.id === activeTool);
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
    <PageHeader eyebrow="Tools / The learning workshop" title="A tool for your next step." description="Focus, figure it out, practice, or put a thought on paper. A little help for every kind of learning." actions={<LearnerSelect />} />
    <div className="toolkit-layout">
      <aside className="toolkit-rail"><div className="toolkit-rail-heading"><span className="section-kicker">Your toolkit</span><span className="tool-count">7 tools</span></div>
        <nav aria-label="Study tools">{TOOLS.map(tool => <button type="button" key={tool.id} className="tool-choice" aria-pressed={activeTool === tool.id} aria-controls={`tool-${tool.id}`} onClick={() => setActiveTool(tool.id)}><span className="tool-choice-icon"><BrandMark name={tool.mark} /></span><span><strong>{tool.title}</strong><small>{tool.subtitle}</small></span><span className="tool-choice-arrow" aria-hidden="true">↗</span></button>)}</nav>
        <p className="toolkit-rail-note">Switch tools without losing your work here. A running timer keeps going until you pause it.</p>
      </aside>
      <div className="toolkit-workspace"><div className="workbench-heading"><div><span className="section-kicker">{active.group} / Your workspace</span><h2 id="workbench-title">{active.title}</h2><p>{active.tip}</p></div><span className="workbench-mark"><BrandMark name={active.mark} /></span></div>
        {TOOLS.filter(tool => tool.component).map(({ id: toolId, component: Tool, title }) => <section key={toolId} id={`tool-${toolId}`} className="tool-panel" hidden={activeTool !== toolId} aria-label={title}><Tool /></section>)}
        <section id="tool-notes" className="tool-panel" hidden={activeTool !== 'notes'} aria-label="Scratchpad"><Card className="page-stack tool-body scratchpad"><div className="toolbar"><h3>{student ? `${student.nickname}’s notes` : 'Your notes'}</h3><span className="tool-counter">{note.trim() ? note.trim().split(/\s+/).length : 0} words · {note.length} characters</span></div><label>Your notes<textarea rows="8" value={note} onChange={changeNote} placeholder="Ideas, questions, a plan for the next small step…"/></label>{saveState==='failed' && <p className="notice" role="alert">Your notes are still on screen, but this browser could not save them. Use “Save notes” to retry before leaving.</p>}{conflict && <div className="notice" role="alert"><p>A newer note was saved elsewhere while this copy could not be saved. Choose which version to keep.</p><div className="button-row mt-3"><Button type="button" variant="secondary" onClick={useLatestNote}>Use latest saved note</Button><Button type="button" variant="primary" onClick={()=>saveNotes()}>Keep mine and retry save</Button></div></div>}<div className="button-row"><Button type="button" variant="primary" onClick={()=>saveNotes()}>Save notes</Button><span role="status" className="muted">{message}</span></div><p className="muted">Keep your notes in your classroom backup through Settings.</p></Card></section>
      </div>
    </div>
  </div>;
}
