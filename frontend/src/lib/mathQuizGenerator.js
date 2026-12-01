import { greatestCommonDivisor } from './studyMath.js';

const MATH_DRAFT_PREFIX = '__OPENTUTOR_MATH_MC_V1__:';

/** FNV-1a 32-bit string hash for deterministic quiz seeding. */
function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic PRNG (Mulberry32). */
export function createRng(seedText) {
  let state = hashSeed(String(seedText || 'opentutor-math')) || 1;
  return function nextRandom() {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function shuffle(rng, list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fmtFrac(num, den = 1) {
  if (den === 0) return 'undefined';
  if (num === 0) return '0';
  let n = num;
  let d = den;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = greatestCommonDivisor(Math.abs(n), d);
  n /= g;
  d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}

function fmtMixed(num, den) {
  const g = greatestCommonDivisor(Math.abs(num), Math.abs(den));
  const n = num / g;
  const d = den / g;
  if (d === 1) return String(n);
  if (Math.abs(n) < d) return `${n}/${d}`;
  const whole = Math.trunc(n / d);
  const rem = Math.abs(n % d);
  return rem === 0 ? String(whole) : `${whole} ${rem}/${d}`;
}

function fmtDecimal(val, places = 2) {
  return Number(val.toFixed(places)).toString();
}

/** Build exactly 4 unique choices with shuffled correctIndex. */
function makeMcItem(rng, id, prompt, correctStr, candidateDistractors, hint, explanation) {
  const cleanCorrect = String(correctStr);
  const choicesSet = [cleanCorrect];
  for (const cand of candidateDistractors) {
    const s = String(cand ?? '').trim();
    if (s && !choicesSet.includes(s)) {
      choicesSet.push(s);
    }
    if (choicesSet.length === 4) break;
  }
  // Safe deterministic numeric fallback if any topic collides
  let offset = 1;
  while (choicesSet.length < 4) {
    const numMatch = cleanCorrect.match(/^-?\d+(?:\.\d+)?$/);
    const fracMatch = cleanCorrect.match(/^(-?\d+)\/(\d+)$/);
    let fallback;
    if (fracMatch) {
      const baseN = Number(fracMatch[1]);
      const baseD = Number(fracMatch[2]);
      fallback = `${baseN + offset}/${baseD + (offset % 2)}`;
    } else if (numMatch) {
      const base = Number(numMatch[0]);
      fallback = Number.isInteger(base) ? String(base + (offset % 2 === 0 ? offset : -offset)) : fmtDecimal(base + offset * 0.5, 2);
    } else {
      fallback = `Option ${choicesSet.length + 1} (alt ${offset})`;
    }
    if (!choicesSet.includes(fallback)) choicesSet.push(fallback);
    offset += 1;
  }
  const shuffled = shuffle(rng, choicesSet);
  return {
    id,
    prompt,
    choices: shuffled,
    correctIndex: shuffled.indexOf(cleanCorrect),
    hint,
    explanation,
  };
}

/** Parse requested question count from task title/instructions, clamped [5, 15]. */
export function extractQuestionCount(task, grade = '5') {
  const source = `${task?.title || ''} ${task?.instructions || ''}`;
  const match =
    source.match(/(\d+)\s*(?:-\s*\d+)?\s*(?:problems?|questions?|items?|word problems?|decimal|coordinate|real-world|festive|multi-step)/i) ||
    source.match(/(\d+)-question/i);
  if (match) {
    const n = Number(match[1]);
    if (Number.isFinite(n)) return Math.max(5, Math.min(15, n));
  }
  const g = String(grade || '').toUpperCase();
  return g === 'K' || g === '1' ? 5 : 10;
}

/* ---------- Topic Question Generators ---------- */

function genDivideUnitFractionByWhole(rng, i) {
  const den = randInt(rng, 2, 9);
  const whole = randInt(rng, 2, 6);
  const correct = fmtFrac(1, den * whole);
  const bar = `[1/${den}] split into ${whole} equal pieces`;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Divide the unit fraction: (1/${den}) ÷ ${whole} = ?  (Model: ${bar})`,
    correct,
    [fmtFrac(whole, den), fmtFrac(1, den + whole), fmtFrac(den, whole), fmtFrac(1, Math.max(2, den * whole - 1))],
    `Split 1/${den} into ${whole} smaller equal parts: multiply the denominators (${den} × ${whole}).`,
    `1/${den} ÷ ${whole} = 1/(${den} × ${whole}) = ${correct}.`
  );
}

function genDivideWholeByUnitFraction(rng, i) {
  const whole = randInt(rng, 2, 9);
  const den = randInt(rng, 2, 8);
  const ans = whole * den;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Divide: ${whole} ÷ (1/${den}) = ?  (How many 1/${den} pieces fit into ${whole} wholes?)`,
    String(ans),
    [fmtFrac(whole, den), fmtFrac(1, ans), String(whole + den), String(ans + den)],
    `Each whole has ${den} pieces of size 1/${den}. Multiply ${whole} × ${den}.`,
    `${whole} ÷ (1/${den}) = ${whole} × ${den} = ${ans}.`
  );
}

function genMultiplyFractions(rng, i, text) {
  const isRecipe = /recipe|doubling|halving/i.test(text);
  const isScaling = /scaling/i.test(text);
  if (isScaling && i % 3 === 0) {
    const base = randInt(rng, 4, 15);
    const n = randInt(rng, 1, 3);
    const d = n + randInt(rng, 1, 3);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Without multiplying out, will ${base} × (${n}/${d}) be greater than, less than, or equal to ${base}?`,
      `Less than ${base}`,
      [`Greater than ${base}`, `Equal to ${base}`, `Twice as large as ${base}`],
      `Compare the fraction ${n}/${d} to 1.`,
      `Because ${n}/${d} < 1, scaling ${base} by ${n}/${d} makes the product smaller than ${base}.`
    );
  }
  const n1 = isRecipe ? pick(rng, [1, 2, 3]) : randInt(rng, 1, 5);
  const d1 = pick(rng, [2, 3, 4, 5, 6]);
  const n2 = isRecipe ? pick(rng, [1, 2]) : randInt(rng, 2, 6);
  const d2 = isRecipe && n2 === 2 ? 1 : pick(rng, [1, 3, 4, 5]);
  const prompt = isRecipe
    ? `A recipe needs ${n1}/${d1} cup of oats. If you multiply it by ${fmtFrac(n2, d2)}, how much oats do you need?`
    : `Multiply and simplify: (${n1}/${d1}) × ${fmtFrac(n2, d2)} = ?`;
  const correct = fmtFrac(n1 * n2, d1 * d2);
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    prompt,
    correct,
    [fmtFrac(n1 + n2, d1 + d2), fmtFrac(n1 * d2, d1 * n2), fmtFrac(n1 * n2, d1), fmtFrac(n1, d1 * d2)],
    'Multiply numerators together and denominators together, then simplify.',
    `(${n1} × ${n2}) / (${d1} × ${d2}) = ${n1 * n2}/${d1 * d2} = ${correct}.`
  );
}

function genFractionsGeneral(rng, i, text) {
  const lower = text.toLowerCase();
  if (/comparing/.test(lower)) {
    const d1 = pick(rng, [3, 4, 5, 6, 8]);
    const d2 = pick(rng, [3, 4, 5, 6, 8, 10]);
    const n1 = randInt(rng, 1, d1 - 1);
    const n2 = randInt(rng, 1, d2 - 1);
    const lhs = n1 * d2;
    const rhs = n2 * d1;
    const sym = lhs < rhs ? '<' : lhs > rhs ? '>' : '=';
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Compare the two fractions: ${n1}/${d1} ___ ${n2}/${d2}`,
      sym,
      ['<', '>', '=', 'Cannot compare'].filter(s => s !== sym),
      `Cross-multiply or rewrite with a common denominator of ${d1 * d2}: ${lhs}/${d1 * d2} vs ${rhs}/${d1 * d2}.`,
      `${n1}/${d1} = ${lhs}/${d1 * d2} and ${n2}/${d2} = ${rhs}/${d1 * d2}, so ${n1}/${d1} ${sym} ${n2}/${d2}.`
    );
  }
  if (/equivalent|common denominator|basics/.test(lower)) {
    const den = pick(rng, [2, 3, 4, 5, 6]);
    const num = randInt(rng, 1, den - 1);
    const mult = randInt(rng, 2, 5);
    const eq = `${num * mult}/${den * mult}`;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Which fraction is equivalent to ${num}/${den}?`,
      eq,
      [`${num + mult}/${den + mult}`, `${num * mult}/${den}`, `${num}/${den * mult}`, `${num * mult + 1}/${den * mult}`],
      `Multiply both top and bottom of ${num}/${den} by the same whole number.`,
      `(${num} × ${mult}) / (${den} × ${mult}) = ${eq}.`
    );
  }
  const isSub = /subtract/i.test(lower);
  const isLike = /\blike denominators\b/i.test(lower) && !/unlike/i.test(lower);
  const d1 = isLike ? pick(rng, [5, 6, 8, 10, 12]) : pick(rng, [2, 3, 4, 5, 6]);
  const d2 = isLike ? d1 : pick(rng, [3, 4, 5, 6, 8].filter(x => x !== d1));
  let n1 = randInt(rng, 1, d1 - 1);
  let n2 = randInt(rng, 1, d2 - 1);
  if (isSub && n1 * d2 < n2 * d1) {
    return genFractionsGeneral(rng, i, text.replace(/subtract/i, 'add'));
  }
  const num = isSub ? n1 * d2 - n2 * d1 : n1 * d2 + n2 * d1;
  const den = d1 * d2;
  const op = isSub ? '−' : '+';
  const useMixed = /mixed numbers/i.test(lower);
  const w1 = useMixed ? randInt(rng, 1, 3) : 0;
  const w2 = useMixed ? (isSub ? randInt(rng, 1, w1) : randInt(rng, 1, 3)) : 0;
  const totalNum = (isSub ? (w1 - w2) : (w1 + w2)) * den + num;
  const correct = useMixed ? fmtMixed(totalNum, den) : fmtFrac(totalNum, den);
  const prompt = useMixed
    ? `Calculate and simplify: ${w1} ${n1}/${d1} ${op} ${w2} ${n2}/${d2} = ?`
    : `Calculate and simplify: ${n1}/${d1} ${op} ${n2}/${d2} = ?`;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    prompt,
    correct,
    [
      fmtFrac(isSub ? Math.abs(n1 - n2) : n1 + n2, isLike ? d1 : d1 + d2),
      fmtFrac(totalNum + den, den),
      fmtFrac(Math.max(1, Math.abs(totalNum - 1)), den),
    ],
    isLike ? 'Keep the common denominator and operate on the numerators.' : 'Find a common denominator first before adding or subtracting numerators.',
    `Converting to denominator ${den} gives ${correct}.`
  );
}

function genDecimals(rng, i, text) {
  const lower = text.toLowerCase();
  if (/powers of 10/.test(lower)) {
    const base = Number(`${randInt(rng, 1, 9)}.${randInt(rng, 1, 9)}${randInt(rng, 1, 9)}`);
    const exp = pick(rng, [1, 2, 3]);
    const p10 = 10 ** exp;
    const isDiv = rng() > 0.6;
    const ans = isDiv ? base / p10 : base * p10;
    const ansStr = fmtDecimal(ans, 5);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Evaluate: ${base} ${isDiv ? '÷' : '×'} ${p10} = ?`,
      ansStr,
      [fmtDecimal(ans * 10, 5), fmtDecimal(ans / 10, 5), fmtDecimal(base * (isDiv ? p10 : 1 / p10), 5)],
      `Shift the decimal point ${exp} place(s) ${isDiv ? 'left' : 'right'}.`,
      `${base} ${isDiv ? '÷' : '×'} ${p10} moves the decimal ${exp} place(s) ${isDiv ? 'left' : 'right'} to give ${ansStr}.`
    );
  }
  if (/multiplying decimal/i.test(lower)) {
    const a = randInt(rng, 2, 9) / 10;
    const b = randInt(rng, 2, 9) / 10;
    const ans = fmtDecimal(a * b, 2);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Multiply: ${a} × ${b} = ?`,
      ans,
      [fmtDecimal(a * b * 10, 2), fmtDecimal(a + b, 2), fmtDecimal(a * b / 10, 3)],
      'Multiply as whole numbers, then count total decimal places (1 + 1 = 2).',
      `${a} × ${b} = ${ans}.`
    );
  }
  if (/divid/i.test(lower)) {
    const div = randInt(rng, 2, 8);
    const quo = randInt(rng, 12, 85) / 10;
    const dividend = fmtDecimal(div * quo, 2);
    const ans = fmtDecimal(quo, 1);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Divide: ${dividend} ÷ ${div} = ?`,
      ans,
      [fmtDecimal(quo * 10, 1), fmtDecimal(quo / 10, 2), fmtDecimal(quo + 0.5, 1)],
      `Bring the decimal point straight up into the quotient when dividing ${dividend} by ${div}.`,
      `${dividend} ÷ ${div} = ${ans}.`
    );
  }
  const a = randInt(rng, 125, 1895) / 100;
  const b = randInt(rng, 110, Math.round(a * 90)) / 100;
  const isSub = /subtract/i.test(lower) || (/change|budget/i.test(lower) && i % 2 === 1);
  const ans = fmtDecimal(isSub ? a - b : a + b, 2);
  const prompt = /budget|grocery|gift|shopping/i.test(lower)
    ? isSub
      ? `You have $${a.toFixed(2)} and spend $${b.toFixed(2)}. How much money is left?`
      : `Item A costs $${a.toFixed(2)} and Item B costs $${b.toFixed(2)}. What is the total cost?`
    : `${isSub ? 'Subtract' : 'Add'} the decimals: ${a.toFixed(2)} ${isSub ? '−' : '+'} ${b.toFixed(2)} = ?`;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    prompt,
    /budget|grocery|gift/i.test(lower) ? `$${Number(ans).toFixed(2)}` : ans,
    [
      /budget|grocery|gift/i.test(lower) ? `$${(Number(ans) + 1).toFixed(2)}` : fmtDecimal(Number(ans) + 1, 2),
      /budget|grocery|gift/i.test(lower) ? `$${Math.max(0.1, Number(ans) - 0.9).toFixed(2)}` : fmtDecimal(Math.max(0.1, Number(ans) - 0.9), 2),
      /budget|grocery|gift/i.test(lower) ? `$${(Number(ans) + 0.1).toFixed(2)}` : fmtDecimal(Number(ans) + 0.1, 2),
    ],
    'Line up the decimal points vertically before adding or subtracting.',
    `${a.toFixed(2)} ${isSub ? '−' : '+'} ${b.toFixed(2)} = ${Number(ans).toFixed(2)}.`
  );
}

