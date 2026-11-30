import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateExpression, convertUnit, fractionOperation, practiceQuestion, UNIT_GROUPS } from '../src/lib/studyMath.js';

test('calculator respects precedence, grouping, decimal values, unary signs, and display symbols', () => {
  for (const [expression, expected] of [['2 + 3 * 4', 14], ['(12 + 8) × 3', 60], ['−3 ÷ .5', -6], ['0.1 + 0.2', .3], ['17 % 5', 2], ['-(2+3)', -5]]) assert.equal(calculateExpression(expression), expected);
});
test('calculator rejects executable text, incomplete expressions, zero division, and oversized input', () => {
  for (const expression of ['alert(1)', '1;2', 'Math.random()', '2**3', '1 +', '1 2', '(1+2', '1/0', '5%0', '', '1'.repeat(201)]) {
    assert.throws(() => calculateExpression(expression), Error, expression);
  }
});
test('fractions reduce correctly, preserve negative signs, and explain unlike denominators', () => {
  const sum = fractionOperation(1, 2, 1, 4, '+');
  assert.equal(sum.numerator, 3); assert.equal(sum.denominator, 4); assert.match(sum.explanation, /common denominator of 4/);
  const difference = fractionOperation(1, 3, 1, 2, '-');
  assert.equal(difference.numerator, -1); assert.equal(difference.denominator, 6);
  assert.deepEqual(fractionOperation(2, 3, 3, 4, '*').decimal, .5);
  const quotient = fractionOperation(1, 2, -3, 4, '/');
  assert.equal(quotient.numerator, -2); assert.equal(quotient.denominator, 3);
  const zero = fractionOperation(1, 2, 1, 2, '-');
  assert.equal(zero.numerator, 0); assert.equal(zero.denominator, 1);
  for (const args of [[1, 0, 1, 2, '+'], [1, 2, 0, 2, '/'], [1.5, 2, 1, 3, '+'], [1001, 2, 1, 3, '+'], [NaN, 2, 1, 3, '+']]) assert.throws(() => fractionOperation(...args));
});
test('unit conversion handles scale and temperature offsets, including US volume', () => {
  assert.equal(convertUnit(100, 'length', 'cm', 'm'), 1);
  assert.equal(convertUnit(1, 'length', 'in', 'cm'), 2.54);
  assert.equal(convertUnit(1, 'mass', 'lb', 'kg'), .45359237);
  assert.equal(convertUnit(1, 'volume', 'cup', 'ml'), 236.5882365);
  assert.equal(convertUnit(2, 'time', 'hr', 'min'), 120);
  assert.equal(convertUnit(32, 'temperature', 'f', 'c'), 0);
  assert.equal(convertUnit(0, 'temperature', 'c', 'k'), 273.15);
  assert.equal(convertUnit(-40, 'temperature', 'c', 'f'), -40);
  for (const args of [[NaN, 'length', 'cm', 'm'], [-1, 'mass', 'kg', 'g'], [1, 'length', 'kg', 'cm'], [-1, 'temperature', 'k', 'c'], [1e308, 'length', 'mi', 'mm']]) assert.throws(() => convertUnit(...args));
});
test('every available unit pair round trips within floating-point tolerance', () => {
  for (const [category, { units }] of Object.entries(UNIT_GROUPS)) {
    for (const from of Object.keys(units)) for (const to of Object.keys(units)) {
      const roundTrip = convertUnit(convertUnit(100, category, from, to), category, to, from);
      assert.ok(Math.abs(roundTrip - 100) < 1e-8, `${category}: ${from} → ${to}`);
    }
  }
});
test('practice creates exact whole-number division and bounded addition and multiplication', () => {
  for (let step = 0; step < 100; step++) {
    const random = () => step / 100;
    for (const mode of ['add', 'add100', 'subtract', 'multiply', 'divide']) {
      const question = practiceQuestion(mode, random);
      assert.equal(calculateExpression(question.prompt), question.answer);
      assert.ok(Number.isInteger(question.answer));
      assert.ok(question.hint.length > 0);
      if (mode === 'add100') assert.ok(question.answer <= 100);
      if (mode === 'multiply') assert.ok(question.answer <= 144);
    }
  }
});
