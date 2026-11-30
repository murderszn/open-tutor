/** Small, bounded arithmetic helpers shared by the study tools. */
export function calculateExpression(expression) {
  const source = expression.replaceAll('×', '*').replaceAll('÷', '/').replaceAll('−', '-').trim();
  if (!source || source.length > 200) throw new Error('Enter a calculation with up to 200 characters.');
  const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/%]/g) || [];
  if (tokens.join('') !== source.replace(/\s/g, '')) throw new Error('Use numbers, parentheses, and + − × ÷ symbols.');
  let position = 0;
  function primary() {
    const token = tokens[position++];
    if (token === '+' || token === '-') return (token === '-' ? -1 : 1) * primary();
    if (token === '(') {
      const result = sum();
      if (tokens[position++] !== ')') throw new Error('Check your parentheses.');
      return result;
    }
    if (token === undefined || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) throw new Error('Check the numbers and operators.');
    return Number(token);
  }
  function product() {
    let result = primary();
    while (['*', '/', '%'].includes(tokens[position])) {
      const operator = tokens[position++];
      const right = primary();
      if (operator !== '*' && right === 0) throw new Error('You cannot divide by zero.');
      result = operator === '*' ? result * right : operator === '/' ? result / right : result % right;
    }
    return result;
  }
  function sum() {
    let result = product();
    while (['+', '-'].includes(tokens[position])) {
      const operator = tokens[position++];
      const right = product();
      result = operator === '+' ? result + right : result - right;
    }
    return result;
  }
  const result = sum();
  if (position !== tokens.length || !Number.isFinite(result)) throw new Error('Check your calculation.');
  return Number(result.toPrecision(12));
}

export function greatestCommonDivisor(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function fractionOperation(a, b, c, d, operator) {
  if (![a, b, c, d].every(n => Number.isInteger(n) && Math.abs(n) <= 1000) || b <= 0 || d <= 0) {
    throw new Error('Use whole numbers from −1,000 to 1,000 and positive denominators.');
  }
  let numerator, denominator, explanation;
  const common = b * d / greatestCommonDivisor(b, d);
  if (operator === '+' || operator === '-') {
    numerator = a * (common / b) + (operator === '+' ? 1 : -1) * c * (common / d);
    denominator = common;
    explanation = `Use a common denominator of ${common}: ${a * (common / b)}/${common} ${operator === '+' ? '+' : '−'} ${c * (common / d)}/${common}, then simplify.`;
  } else if (operator === '*') {
    numerator = a * c; denominator = b * d;
    explanation = 'Multiply the numerators and the denominators, then simplify.';
  } else if (operator === '/') {
    if (c === 0) throw new Error('You cannot divide by a zero fraction.');
    numerator = a * d; denominator = b * c;
    explanation = `Multiply by the reciprocal: ${a}/${b} × ${d}/${c}, then simplify.`;
  } else throw new Error('Choose an operation.');
  if (denominator < 0) { numerator *= -1; denominator *= -1; }
  const divisor = greatestCommonDivisor(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor, decimal: numerator / denominator, explanation };
}

export const UNIT_GROUPS = {
  length: { label: 'Length', units: { mm: ['Millimeters', .001], cm: ['Centimeters', .01], m: ['Meters', 1], km: ['Kilometers', 1000], in: ['Inches', .0254], ft: ['Feet', .3048], yd: ['Yards', .9144], mi: ['Miles', 1609.344] } },
  mass: { label: 'Mass', units: { g: ['Grams', 1], kg: ['Kilograms', 1000], oz: ['Ounces', 28.349523125], lb: ['Pounds', 453.59237] } },
  volume: { label: 'Volume', units: { ml: ['Milliliters', 1], l: ['Liters', 1000], cup: ['US cups', 236.5882365], floz: ['US fluid ounces', 29.5735295625], gal: ['US gallons', 3785.411784] } },
  time: { label: 'Time', units: { sec: ['Seconds', 1], min: ['Minutes', 60], hr: ['Hours', 3600], day: ['Days', 86400] } },
  temperature: { label: 'Temperature', units: { c: ['Celsius (°C)'], f: ['Fahrenheit (°F)'], k: ['Kelvin (K)'] } },
};
export function convertUnit(value, category, from, to) {
  const units = UNIT_GROUPS[category]?.units;
  if (!units?.[from] || !units[to] || !Number.isFinite(value)) throw new Error('Enter a number and choose matching units.');
  if (category === 'temperature') {
    const celsius = from === 'f' ? (value - 32) * 5 / 9 : from === 'k' ? value - 273.15 : value;
    if (celsius < -273.15 - 1e-10) throw new Error('Temperature cannot be below absolute zero.');
    const result = to === 'f' ? celsius * 9 / 5 + 32 : to === 'k' ? celsius + 273.15 : celsius;
    if (!Number.isFinite(result)) throw new Error('Try a smaller number.');
    return result;
  }
  if (value < 0) throw new Error('Use a positive amount or zero for this measurement.');
  const result = value * units[from][1] / units[to][1];
  if (!Number.isFinite(result)) throw new Error('Try a smaller number.');
  return result;
}
export const formatNumber = value => Number(value.toPrecision(10)).toLocaleString('en-US', { maximumSignificantDigits: 10 });

export function practiceQuestion(mode, random = Math.random) {
  const integer = max => Math.floor(random() * max) + 1;
  const a = integer(mode === 'add100' ? 50 : 12);
  const b = integer(mode === 'add100' ? 50 : 12);
  if (mode === 'multiply') return { prompt: `${a} × ${b}`, answer: a * b, hint: `Think of ${a} groups of ${b}.` };
  if (mode === 'divide') return { prompt: `${a * b} ÷ ${b}`, answer: a, hint: `What number multiplied by ${b} makes ${a * b}?` };
  if (mode === 'subtract') return { prompt: `${a + b} − ${b}`, answer: a, hint: `Count back ${b} from ${a + b}.` };
  return { prompt: `${a} + ${b}`, answer: a + b, hint: `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)}.` };
}