function genCalculus(rng, i) {
  const mode = i % 5;
  if (mode === 0) {
    const a = randInt(rng, 2, 6);
    const ans = 2 * a;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Evaluate the limit: lim(x → ${a}) (x² − ${a * a}) / (x − ${a})`,
      String(ans),
      ['0', 'Does not exist', String(a)],
      `Factor numerator as (x − ${a})(x + ${a}) to cancel the 0/0 hole.`,
      `Canceling (x − ${a}) leaves (x + ${a}); substituting x = ${a} gives ${ans}.`
    );
  }
  if (mode === 1) {
    const c = randInt(rng, 2, 5);
    const n = randInt(rng, 2, 4);
    const b = randInt(rng, 1, 6);
    const ans = `${c * n}x^${n - 1} + ${b}`.replace('^1', '');
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Find the derivative f'(x) of f(x) = ${c}x^${n} + ${b}x − 7.`,
      ans,
      [`${c}x^${n - 1} + ${b}`.replace('^1', ''), `${c * n}x^${n} + ${b}`, `${c * n}x^${n - 1} − 7`.replace('^1', '')],
      'Apply the Power Rule d/dx(xⁿ) = n·xⁿ⁻¹ to each term.',
      `d/dx(${c}x^${n} + ${b}x − 7) = ${ans}.`
    );
  }
  if (mode === 2) {
    const x0 = randInt(rng, 1, 4);
    const ans = 2 * x0;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `What is the slope of the tangent line to f(x) = x² at x = ${x0}?`,
      String(ans),
      [String(x0 * x0), String(x0), String(2 * x0 + 1)],
      `Compute f'(x) = 2x, then plug in x = ${x0}.`,
      `Since f'(x) = 2x, the tangent slope at x = ${x0} is 2(${x0}) = ${ans}.`
    );
  }
  if (mode === 3) {
    const h = randInt(rng, 1, 4);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Find the x-coordinate of the local minimum of f(x) = x² − ${2 * h}x + 5.`,
      `x = ${h}`,
      [`x = ${-h}`, `x = ${2 * h}`, `x = 5`],
      `Set the first derivative f'(x) = 0 and solve for x.`,
      `f'(x) = 2x − ${2 * h} = 0 gives x = ${h} (and f''(${h}) = 2 > 0 confirms a minimum).`
    );
  }
  const b = randInt(rng, 2, 4);
  const exact = fmtFrac(b * b * b, 3);
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Using the Fundamental Theorem of Calculus, evaluate ∫₀^${b} x² dx.`,
    exact,
    [String(b * b), String(2 * b), fmtFrac(b * b * b, 2)],
    `An antiderivative of x² is F(x) = x³/3. Compute F(${b}) − F(0).`,
    `F(${b}) − F(0) = ${b}³/3 − 0 = ${exact}.`
  );
}

function genTrigonometry(rng, i) {
  const mode = i % 4;
  if (mode === 0) {
    const pairs = [
      ['30°', 'π/6'], ['45°', 'π/4'], ['60°', 'π/3'], ['90°', 'π/2'],
      ['120°', '2π/3'], ['135°', '3π/4'], ['150°', '5π/6'], ['180°', 'π'], ['270°', '3π/2'],
    ];
    const [deg, rad] = pairs[i % pairs.length];
    const altRads = pairs.filter(([, r]) => r !== rad).slice(0, 3).map(([, r]) => r);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Convert ${deg} to exact radian measure.`,
      rad,
      altRads,
      'Multiply degrees by π / 180° and simplify.',
      `${deg} × (π / 180°) = ${rad}.`
    );
  }
  if (mode === 1) {
    const evals = [
      ['sin(π/6)', '1/2', ['√3/2', '√2/2', '0']],
      ['cos(π/3)', '1/2', ['√3/2', '√2/2', '1']],
      ['sin(π/4)', '√2/2', ['1/2', '√3/2', '1']],
      ['cos(π)', '−1', ['1', '0', '−1/2']],
      ['sin(3π/2)', '−1', ['0', '1', '−√3/2']],
      ['tan(π/4)', '1', ['0', '√2/2', '√3']],
    ];
    const [expr, ans, dist] = evals[i % evals.length];
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Evaluate the exact unit-circle value: ${expr} = ?`,
      ans,
      dist,
      'Recall the unit circle coordinates (cos θ, sin θ) on x² + y² = 1.',
      `On the unit circle, ${expr} = ${ans}.`
    );
  }
  if (mode === 2) {
    const amp = randInt(rng, 2, 7);
    const b = pick(rng, [2, 3, 4]);
    const mid = randInt(rng, 1, 5);
    const askPeriod = i % 2 === 1;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `For the wave y = ${amp} sin(${b}x) + ${mid}, what is the ${askPeriod ? 'period' : 'amplitude'}?`,
      askPeriod ? fmtFrac(2, b).replace(/^(\d+)(?:\/(\d+))?$/, (_, n, d) => (d ? `${n === '1' ? '' : n}π/${d}` : `${n === '1' ? '' : n}π`)) : String(amp),
      askPeriod ? ['2π', `${b}π`, 'π/6', '4π'] : [String(b), String(mid), String(amp + mid)],
      askPeriod ? 'Period = 2π / |B|.' : 'Amplitude = |A|.',
      askPeriod ? `Period = 2π / ${b}.` : `The coefficient in front of sin gives amplitude |${amp}| = ${amp}.`
    );
  }
  const legs = pick(rng, [[3, 4, 5], [5, 12, 13], [6, 8, 10]]);
  const [opp, adj, hyp] = legs;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `In a right triangle with opposite = ${opp}, adjacent = ${adj}, and hypotenuse = ${hyp}, what is cos(θ)?`,
    fmtFrac(adj, hyp),
    [fmtFrac(opp, hyp), fmtFrac(opp, adj), fmtFrac(hyp, adj)],
    'Remember SOH-CAH-TOA: Cosine = Adjacent / Hypotenuse.',
    `cos(θ) = Adjacent / Hypotenuse = ${adj}/${hyp} = ${fmtFrac(adj, hyp)}.`
  );
}

function genAlgebraAdvanced(rng, i) {
  const mode = i % 4;
  if (mode === 0) {
    const r1 = randInt(rng, 1, 5);
    const r2 = randInt(rng, 2, 6);
    const b = -(r1 + r2);
    const c = r1 * r2;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Which factored form matches x² ${b >= 0 ? '+' : '−'} ${Math.abs(b)}x + ${c}?`,
      `(x − ${r1})(x − ${r2})`,
      [`(x + ${r1})(x + ${r2})`, `(x − ${r1})(x + ${r2})`, `(x − ${c})(x − 1)`],
      `Find two numbers multiplying to +${c} and adding to ${b}.`,
      `(−${r1}) + (−${r2}) = ${b} and (−${r1})(−${r2}) = +${c}.`
    );
  }
  if (mode === 1) {
    const h = randInt(rng, 1, 6);
    const k = randInt(rng, 2, 9);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `What is the vertex of the parabola y = (x − ${h})² + ${k}?`,
      `(${h}, ${k})`,
      [`(−${h}, ${k})`, `(${h}, −${k})`, `(${k}, ${h})`],
      'Vertex form y = a(x − h)² + k has vertex (h, k).',
      `Matching (x − ${h})² + ${k} gives h = ${h} and k = ${k}, so vertex = (${h}, ${k}).`
    );
  }
  if (mode === 2) {
    const base = pick(rng, [2, 3, 5]);
    const exp = randInt(rng, 2, 4);
    const val = base ** exp;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Evaluate the logarithm: log_${base}(${val}) = ?`,
      String(exp),
      [String(val / base), String(exp + 1), String(base)],
      `Ask: "${base} raised to what power equals ${val}?"`,
      `Since ${base}^${exp} = ${val}, log_${base}(${val}) = ${exp}.`
    );
  }
  const a = randInt(rng, 2, 7);
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Simplify the difference of squares: (x² − ${a * a}) / (x − ${a}) for x ≠ ${a}.`,
    `x + ${a}`,
    [`x − ${a}`, `x + ${a * a}`, `2x − ${a}`],
    `Factor x² − ${a * a} as (x − ${a})(x + ${a}).`,
    `((x − ${a})(x + ${a})) / (x − ${a}) = x + ${a} (with x ≠ ${a}).`
  );
}

