import { useEffect, useRef, useState } from 'react';
import { Button } from '../AppUI.jsx';

const MATH_SYMBOLS = ['+', '−', '×', '÷', '=', '/', '(', ')', '²', '√', 'π', '<', '>'];

export default function ScratchPad({
  value = '',
  onChange,
  showMathSymbols = false,
  defaultSketchOpen = false,
  readOnly = false,
  title = 'Scratchpad & Notes',
  placeholder = 'Work out steps, list remainders, find common denominators, or jot down reminders here…',
}) {
  const textareaRef = useRef(null);
  const canvasRef = useRef(null);
  const strokesRef = useRef([]);
  const drawingRef = useRef(false);
  const [sketchOpen, setSketchOpen] = useState(defaultSketchOpen);
  const [penColor, setPenColor] = useState('#090d18');

  function insertSymbol(sym) {
    const el = textareaRef.current;
    if (!el || typeof onChange !== 'function') return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = `${value.slice(0, start)}${sym}${value.slice(end)}`;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + sym.length;
      el.setSelectionRange(pos, pos);
    });
  }

  function redrawCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const stroke of strokesRef.current) {
      if (stroke.points.length < 2) continue;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i += 1) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    }
  }

  useEffect(() => {
    if (readOnly || !sketchOpen || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(400, Math.round(rect.width || 640));
    const targetH = 220;
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    redrawCanvas();
  }, [readOnly, sketchOpen]);

  function getPoint(event) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  }

  function onPointerDown(event) {
    if (!canvasRef.current) return;
    canvasRef.current.setPointerCapture?.(event.pointerId);
    drawingRef.current = true;
    strokesRef.current.push({ color: penColor, points: [getPoint(event)] });
  }

  function onPointerMove(event) {
    if (!drawingRef.current || !strokesRef.current.length) return;
    const stroke = strokesRef.current[strokesRef.current.length - 1];
    stroke.points.push(getPoint(event));
    redrawCanvas();
  }

  function onPointerUp() {
    drawingRef.current = false;
  }

  function undoStroke() {
    strokesRef.current.pop();
    redrawCanvas();
  }

  function clearSketch() {
    strokesRef.current = [];
    redrawCanvas();
  }

  return (
    <div className="scratchpad-card">
      <div className="runner-badge-row">
        <div>
          <strong>{title}</strong>
          <p className="muted" style={{ fontSize: '12.5px', marginTop: '2px' }}>
            Use this space for intermediate steps and thinking. Notes stay saved with your work.
          </p>
        </div>
        {!readOnly && <Button
          type="button"
          variant="ghost"
          onClick={() => setSketchOpen(v => !v)}
          aria-expanded={sketchOpen}
        >
          {sketchOpen ? 'Hide sketch pad' : 'Open sketch pad'}
        </Button>}
      </div>

      {showMathSymbols && !readOnly && (
        <div className="scratchpad-symbols" aria-label="Insert math symbol">
          {MATH_SYMBOLS.map(sym => (
            <button
              key={sym}
              type="button"
              className="scratch-sym-btn"
              onClick={() => insertSymbol(sym)}
              title={`Insert ${sym}`}
            >
              {sym}
            </button>
          ))}
        </div>
      )}

      <textarea
        ref={textareaRef}
        className="scratch-textarea"
        value={value}
        readOnly={readOnly}
        onChange={e => onChange?.(e.target.value)}
        placeholder={placeholder}
        aria-label={title}
      />

      {sketchOpen && !readOnly && (
        <div className="page-stack" style={{ gap: '8px' }}>
          <div className="runner-badge-row">
            <div className="button-row">
              {[
                ['#090d18', 'Black'],
                ['#2146e0', 'Blue'],
                ['#b91c1c', 'Red'],
              ].map(([hex, label]) => (
                <button
                  key={hex}
                  type="button"
                  className="scratch-sym-btn"
                  onClick={() => setPenColor(hex)}
                  style={{
                    borderColor: penColor === hex ? hex : '#cbd5e1',
                    background: penColor === hex ? '#eef2ff' : '#fff',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="button-row">
              <button type="button" className="scratch-sym-btn" onClick={undoStroke}>Undo</button>
              <button type="button" className="scratch-sym-btn" onClick={clearSketch}>Clear</button>
            </div>
          </div>
          <div className="sketch-canvas-wrap">
            <canvas
              ref={canvasRef}
              className="sketch-canvas"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
            />
          </div>
        </div>
      )}
    </div>
  );
}
