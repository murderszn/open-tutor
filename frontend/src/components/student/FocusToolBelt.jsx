import { useEffect, useRef, useState } from 'react';
import { Button, Card } from '../AppUI.jsx';
import '../../styles/study-tools.css';
import { useClassroom } from '../../state/Classroom.jsx';
import { getPreferences, preferenceOwner } from '../../state/preferences.js';
import { calculateExpression } from '../../lib/studyMath.js';

export function FocusTimer({ inToolkit = false }) {
  const { data } = useClassroom();
  const owner = preferenceOwner(data) || 'educator';
  const { focusMinutes, reduceMotion } = getPreferences(data, owner);
  const query = new URLSearchParams({
    embed: '1',
    owner,
    minutes: String(focusMinutes),
    motion: reduceMotion ? 'reduce' : 'system',
  });
  if (inToolkit) query.set('layout', 'toolkit');
  const src = `${import.meta.env.BASE_URL}tools/focus-timer.html#${query}`;
  const frameRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    // In the toolkit the panel sets the height so the timer fills the workspace.
    if (inToolkit || !frame) return undefined;
    let observer;
    function fitTimer() {
      observer?.disconnect();
      const timerDocument = frame.contentDocument;
      const timer = timerDocument?.getElementById('app');
      if (!timer) return;

      const resize = () => {
        if (timerDocument.fullscreenElement) return;
        const height = Math.ceil(timer.getBoundingClientRect().height);
        if (height > 0) frame.style.height = `${height}px`;
      };
      observer = new ResizeObserver(resize);
      observer.observe(timer);
      resize();
    }
    frame.addEventListener('load', fitTimer);
    fitTimer();
    return () => {
      frame.removeEventListener('load', fitTimer);
      observer?.disconnect();
    };
  }, [src, inToolkit]);

  return <iframe
    key={src}
    ref={frameRef}
    className="focus-timer-frame"
    title="OpenTutor focus timer"
    src={src}
    allowFullScreen
  />;
}

const KEYS = ['(', ')', '%', '⌫', '7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+'];
export function Calculator() {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);
  const input = useRef(null);
  function evaluate(event) {
    event?.preventDefault();
    try {
      const value = calculateExpression(expr);
      setResult(value); setError('');
      if (expr.trim()) setHistory(current => [{ id: `${Date.now()}-${expr}`, expr, value }, ...current].slice(0, 7));
    }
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
      {error && <p id="ot-calc-error" className="notice" role="alert">{error}</p>}
    </form>
    <div className="calculator-side">
      <div className="tool-result" role="status"><span className="section-kicker">Answer</span><strong>{result === null ? '—' : result}</strong></div>
      {history.length > 0 ? <div className="calculator-history" aria-label="Recent calculations">
        <div className="calculator-history-head"><span>Recent</span><button type="button" onClick={() => setHistory([])}>Clear</button></div>
        <ol>
          {history.map(item => <li key={item.id}>
            <button type="button" onClick={() => edit(item.expr)} title="Use this calculation again">
              <span>{item.expr}</span><strong>{item.value}</strong>
            </button>
          </li>)}
        </ol>
      </div> : <div className="calculator-history is-empty">
        <div className="calculator-history-head"><span>Recent</span></div>
        <p>Your last few calculations will collect here so you can reuse them.</p>
      </div>}
    </div>
  </Card>;
}