function genSystems(rng, i) {
  const x = randInt(rng, 1, 6);
  const y = randInt(rng, 1, 6);
  const sum = x + y;
  const diff = x - y;
  const ans = `(${x}, ${y})`;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Solve the system of equations:  x + y = ${sum}  and  x − y = ${diff}`,
    ans,
    [`(${y}, ${x})`, `(${x + 1}, ${y - 1})`, `(${sum}, ${diff})`],
    'Add the two equations together to eliminate y and find 2x.',
    `Adding gives 2x = ${sum + diff}, so x = ${x}, and ${x} + y = ${sum} gives y = ${y}.`
  );
}

function genPythagorean(rng, i) {
  const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15]];
  const [a, b, c] = triples[i % triples.length];
  const findHyp = i % 2 === 0;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    findHyp
      ? `A right triangle has legs a = ${a} and b = ${b}. Find the hypotenuse c.`
      : `A right triangle has leg a = ${a} and hypotenuse c = ${c}. Find the other leg b.`,
    String(findHyp ? c : b),
    findHyp ? [String(a + b), String(c + 1), String(Math.abs(b - a))] : [String(c + a), String(b + 2), String(c - a)],
    'Use the Pythagorean Theorem: a² + b² = c².',
    findHyp ? `${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}, so c = ${c}.` : `${c}² − ${a}² = ${c * c - a * a}, so b = ${b}.`
  );
}

function genSlopeLinearFunctions(rng, i) {
  if (i % 3 === 1) {
    const m = randInt(rng, 2, 5);
    const b = randInt(rng, -4, 6);
    const x = randInt(rng, 1, 5);
    const ans = m * x + b;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Given f(x) = ${m}x ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`}, evaluate f(${x}).`,
      String(ans),
      [String(m + x + b), String(ans + m), String(m * x - b)],
      `Substitute ${x} for x and simplify.`,
      `f(${x}) = ${m}(${x}) ${b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`} = ${ans}.`
    );
  }
  const x1 = randInt(rng, 1, 4);
  const dx = randInt(rng, 2, 5);
  const m = pick(rng, [-3, -2, 2, 3, 4]);
  const y1 = randInt(rng, 1, 7);
  const x2 = x1 + dx;
  const y2 = y1 + m * dx;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Find the slope m of the line passing through (${x1}, ${y1}) and (${x2}, ${y2}).`,
    String(m),
    [fmtFrac(dx, m * dx), String(-m), String(m + 1)],
    'Slope m = (y₂ − y₁) / (x₂ − x₁).',
    `m = (${y2} − ${y1}) / (${x2} − ${x1}) = ${y2 - y1} / ${dx} = ${m}.`
  );
}

function genInequalities(rng, i) {
  const neg = i % 2 === 1;
  const coef = neg ? -randInt(rng, 2, 4) : randInt(rng, 2, 5);
  const xSol = randInt(rng, 2, 7);
  const rhs = coef * xSol;
  const ans = neg ? `x < ${xSol}` : `x > ${xSol}`;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Solve the inequality: ${coef}x > ${rhs}`,
    ans,
    [neg ? `x > ${xSol}` : `x < ${xSol}`, `x > ${rhs - coef}`, `x < ${-xSol}`],
    neg ? 'Remember to FLIP the inequality sign when dividing by a negative number!' : `Divide both sides by ${coef}.`,
    `Dividing ${coef}x > ${rhs} by ${coef} yields ${ans}.`
  );
}

