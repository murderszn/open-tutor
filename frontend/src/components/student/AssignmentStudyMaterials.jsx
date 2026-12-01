import { useState } from 'react';
import { Card, Select } from '../AppUI.jsx';
import { MarkdownContent } from '../Document.jsx';
import '../../styles/assignment-runner.css';

const sourcePath = 'resources/README.md';
const evidence = [
  ['The explorers use cameras to record what they see.', 'Both', 'Both articles describe using cameras to study the surface.'],
  ['The mission can operate without food, water, or air for a crew.', 'Mars', 'The Mars article explains why a robot can travel without crew supplies.'],
  ['A person on the surface can notice something unexpected and decide where to look next.', 'Moon', 'The Moon article describes an astronaut making a choice on the spot.'],
  ['The explorers share information by radio.', 'Both', 'Both articles describe sending observations back to people on Earth.'],
];

function EvidencePractice() {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState('');
  const [prompt, answer, reason] = evidence[index];
  return <section className="lesson-practice" aria-label="Evidence sort">
    <h3>Sort the evidence</h3>
    <p>Which reading supports this detail?</p>
    <blockquote>{prompt}</blockquote>
    <div className="button-row">
      {['Mars', 'Moon', 'Both'].map(label => <button type="button" className="btn-outline" key={label} aria-pressed={choice === label} onClick={() => setChoice(label)}>{label}</button>)}
      {choice === answer && <button type="button" className="btn-brand" onClick={() => { setChoice(''); setIndex((index + 1) % evidence.length); }}>
        {index === evidence.length - 1 ? 'Start over' : 'Next detail'}
      </button>}
    </div>
    <p role="status">{choice === answer ? reason : choice ? 'Check both readings and try another choice.' : `Detail ${index + 1} of ${evidence.length}`}</p>
  </section>;
}

function NumberChoice({ label, value, onChange, min = 2, max }) {
  return <label>{label}<Select aria-label={label} value={value} onChange={event => onChange(Number(event.target.value))}>
    {Array.from({ length: max - min + 1 }, (_, index) => min + index).map(n => <option key={n} value={n}>{n}</option>)}
  </Select></label>;
}

function FractionPractice({ countPieces }) {
  const [denominator, setDenominator] = useState(countPieces ? 4 : 3);
  const [wholes, setWholes] = useState(countPieces ? 3 : 2);
  const parts = denominator * wholes;
  const stripCount = countPieces ? wholes : 1;
  const columns = countPieces ? denominator : parts;
  return <section className="lesson-practice" aria-label="Fraction strip model">
    <h3>{countPieces ? 'Count the pieces' : 'Split one fractional piece'}</h3>
    <p>Predict what will happen when you change a number. Then check the strips.</p>
    <div className="lesson-practice-controls">
      <NumberChoice label={countPieces ? 'Whole strips' : 'Equal shares'} value={wholes} onChange={setWholes} max={5} />
      <NumberChoice label="Parts in one whole" value={denominator} onChange={setDenominator} max={6} />
    </div>
    <div role="img" aria-label={countPieces ? `${wholes} strips, each divided into ${denominator} equal pieces` : `One strip with ${parts} equal parts. ${wholes} parts make 1/${denominator}. The first part shows one share.`}>
      {Array.from({ length: stripCount }, (_, row) => <div className="lesson-fraction-strip" key={row} style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} aria-hidden="true">
        {Array.from({ length: columns }, (_, column) => <span key={column} data-fill={countPieces || column < wholes ? (countPieces || column > 0 ? 'unit' : 'share') : undefined} />)}
      </div>)}
    </div>
    <p role="status"><strong>{countPieces ? `${wholes} ÷ 1/${denominator} = ${parts} pieces` : `1/${denominator} ÷ ${wholes} = 1/${parts} of the whole`}</strong></p>
    {!countPieces && <p className="muted">The shaded part is the fraction you started with. Blue marks one share.</p>}
  </section>;
}

const start = { x: -2, y: -1 };
const chart = n => 50 + 8 * n;

function DistancePractice() {
  const [x, setX] = useState(2);
  const [y, setY] = useState(2);
  const dx = x - start.x;
  const dy = y - start.y;
  const squared = dx ** 2 + dy ** 2;
  const distance = Math.sqrt(squared);
  return <section className="lesson-practice" aria-label="Coordinate distance model">
    <h3>Move the endpoint</h3>
    <p>Point A stays at (−2, −1). Move point B and see how the horizontal and vertical changes determine the diagonal.</p>
    <div className="lesson-practice-controls">
      <NumberChoice label="Point B x" min={-5} max={5} value={x} onChange={setX} />
      <NumberChoice label="Point B y" min={-5} max={5} value={y} onChange={setY} />
    </div>
    <div className="lesson-coordinate-grid" role="img" aria-label={`Coordinate grid from A (${start.x}, ${start.y}) to B (${x}, ${y})`}>
      <span className="lesson-coordinate-axis x" aria-hidden="true">x</span><span className="lesson-coordinate-axis y" aria-hidden="true">y</span>
      <span className="lesson-coordinate-leg" style={{ left: `${chart(Math.min(start.x, x))}%`, top: `${chart(-start.y)}%`, width: `${8 * Math.abs(dx)}%` }} />
      <span className="lesson-coordinate-leg vertical" style={{ left: `${chart(x)}%`, top: `${chart(-Math.max(start.y, y))}%`, height: `${8 * Math.abs(dy)}%` }} />
      <span className="lesson-coordinate-diagonal" style={{ left: `${chart(start.x)}%`, top: `${chart(-start.y)}%`, width: `${8 * distance}%`, transform: `rotate(${Math.atan2(-dy, dx)}rad)` }} />
      <span className="lesson-coordinate-point" style={{ left: `${chart(start.x)}%`, top: `${chart(-start.y)}%` }}>A</span>
      <span className="lesson-coordinate-point" style={{ left: `${chart(x)}%`, top: `${chart(-y)}%` }}>B</span>
    </div>
    <p role="status"><strong>Horizontal {Math.abs(dx)} · Vertical {Math.abs(dy)}</strong><br />Distance = √{squared} {Number.isInteger(distance) ? '=' : '≈'} {Number(distance.toFixed(2))} units</p>
  </section>;
}

export default function AssignmentStudyMaterials({ materials, heading = 'Assignment materials', showReading = true }) {
  if (!materials || (!(showReading && materials.reading) && !materials.practice && !materials.references)) return null;
  return <Card as="section" className="page-stack assignment-study-materials">
    <h2>{heading}</h2>
    {showReading && materials.reading && <MarkdownContent body={materials.reading} path={sourcePath} />}
    {materials.practice === 'space-evidence' && <EvidencePractice />}
    {materials.practice === 'coordinate-distance' && <DistancePractice />}
    {(materials.practice === 'unit-divided-by-whole' || materials.practice === 'whole-divided-by-unit') && <FractionPractice countPieces={materials.practice === 'whole-divided-by-unit'} />}
    {materials.references && <div><h3>Watch and read</h3><MarkdownContent body={materials.references} path={sourcePath} /></div>}
  </Card>;
}
