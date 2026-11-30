import { useState } from 'react';
import { Button, Card, Select, downloadFile } from '../AppUI.jsx';
import { convertUnit, formatNumber, fractionOperation, practiceQuestion, UNIT_GROUPS } from '../../lib/studyMath.js';

function Fraction({ numerator, denominator }) {
  return <span className="fraction-number" aria-label={`${numerator} over ${denominator}`}><span>{numerator}</span><span>{denominator}</span></span>;
}
function FractionBar({ numerator, denominator, label }) {
  const valid = Number.isInteger(numerator) && Number.isInteger(denominator) && numerator >= 0 && denominator > 0 && numerator <= denominator;
  return <div className="fraction-visual"><span>{label} · {numerator}/{denominator}</span>{valid ? <div className="fraction-bar" aria-label={`${numerator} of ${denominator} equal parts filled`}>
    <span style={{ width: `${numerator / denominator * 100}%` }} />{denominator <= 24 && <div className="fraction-divisions" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${denominator}, 1fr)` }}>{Array.from({ length: denominator }, (_, i) => <i key={i} />)}</div>}
  </div> : <p className="muted">The bar shows fractions between 0 and 1. You can still calculate with other fractions.</p>}</div>;
}
export function FractionExplorer() {
  const [values, setValues] = useState(['1', '2', '1', '4']);
  const [operator, setOperator] = useState('+');
  const numbers = values.map(value => value.trim() ? Number(value) : NaN);
  let result, error;
  try { result = fractionOperation(...numbers, operator); } catch (e) { error = e.message; }
  function field(index, label) {
    return <label>{label}<input type="number" min={index % 2 ? 1 : -1000} max="1000" step="1" value={values[index]} onChange={e => setValues(current => current.map((v, i) => i === index ? e.target.value : v))} /></label>;
  }
  return <Card className="tool-body">
    <div className="fraction-inputs"><fieldset><legend>First fraction</legend>{field(0, 'First numerator')}{field(1, 'First denominator')}</fieldset><label className="fraction-operation">Operation<Select value={operator} onChange={e => setOperator(e.target.value)}><option value="+">Add +</option><option value="-">Subtract −</option><option value="*">Multiply ×</option><option value="/">Divide ÷</option></Select></label><fieldset><legend>Second fraction</legend>{field(2, 'Second numerator')}{field(3, 'Second denominator')}</fieldset></div>
    <div className="fraction-bars"><FractionBar numerator={numbers[0]} denominator={numbers[1]} label="First fraction" /><FractionBar numerator={numbers[2]} denominator={numbers[3]} label="Second fraction" /></div>
    {result ? <div className="tool-result fraction-result" role="status"><span className="section-kicker">In simplest form</span><div className="fraction-equation"><Fraction numerator={numbers[0]} denominator={numbers[1]} /><span>{({ '+': '+', '-': '−', '*': '×', '/': '÷' })[operator]}</span><Fraction numerator={numbers[2]} denominator={numbers[3]} /><span>=</span><Fraction numerator={result.numerator} denominator={result.denominator} /></div><p className="muted">Decimal: {formatNumber(result.decimal)}</p><p className="fraction-explanation">{result.explanation}</p></div> : <p className="notice" role="status">{error}</p>}
    <p className="muted">A numerator counts the parts. A denominator tells you how many equal parts make one whole.</p>
  </Card>;
}

const UNIT_SYMBOLS = { c: '°C', f: '°F', k: 'K', sec: 's', hr: 'h', day: 'd', cup: 'US cups', floz: 'US fl oz', gal: 'US gal', l: 'L', ml: 'mL' };
const unitSymbol = unit => UNIT_SYMBOLS[unit] || unit;

export function UnitConverter() {
  const [category, setCategory] = useState('length');
  const [from, setFrom] = useState('cm');
  const [to, setTo] = useState('m');
  const [amount, setAmount] = useState('100');
  const units = UNIT_GROUPS[category].units;
  let result, error;
  try { result = convertUnit(amount.trim() ? Number(amount) : NaN, category, from, to); } catch (e) { error = e.message; }
  function changeCategory(next) {
    const keys = Object.keys(UNIT_GROUPS[next].units);
    setCategory(next); setFrom(keys[0]); setTo(keys[1]); setAmount('1');
  }
  return <Card className="tool-body">
    <div className="form-grid"><label>Measurement<Select value={category} onChange={e => changeCategory(e.target.value)}>{Object.entries(UNIT_GROUPS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</Select></label><label>Amount<input type="number" step="any" value={amount} onChange={e => setAmount(e.target.value)} /></label></div>
    <div className="converter-units"><label>From<Select value={from} onChange={e => setFrom(e.target.value)}>{Object.entries(units).map(([key, [name]]) => <option key={key} value={key}>{name}</option>)}</Select></label><Button type="button" variant="secondary" aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); }}>⇄</Button><label>To<Select value={to} onChange={e => setTo(e.target.value)}>{Object.entries(units).map(([key, [name]]) => <option key={key} value={key}>{name}</option>)}</Select></label></div>
    <div className="tool-result" role="status"><span className="section-kicker">Converted amount</span>{error ? <p>{error}</p> : <><strong>{formatNumber(result)} <small>{unitSymbol(to)}</small></strong><p className="muted">{formatNumber(Number(amount))} {unitSymbol(from)} = {formatNumber(result)} {unitSymbol(to)}</p></>}</div>
    <p className="muted">{category === 'temperature' ? 'Temperature scales use different starting points, so conversion uses an offset as well as a scale.' : `Try predicting the answer first. 1 ${unitSymbol(from)} = ${formatNumber(convertUnit(1, category, from, to))} ${unitSymbol(to)}.`}</p>
    <p className="tool-source muted">Volume uses US customary cups and gallons. <a href="https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9" target="_blank" rel="noreferrer">Conversion reference ↗</a></p>
  </Card>;
}

const DECKS = {
  vocabulary: { label: 'Word explorer', cards: [['What is a synonym?', 'A word with the same or a similar meaning, such as happy and joyful.'], ['What is an antonym?', 'A word with an opposite meaning, such as hot and cold.'], ['What is a noun?', 'A word that names a person, place, thing, or idea.'], ['What does “infer” mean?', 'Use clues and what you know to reach a conclusion.']] },
  science: { label: 'Science essentials', cards: [['What do plants use to make food?', 'Light energy, water, and carbon dioxide. This process is photosynthesis.'], ['What are three common states of matter?', 'Solid, liquid, and gas.'], ['What is evaporation?', 'The change of a liquid into a gas.'], ['What is a force?', 'A push or a pull that can change an object’s motion.']] },
  math: { label: 'Math language', cards: [['What is a denominator?', 'The bottom number of a fraction. It tells how many equal parts make one whole.'], ['What is a perimeter?', 'The distance around a shape.'], ['What is a product?', 'The result of multiplication.'], ['What is a variable?', 'A symbol that represents a number or value.']] },
  custom: { label: 'My own cards', cards: [] },
};
export function Flashcards() {
  const [deck, setDeck] = useState('vocabulary');
  const [custom, setCustom] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [known, setKnown] = useState([]);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [message, setMessage] = useState('');
  const cards = deck === 'custom' ? custom : DECKS[deck].cards;
  const card = cards[index];
  function changeDeck(next) { setDeck(next); setIndex(0); setRevealed(false); setKnown([]); setMessage(''); }
  function move(delta) { setIndex(current => (current + delta + cards.length) % cards.length); setRevealed(false); }
  function addCard(event) {
    event.preventDefault();
    const next = [...custom, [question.trim(), answer.trim()]];
    setCustom(next); setQuestion(''); setAnswer(''); setIndex(next.length - 1); setRevealed(false); setMessage('Card added. Download your deck to keep a copy.');
  }
  return <Card className="tool-body">
    <div className="toolbar"><label className="inline-field">Choose a deck<Select value={deck} onChange={e => changeDeck(e.target.value)}>{Object.entries(DECKS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</Select></label><span className="tool-counter">{known.length} / {cards.length} remembered</span></div>
    {card ? <><div className={`flashcard ${revealed ? 'is-revealed' : ''}`}><span className="section-kicker">{revealed ? 'Answer' : 'Recall before you reveal'}</span><p aria-live="polite">{revealed ? card[1] : card[0]}</p><span className="muted">Card {index + 1} of {cards.length}</span></div><div className="button-row"><Button type="button" onClick={() => setRevealed(value => !value)}>{revealed ? 'Show question' : 'Reveal answer'}</Button><Button type="button" variant="secondary" disabled={!revealed || known.includes(index)} onClick={() => { setKnown(current => [...current, index]); setMessage('Remembered! Keep going.'); }}>I remembered it ✓</Button></div><div className="flashcard-navigation"><Button type="button" variant="ghost" onClick={() => move(-1)}>← Previous</Button><Button type="button" variant="ghost" onClick={() => move(1)}>Next card →</Button></div></> : <p className="notice">Add a question and answer to start your own deck.</p>}
    {deck === 'custom' && <form className="custom-deck-form" onSubmit={addCard}><h3>Make a card</h3><div className="form-grid"><label>Question<input required maxLength={240} value={question} onChange={e => setQuestion(e.target.value)} /></label><label>Answer<input required maxLength={500} value={answer} onChange={e => setAnswer(e.target.value)} /></label></div><div className="button-row"><Button type="submit" disabled={!question.trim() || !answer.trim() || custom.length >= 50}>Add card</Button><Button type="button" variant="secondary" disabled={!custom.length} onClick={() => downloadFile('my-flashcards.txt', custom.map(([q, a]) => `Question: ${q}\nAnswer: ${a}`).join('\n\n'))}>Download deck ↓</Button></div><p className="muted">Up to 50 cards. Custom cards stay here while you use this page; download them before leaving.</p></form>}
    <p className="tool-feedback muted" role="status">{message || 'Say your answer out loud, then check it.'}</p>
  </Card>;
}

export function MathPractice() {
  const [mode, setMode] = useState('add');
  const [question, setQuestion] = useState(() => practiceQuestion('add'));
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [score, setScore] = useState({ correct: 0, tried: 0 });
  function next(nextMode = mode) { setQuestion(practiceQuestion(nextMode)); setAnswer(''); setFeedback(''); setChecked(false); setCorrect(false); }
  function check(event) {
    event.preventDefault();
    if (!answer.trim() || !Number.isFinite(Number(answer))) { setFeedback('Enter a number first.'); return; }
    const isCorrect = Number(answer) === question.answer;
    if (!checked) setScore(current => ({ correct: current.correct + (isCorrect ? 1 : 0), tried: current.tried + 1 }));
    setChecked(true); setCorrect(isCorrect); setFeedback(isCorrect ? 'That’s it! Ready for another?' : `Try again. ${question.hint}`);
  }
  return <Card className="tool-body">
    <div className="toolbar"><label className="inline-field">Practice focus<Select value={mode} onChange={e => { setMode(e.target.value); next(e.target.value); setScore({ correct: 0, tried: 0 }); }}><option value="add">Addition · small numbers</option><option value="add100">Addition · up to 100</option><option value="subtract">Subtraction</option><option value="multiply">Multiplication · 1–12</option><option value="divide">Division · whole answers</option></Select></label><span className="tool-counter">{score.correct} / {score.tried} first tries</span></div>
    <form onSubmit={check}><div className="practice-question"><span className="section-kicker">Take your time</span><p>{question.prompt} <span>= ?</span></p></div><label>Your answer<input type="text" inputMode="numeric" autoComplete="off" value={answer} maxLength={12} onChange={e => setAnswer(e.target.value)} placeholder="Type a number" /></label><div className="button-row mt-5"><Button type="submit" disabled={correct}>Check answer</Button><Button type="button" variant="secondary" onClick={() => next()}>Next question →</Button></div></form>
    <p className={`tool-feedback ${correct ? 'practice-correct' : 'muted'}`} role="status">{feedback || 'No clock, no pressure. Work it out your way.'}</p>
  </Card>;
}