function genEquationsExpressions(rng, i, grade) {
  const g = Number(grade) || 6;
  if (i % 3 === 0) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 1, 6);
    const c = randInt(rng, 2, 5);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Combine like terms and simplify: ${a}x + ${c} + ${b}x − 1`,
      `${a + b}x + ${c - 1}`,
      [`${a + b + c}x`, `${a * b}x + ${c - 1}`, `${a + b}x + ${c + 1}`],
      'Add the x-terms together and combine the constant numbers.',
      `(${a}x + ${b}x) + (${c} − 1) = ${a + b}x + ${c - 1}.`
    );
  }
  const a = randInt(rng, 2, g >= 7 ? 7 : 5);
  const x = randInt(rng, 2, 9);
  const b = randInt(rng, 1, 10);
  const rhs = a * x + b;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Solve for x: ${a}x + ${b} = ${rhs}`,
    `x = ${x}`,
    [`x = ${x + 1}`, `x = ${Math.max(1, x - 2)}`, `x = ${rhs - b}`],
    `Subtract ${b} from both sides, then divide by ${a}.`,
    `${a}x = ${rhs - b}, so x = ${rhs - b} ÷ ${a} = ${x}.`
  );
}

function genVolumeSurfaceGeometry(rng, i, text) {
  const lower = text.toLowerCase();
  if (/sphere/.test(lower)) {
    const r = 3;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Find the exact volume of a sphere with radius r = ${r} units (V = (4/3)πr³).`,
      `${(4 / 3) * r * r * r}π`,
      ['12π', '9π', '108π'],
      'Cube the radius first: 3³ = 27, then multiply by 4/3.',
      `V = (4/3)π(3³) = (4/3)(27)π = 36π.`
    );
  }
  if (/cylinder|cone/.test(lower)) {
    const r = randInt(rng, 2, 5);
    const h = 3 * randInt(rng, 1, 3);
    const isCone = /cone/.test(lower);
    const vol = isCone ? (r * r * h) / 3 : r * r * h;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Find the exact volume of a ${isCone ? 'cone' : 'cylinder'} with radius r = ${r} and height h = ${h}.`,
      `${vol}π`,
      [`${isCone ? vol * 3 : vol * 2}π`, `${r * h}π`, `${vol + r}π`],
      isCone ? 'Cone volume is V = (1/3)πr²h.' : 'Cylinder volume is V = πr²h.',
      `V = ${isCone ? '(1/3)' : ''}π(${r}²)(${h}) = ${vol}π.`
    );
  }
  const w = randInt(rng, 3, 11);
  const h = randInt(rng, 3, 10);
  const askPerim = /perimeter/i.test(lower) && i % 2 === 0;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `A rectangle is ${w} units long and ${h} units wide. What is its ${askPerim ? 'perimeter' : 'area'}?`,
    String(askPerim ? 2 * (w + h) : w * h),
    askPerim ? [String(w + h), String(w * h), String(2 * w + h)] : [String(2 * (w + h)), String(w + h), String(w * h + 4)],
    askPerim ? 'Perimeter = 2 × (length + width).' : 'Area = length × width.',
    askPerim ? `2 × (${w} + ${h}) = ${2 * (w + h)}.` : `${w} × ${h} = ${w * h}.`
  );
}

