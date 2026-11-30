import { useEffect, useRef, useState } from 'react';
import { Button, Card, Select } from '../AppUI.jsx';
import '../../styles/study-tools.css';
import { useClassroom } from '../../state/Classroom.jsx';
import { getPreferences, preferenceOwner } from '../../state/preferences.js';
import { calculateExpression } from '../../lib/studyMath.js';

const MODES = { focus: { label: 'Focus', minutes: 15 }, short: { label: 'Short break', minutes: 5 }, long: { label: 'Long break', minutes: 10 } };
const formatClock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export function Pomodoro() {
  const { data } = useClassroom();
  const defaultMinutes = getPreferences(data, preferenceOwner(data)).focusMinutes;
  const [mode, setMode] = useState('focus');
  const [minutes, setMinutes] = useState(defaultMinutes);
  const [remaining, setRemaining] = useState(defaultMinutes * 60);
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState('Choose one small task. Start when you’re ready.');
  const deadline = useRef(0);
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) { setRunning(false); setNote(mode === 'focus' ? 'Time’s up. Nice work! Take a short break.' : 'Break complete. Ready for the next small step?'); }
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [running, mode]);
  function reset(nextMinutes = minutes) {
    setRunning(false); setMinutes(nextMinutes); setRemaining(nextMinutes * 60);
    setNote('Ready for a fresh session.');
  }
  function toggle() {
    if (running) {
      setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
      setRunning(false); setNote('Paused. Come back when you’re ready.');
    } else {
      const duration = remaining || minutes * 60;
      deadline.current = Date.now() + duration * 1000;
      setRemaining(duration); setRunning(true); setNote('One task at a time. You’ve got this.');
    }
  }
  return <Card className="focus-timer tool-body" aria-label="Focus timer">
    <div className="tool-segments">{Object.entries(MODES).map(([key, item]) => <button type="button" key={key} aria-pressed={mode === key} onClick={() => { setMode(key); reset(key === 'focus' ? defaultMinutes : item.minutes); }}>{item.label}</button>)}</div>
    <div className="timer-display"><span className="section-kicker">{MODES[mode].label} session</span><p role="timer" aria-live="off" aria-label={`${formatClock(remaining)} remaining`}>{formatClock(remaining)}</p><span className={`timer-state ${running ? 'is-running' : ''}`}><i aria-hidden="true" />{running ? 'In progress' : remaining === 0 ? 'Complete' : 'Ready when you are'}</span></div>
    <div className="timer-progress" aria-hidden="true"><span style={{ width: `${100 * (1 - remaining / (minutes * 60))}%` }} /></div>
    <div className="timer-controls"><label>Session length<Select value={minutes} disabled={running} onChange={e => reset(Number(e.target.value))}>{[5, 10, 15, 20, 25, 30].map(n => <option value={n} key={n}>{n} minutes</option>)}</Select></label><div className="button-row"><Button type="button" onClick={toggle} aria-label={running ? 'Pause timer' : 'Start timer'}>{running ? 'Pause' : remaining === 0 ? 'Start again' : 'Start session'} {running ? 'Ⅱ' : '→'}</Button><Button type="button" variant="secondary" onClick={() => reset()}>Reset</Button></div></div>
    <p className="tool-feedback muted" role="status">{note}</p>
  </Card>;
}

const KEYS = ['(', ')', '%', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
export function Calculator() {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const input = useRef(null);
  function evaluate(event) {
    event?.preventDefault();
    try { setResult(calculateExpression(expr)); setError(''); }
    catch (e) { setError(e.message); setResult(null); }
  }
  function edit(value) { setExpr(value); setError(''); setResult(null); }
  function key(value) {
    if (value === '=') { evaluate(); return; }
    if (value === '⌫') { edit(expr.slice(0, -1)); return; }
    const element = input.current;
    const start = element?.selectionStart ?? expr.length;
    const end = element?.selectionEnd ?? expr.length;
    edit(expr.slice(0, start) + value + expr.slice(end));
    requestAnimationFrame(() => { element?.focus(); element?.setSelectionRange(start + value.length, start + value.length); });
  }
  return <Card className="tool-body calculator-tool" aria-label="Calculator">
    <form onSubmit={evaluate}><label>Calculation<input ref={input} type="text" inputMode="decimal" value={expr} maxLength={200} onChange={e => edit(e.target.value)} placeholder="e.g. (12 + 8) × 3" aria-describedby="ot-calc-help" aria-invalid={Boolean(error)} aria-errormessage={error ? "ot-calc-error" : undefined} /></label><p id="ot-calc-help" className="muted mt-3">Use the keypad or type. Parentheses work; % gives the remainder.</p>
      <div className="calculator-keypad">{KEYS.map(value => <button key={value} type="button" className={value === '=' ? 'equals-key' : ['÷', '×', '−', '+'].includes(value) ? 'operator-key' : ''} aria-label={value === '⌫' ? 'Backspace' : value === '=' ? 'Equals' : value} onClick={() => key(value)}>{value}</button>)}</div>
      <div className="button-row"><Button type="submit">Calculate →</Button><Button type="button" variant="secondary" onClick={() => edit('')}>Clear</Button></div>
    </form>
    <div className="tool-result" role="status"><span className="section-kicker">Answer</span><strong>{result === null ? '—' : result}</strong></div>
    {error && <p id="ot-calc-error" className="notice" role="alert">{error}</p>}
  </Card>;
}