function genTransformations(rng, i, text) {
  const x = randInt(rng, 1, 6);
  const y = randInt(rng, 2, 7);
  if (/reflect/i.test(text)) {
    const overX = i % 2 === 0;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Reflect point P(${x}, ${y}) across the ${overX ? 'x-axis' : 'y-axis'}. What are the new coordinates?`,
      overX ? `(${x}, ${-y})` : `(${-x}, ${y})`,
      overX ? [`(${-x}, ${y})`, `(${-x}, ${-y})`, `(${y}, ${x})`] : [`(${x}, ${-y})`, `(${-x}, ${-y})`, `(${y}, ${x})`],
      overX ? 'Reflecting across the x-axis changes the sign of y: (x, −y).' : 'Reflecting across the y-axis changes the sign of x: (−x, y).',
      overX ? `(${x}, ${y}) → (${x}, ${-y}).` : `(${x}, ${y}) → (${-x}, ${y}).`
    );
  }
  const dx = randInt(rng, 2, 5);
  const dy = randInt(rng, 1, 4);
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Translate point (${x}, ${y}) by ${dx} units right and ${dy} units up.`,
    `(${x + dx}, ${y + dy})`,
    [`(${x - dx}, ${y - dy})`, `(${x + dy}, ${y + dx})`, `(${x + dx}, ${y})`],
    'Right adds to x; up adds to y: (x + a, y + b).',
    `(${x} + ${dx}, ${y} + ${dy}) = (${x + dx}, ${y + dy}).`
  );
}

function genShapesAngles(rng, i, text) {
  const lower = text.toLowerCase();
  if (/3d|sphere|cube|cylinder|cone/.test(lower)) {
    const items = [
      ['Which 3D shape can roll smoothly in every direction and has 0 flat faces?', 'Sphere', ['Cube', 'Cone', 'Cylinder']],
      ['Which 3D shape has 2 flat circular bases and a curved side (like a soup can)?', 'Cylinder', ['Cone', 'Cube', 'Sphere']],
      ['Which 3D shape has 6 equal square faces and 8 corners?', 'Cube', ['Cylinder', 'Sphere', 'Cone']],
      ['Which 3D shape has 1 circular flat base and comes to a point (like an ice cream cone)?', 'Cone', ['Cylinder', 'Cube', 'Sphere']],
    ];
    const [q, a, d] = items[i % items.length];
    return makeMcItem(rng, `q-${i + 1}`, q, a, d, 'Think about flat faces versus curved surfaces.', `${a} matches that description.`);
  }
  const a1 = randInt(rng, 35, 75);
  const a2 = randInt(rng, 35, 75);
  const a3 = 180 - a1 - a2;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Two angles of a triangle measure ${a1}° and ${a2}°. What is the third angle?`,
    `${a3}°`,
    [`${180 - a1}°`, `${a3 + 15}°`, `${360 - a1 - a2}°`],
    'The three interior angles of any triangle add up to 180°.',
    `180° − (${a1}° + ${a2}°) = ${a3}°.`);
}

function genCoordinate(rng, i) {
  const x = randInt(rng, 1, 9);
  const y = randInt(rng, 1, 9);
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `To plot the ordered pair (${x}, ${y}) starting from the origin (0, 0), how should you move?`,
    `${x} units right, then ${y} units up`,
    [`${y} units right, then ${x} units up`, `${x} units up, then ${y} units right`, `${x} units left, then ${y} units down`],
    'In (x, y), the first coordinate moves horizontally (right/left) and the second moves vertically (up/down).',
    `Move ${x} right along the x-axis, then ${y} up parallel to the y-axis.`
  );
}

function genRatiosPercents(rng, i) {
  const pct = pick(rng, [10, 20, 25, 50, 75]);
  const whole = pick(rng, [20, 40, 60, 80, 100]);
  const ans = (pct * whole) / 100;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `What is ${pct}% of ${whole}?`,
    String(ans),
    [String(ans + 10), String(Math.max(1, ans / 2)), String(whole - pct)],
    `Convert ${pct}% to ${pct}/100 and multiply by ${whole}.`,
    `(${pct}/100) × ${whole} = ${ans}.`
  );
}

function genExponentsRoots(rng, i) {
  if (i % 2 === 0) {
    const base = randInt(rng, 3, 12);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Evaluate the square root: √${base * base} = ?`,
      String(base),
      [String(base * 2), String(base + 1), String((base * base) / 2)],
      'Find the positive number that multiplies by itself to equal the value inside the radical.',
      `${base} × ${base} = ${base * base}, so √${base * base} = ${base}.`
    );
  }
  const base = randInt(rng, 2, 5);
  const exp = randInt(rng, 2, 4);
  const ans = base ** exp;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Evaluate the exponent: ${base}^${exp} = ?`,
    String(ans),
    [String(base * exp), String(ans + base), String(base ** (exp - 1))],
    `Multiply ${base} by itself ${exp} times.`,
    `${base}^${exp} = ${ans}.`
  );
}

function genIntegersPemdas(rng, i) {
  const a = randInt(rng, 2, 6);
  const b = randInt(rng, 2, 5);
  const c = randInt(rng, 1, 8);
  const ans = c + a * b;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Use order of operations: ${c} + ${a} × ${b} = ?`,
    String(ans),
    [String((c + a) * b), String(c + a + b), String(ans + 2)],
    'Remember PEMDAS: multiply before adding.',
    `First multiply ${a} × ${b} = ${a * b}, then add ${c} to get ${ans}.`
  );
}

function genStatsProb(rng, i, text) {
  if (/probability/i.test(text)) {
    const total = pick(rng, [6, 8, 10, 12]);
    const fav = randInt(rng, 1, total - 1);
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `A bag holds ${total} marbles and ${fav} are blue. What is P(blue) in simplest form?`,
      fmtFrac(fav, total),
      [fmtFrac(total - fav, total), fmtFrac(1, total), fmtFrac(fav, total + 2)],
      'Probability = favorable outcomes / total possible outcomes.',
      `P(blue) = ${fav}/${total} = ${fmtFrac(fav, total)}.`
    );
  }
  const nums = [randInt(rng, 2, 6), randInt(rng, 7, 10), randInt(rng, 7, 10), randInt(rng, 11, 15)];
  const askMean = i % 2 === 0;
  const mean = nums.reduce((s, v) => s + v, 0) / nums.length;
  const adjusted = askMean ? [nums[0], nums[1], nums[2], nums[0] + nums[1] + nums[2] + 4 * randInt(rng, 5, 10) - (nums[0] + nums[1] + nums[2])] : nums;
  if (askMean) {
    const a = randInt(rng, 4, 8);
    const b = a + 2;
    const c = a + 4;
    const d = a + 6;
    const m = (a + b + c + d) / 4;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Find the mean (average) of the dataset: ${a}, ${b}, ${c}, ${d}.`,
      fmtDecimal(m, 1),
      [fmtDecimal(m + 2, 1), String(d - a), String(a + b + c + d)],
      'Add all 4 numbers and divide by 4.',
      `Sum = ${a + b + c + d}; dividing by 4 gives ${fmtDecimal(m, 1)}.`
    );
  }
  const range = adjusted[3] - adjusted[0];
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Find the range of the dataset: ${adjusted.join(', ')}.`,
    String(range),
    [String(adjusted[3]), String(adjusted[1]), String(range + 2)],
    'Range = largest value − smallest value.',
    `${adjusted[3]} − ${adjusted[0]} = ${range}.`
  );
}

function genDivision(rng, i, text) {
  const twoDigit = /2-digit divisor/i.test(text);
  const divisor = twoDigit ? pick(rng, [11, 12, 15, 20, 25]) : randInt(rng, 3, 9);
  const quotient = randInt(rng, twoDigit ? 12 : 15, twoDigit ? 45 : 95);
  const dividend = divisor * quotient;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Divide: ${dividend} ÷ ${divisor} = ?`,
    String(quotient),
    [String(quotient + 2), String(Math.max(2, quotient - 3)), String(quotient + 10)],
    `Check by multiplying your choice by ${divisor} to see if it equals ${dividend}.`,
    `${divisor} × ${quotient} = ${dividend}, so ${dividend} ÷ ${divisor} = ${quotient}.`
  );
}

function genMultiplication(rng, i, text) {
  const large = /3-digit/i.test(text);
  const a = large ? randInt(rng, 102, 240) : randInt(rng, 12, 48);
  const b = large ? randInt(rng, 12, 25) : randInt(rng, 3, 9);
  const prod = a * b;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Multiply: ${a} × ${b} = ?`,
    prod.toLocaleString('en-US'),
    [(prod + a).toLocaleString('en-US'), (prod - b).toLocaleString('en-US'), (prod + 10).toLocaleString('en-US')],
    `Break ${b} apart into place values or use the standard algorithm.`,
    `${a} × ${b} = ${prod.toLocaleString('en-US')}.`
  );
}

function genPlaceValueAddSub(rng, i, text) {
  const lower = text.toLowerCase();
  if (/expanded form/.test(lower)) {
    const t = randInt(rng, 1, 9);
    const h = randInt(rng, 1, 9);
    const o = randInt(rng, 1, 9);
    const num = t * 1000 + h * 100 + o;
    const ans = `${t * 1000} + ${h * 100} + ${o}`;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Which is the correct expanded form for ${num.toLocaleString('en-US')}?`,
      ans,
      [`${t * 100} + ${h * 10} + ${o}`, `${t * 1000} + ${h * 10} + ${o}`, `${t} + ${h} + ${o}`],
      'Match each nonzero digit to its place value (thousands, hundreds, tens, ones).',
      `${num.toLocaleString('en-US')} = ${ans}.`
    );
  }
  if (/rounding/.test(lower)) {
    const place = pick(rng, [10, 100]);
    const raw = randInt(rng, 124, 986);
    const ans = Math.round(raw / place) * place;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Round ${raw} to the nearest ${place}.`,
      String(ans),
      [String(ans + place), String(Math.max(0, ans - place)), String(raw)],
      `Look at the digit immediately to the right of the ${place}s place.`,
      `${raw} rounds to ${ans} to the nearest ${place}.`
    );
  }
  const isSub = /subtract/i.test(lower);
  const a = randInt(rng, 250, 890);
  const b = randInt(rng, 110, isSub ? a - 25 : 490);
  const ans = isSub ? a - b : a + b;
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `${isSub ? 'Subtract' : 'Add'}: ${a} ${isSub ? '−' : '+'} ${b} = ?`,
    String(ans),
    [String(ans + 10), String(Math.max(1, ans - 10)), String(ans + 2)],
    'Line up ones, tens, and hundreds places carefully.',
    `${a} ${isSub ? '−' : '+'} ${b} = ${ans}.`
  );
}

function genEarlyGradesK2(rng, i, text) {
  const lower = text.toLowerCase();
  if (/count by 2|skip/.test(lower)) {
    const step = /5/.test(lower) ? 5 : /10/.test(lower) ? 10 : 2;
    const start = step * randInt(rng, 1, 4);
    const ans = start + 3 * step;
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Skip count by ${step}s: ${start}, ${start + step}, ${start + 2 * step}, ___`,
      String(ans),
      [String(ans + 1), String(ans + step), String(Math.max(1, ans - step))],
      `Add ${step} to ${start + 2 * step}.`,
      `${start + 2 * step} + ${step} = ${ans}.`
    );
  }
  if (/add|within 5|within 10|missing part|fingers|subtraction/i.test(lower)) {
    const isSub = /subtract|missing/i.test(lower);
    const a = randInt(rng, 1, 5);
    const b = randInt(rng, 1, 4);
    if (isSub && /missing/i.test(lower)) {
      const total = a + b;
      return makeMcItem(
        rng,
        `q-${i + 1}`,
        `Find the missing part: ${a} + ___ = ${total}`,
        String(b),
        [String(total), String(b + 1), String(Math.max(1, b - 1))],
        `Count up from ${a} to ${total}.`,
        `${a} + ${b} = ${total}, so the missing part is ${b}.`
      );
    }
    return makeMcItem(
      rng,
      `q-${i + 1}`,
      `Count to add: ${'⭐'.repeat(a)} + ${'⭐'.repeat(b)} (${a} + ${b}) = ?`,
      String(a + b),
      [String(a + b + 1), String(Math.max(1, a + b - 1)), String(a + b + 2)],
      'Count all the stars together.',
      `${a} + ${b} = ${a + b}.`
    );
  }
  const n = randInt(rng, 2, 10);
  const icon = pick(rng, ['🍎', '⭐', '🐣', '🟦', '🎈']);
  return makeMcItem(
    rng,
    `q-${i + 1}`,
    `Count how many you see:  ${Array.from({ length: n }, () => icon).join(' ')}`,
    String(n),
    [String(n + 1), String(Math.max(1, n - 1)), String(n + 2)],
    'Point to each picture one by one as you count.',
    `There are ${n} ${icon} in the group.`
  );
}

/** Generate by grade when a prompt is broad (e.g., "10-question skill check"). */
function genByGradeFallback(rng, i, grade) {
  const g = String(grade || '5').toUpperCase();
  if (g === 'K' || g === '1') return genEarlyGradesK2(rng, i, i % 2 === 0 ? 'count' : 'add');
  if (g === '2' || g === '3') return i % 2 === 0 ? genPlaceValueAddSub(rng, i, '') : genMultiplication(rng, i, '2-digit');
  if (g === '4' || g === '5') {
    const fns = [() => genFractionsGeneral(rng, i, 'unlike'), () => genDecimals(rng, i, ''), () => genDivision(rng, i, ''), () => genVolumeSurfaceGeometry(rng, i, '')];
    return fns[i % fns.length]();
  }
  if (g === '6' || g === '7' || g === '8') {
    const fns = [() => genEquationsExpressions(rng, i, g), () => genSlopeLinearFunctions(rng, i), () => genPythagorean(rng, i), () => genRatiosPercents(rng, i), () => genInequalities(rng, i)];
    return fns[i % fns.length]();
  }
  if (g === '9' || g === '10') {
    const fns = [() => genAlgebraAdvanced(rng, i), () => genSystems(rng, i), () => genPythagorean(rng, i), () => genShapesAngles(rng, i, 'triangle')];
    return fns[i % fns.length]();
  }
  if (g === '11') return i % 2 === 0 ? genTrigonometry(rng, i) : genAlgebraAdvanced(rng, i);
  return i % 2 === 0 ? genCalculus(rng, i) : genTrigonometry(rng, i);
}

/** Match task prompt text & grade to the right multiple-choice problem generator. */
export function generateMathQuiz(task, grade = '5', attempt = 0) {
  const text = `${task?.title || ''} ${task?.instructions || ''}`.trim();
  const lower = text.toLowerCase();
  const count = extractQuestionCount(task, grade);
  const rng = createRng(`${task?.id || 'task'}|${text}|g${grade}|v${attempt}`);

  let topicLabel = `Grade ${grade || '5'} Math Practice`;
  let builder = (i) => genByGradeFallback(rng, i, grade);

  if (/divid\w*\s+unit\s+fraction/i.test(lower)) {
    topicLabel = 'Dividing Unit Fractions by Whole Numbers';
    builder = (i) => genDivideUnitFractionByWhole(rng, i);
  } else if (/divid\w*\s+whole\s+numbers?\s+by\s+unit\s+fraction/i.test(lower)) {
    topicLabel = 'Dividing Whole Numbers by Unit Fractions';
    builder = (i) => genDivideWholeByUnitFraction(rng, i);
  } else if (/multiply\w*\s+fraction|fraction\s+multiplication|scaling|recipe\s+fraction/i.test(lower)) {
    topicLabel = 'Multiplying & Scaling Fractions';
    builder = (i) => genMultiplyFractions(rng, i, text);
  } else if (/fraction|mixed\s+number|denominator/i.test(lower)) {
    topicLabel = 'Fractions & Mixed Numbers';
    builder = (i) => genFractionsGeneral(rng, i, text);
  } else if (/decimal|powers?\s+of\s+10|grocery|budgeting/i.test(lower)) {
    topicLabel = 'Decimal Operations & Place Value';
    builder = (i) => genDecimals(rng, i, text);
  } else if (/calculus|limit|derivative|riemann|integral|fundamental theorem|optimization/i.test(lower)) {
    topicLabel = 'Intro to Calculus';
    builder = (i) => genCalculus(rng, i);
  } else if (/trigonometr|unit\s+circle|radian|\bsin\b|\bcos\b|\btan\b|amplitude|midline|pythagorean\s+identit/i.test(lower)) {
    topicLabel = 'Intro to Trigonometry';
    builder = (i) => genTrigonometry(rng, i);
  } else if (/quadratic|factor|discriminant|completing\s+the\s+square|vertex|polynomial|asymptote|logarithm|exponential/i.test(lower)) {
    topicLabel = 'Algebra & Polynomial Bridges';
    builder = (i) => genAlgebraAdvanced(rng, i);
  } else if (/systems?\s+of\s+(linear\s+)?equations?|substitution|elimination/i.test(lower)) {
    topicLabel = 'Systems of Linear Equations';
    builder = (i) => genSystems(rng, i);
  } else if (/pythagorean|hypotenuse|distance\s+formula/i.test(lower)) {
    topicLabel = 'Pythagorean Theorem & Distance';
    builder = (i) => genPythagorean(rng, i);
  } else if (/slope|y-intercept|y\s*=\s*mx|linear|rate\s+of\s+change|function\s+notation|domain|range/i.test(lower)) {
    topicLabel = 'Linear Functions & Slope';
    builder = (i) => genSlopeLinearFunctions(rng, i);
  } else if (/inequalit/i.test(lower)) {
    topicLabel = 'Solving Inequalities';
    builder = (i) => genInequalities(rng, i);
  } else if (/equation|expression|like\s+terms|distribut/i.test(lower)) {
    topicLabel = 'Expressions & Equations';
    builder = (i) => genEquationsExpressions(rng, i, grade);
  } else if (/volume|surface\s+area|perimeter|area|circumference|cylinder|cone|sphere/i.test(lower) && !/3d\s+shape/i.test(lower)) {
    topicLabel = 'Area, Perimeter & Volume';
    builder = (i) => genVolumeSurfaceGeometry(rng, i, text);
  } else if (/transformation|translation|reflection|rotation|dilation/i.test(lower)) {
    topicLabel = 'Coordinate Transformations';
    builder = (i) => genTransformations(rng, i, text);
  } else if (/triangle|quadrilateral|angle|3d\s+shape|shapes|polygon|spheres\s*&\s*cubes/i.test(lower)) {
    topicLabel = 'Geometry & Shapes';
    builder = (i) => genShapesAngles(rng, i, text);
  } else if (/coordinate|ordered\s+pair|quadrant|numerical\s+pattern/i.test(lower)) {
    topicLabel = 'Coordinate Plane & Patterns';
    builder = (i) => genCoordinate(rng, i);
  } else if (/ratio|proportion|unit\s+rate|percent/i.test(lower)) {
    topicLabel = 'Ratios, Rates & Percentages';
    builder = (i) => genRatiosPercents(rng, i);
  } else if (/exponent|square\s+root|scientific\s+notation/i.test(lower)) {
    topicLabel = 'Exponents & Square Roots';
    builder = (i) => genExponentsRoots(rng, i);
  } else if (/integer|negative|order\s+of\s+operations/i.test(lower)) {
    topicLabel = 'Integers & Order of Operations';
    builder = (i) => genIntegersPemdas(rng, i);
  } else if (/statistics|mean|median|mode|range|probability|line\s+plot|data\s+graph/i.test(lower)) {
    topicLabel = 'Statistics & Probability';
    builder = (i) => genStatsProb(rng, i, text);
  } else if (/long\s+division|divid/i.test(lower)) {
    topicLabel = 'Division Practice';
    builder = (i) => genDivision(rng, i, text);
  } else if (/multipl/i.test(lower)) {
    topicLabel = 'Multiplication Practice';
    builder = (i) => genMultiplication(rng, i, text);
  } else if (/place\s+value|expanded\s+form|rounding|multi-digit/i.test(lower)) {
    topicLabel = 'Place Value, Rounding & Operations';
    builder = (i) => genPlaceValueAddSub(rng, i, text);
  } else if (String(grade).toUpperCase() === 'K' || /count|skip\s+count|within\s+5|within\s+10|fingers|missing\s+part/i.test(lower)) {
    topicLabel = 'Counting & Number Sense';
    builder = (i) => genEarlyGradesK2(rng, i, text);
  }

  const questions = Array.from({ length: count }, (_, i) => builder(i));
  return { topicLabel, count, questions };
}

/* ---------- Draft Serialization & Grading ---------- */

export function encodeMathDraft({ attempt = 0, answers = {}, scratchNotes = '' }) {
  return `${MATH_DRAFT_PREFIX}${JSON.stringify({ attempt, answers, scratchNotes })}`;
}

export function decodeMathDraft(raw) {
  if (typeof raw !== 'string' || !raw) {
    return { attempt: 0, answers: {}, scratchNotes: '' };
  }
  if (raw.startsWith(MATH_DRAFT_PREFIX)) {
    try {
      const parsed = JSON.parse(raw.slice(MATH_DRAFT_PREFIX.length));
      if (parsed && typeof parsed === 'object') {
        return {
          attempt: Number.isInteger(parsed.attempt) && parsed.attempt >= 0 ? parsed.attempt : 0,
          answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
          scratchNotes: typeof parsed.scratchNotes === 'string' ? parsed.scratchNotes : '',
        };
      }
    } catch {
      // Fallback to raw scratch notes if malformed
    }
  }
  return { attempt: 0, answers: {}, scratchNotes: raw };
}

export function gradeMathQuiz(quiz, answers = {}) {
  const questions = quiz?.questions || [];
  let correct = 0;
  let answeredCount = 0;
  const breakdown = questions.map((q) => {
    const selectedIndex = Number.isInteger(answers[q.id]) ? answers[q.id] : null;
    if (selectedIndex !== null) answeredCount += 1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) correct += 1;
    return {
      id: q.id,
      prompt: q.prompt,
      selectedIndex,
      selectedText: selectedIndex !== null ? q.choices[selectedIndex] : '(unanswered)',
      correctIndex: q.correctIndex,
      correctText: q.choices[q.correctIndex],
      isCorrect,
      explanation: q.explanation,
    };
  });
  const total = questions.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percent, answeredCount, breakdown };
}

export function formatMathSubmissionText(quiz, answers = {}, scratchNotes = '') {
  const result = gradeMathQuiz(quiz, answers);
  const lines = [
    `Math Quiz: ${quiz.topicLabel}`,
    `Score: ${result.correct}/${result.total} (${result.percent}%) · Answered ${result.answeredCount}/${result.total}`,
    '',
    'Answers:',
  ];
  result.breakdown.forEach((item, idx) => {
    const mark = item.isCorrect ? '✓' : '✗';
    const detail = item.isCorrect
      ? `${item.selectedText} (${mark})`
      : `${item.selectedText} (${mark} — Answer: ${item.correctText})`;
    lines.push(`${idx + 1}. ${item.prompt}`);
    lines.push(`   Chosen: ${detail}`);
  });
  if (scratchNotes && scratchNotes.trim()) {
    lines.push('', 'Scratchpad & Notes:', scratchNotes.trim());
  }
  return lines.join('\n');
}

export function parseMathSubmissionScore(text) {
  if (typeof text !== 'string') return null;
  const m = text.match(/^Score:\s*(\d+)\s*\/\s*(\d+)/m);
  if (!m) return null;
  const score = Number(m[1]);
  const max = Number(m[2]);
  return Number.isFinite(score) && Number.isFinite(max) && max > 0 ? { score, max } : null;
}
