import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeMathDraft,
  encodeMathDraft,
  extractQuestionCount,
  formatMathSubmissionText,
  generateMathQuiz,
  gradeMathQuiz,
  parseMathSubmissionScore,
} from '../src/lib/mathQuizGenerator.js';

test('exact target task learning-center-04b085210aef6098bb72 generates 10 unit-fraction division MC questions', () => {
  const targetTask = {
    id: 'learning-center-04b085210aef6098bb72',
    subject: 'Math',
    title: 'Math Study Block: 10 problems on dividing unit fractions by whole numbers (e.g., 1/3 divided by 2 = 1/6) using visual fraction models.',
    instructions: 'Math Study Block: 10 problems on **dividing unit fractions by whole numbers** (e.g., 1/3 divided by 2 = 1/6) using visual fraction models.',
  };
  const quiz1 = generateMathQuiz(targetTask, '5', 0);
  const quiz2 = generateMathQuiz(targetTask, '5', 0);

  assert.equal(quiz1.count, 10);
  assert.equal(quiz1.questions.length, 10);
  assert.equal(quiz1.topicLabel, 'Dividing Unit Fractions by Whole Numbers');
  assert.deepEqual(quiz1, quiz2, 'quiz generation should be deterministic for same seed');

  for (const q of quiz1.questions) {
    assert.equal(q.choices.length, 4);
    assert.equal(new Set(q.choices).size, 4, `expected 4 distinct choices in ${q.prompt}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    const match = q.prompt.match(/\(1\/(\d+)\)\s*÷\s*(\d+)/);
    assert.ok(match, `expected unit-fraction prompt format, got: ${q.prompt}`);
    const expected = `1/${Number(match[1]) * Number(match[2])}`;
    assert.equal(q.choices[q.correctIndex], expected);
  }
});

test('all grades K through 12 generate clean 4-choice Math quizzes with valid defaults', () => {
  const grades = ['K', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  for (const grade of grades) {
    const task = {
      id: `test-grade-${grade}`,
      subject: 'Math',
      title: `Midweek Math Quiz/Practice: complete a grade ${grade} skill check.`,
    };
    const expectedCount = grade === 'K' || grade === '1' ? 5 : 10;
    assert.equal(extractQuestionCount(task, grade), expectedCount);
    const quiz = generateMathQuiz(task, grade, 0);
    assert.equal(quiz.questions.length, expectedCount);
    for (const q of quiz.questions) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4, `duplicate choices in Grade ${grade}: ${q.prompt}`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
      assert.ok(!q.prompt.includes('NaN') && !q.prompt.includes('undefined'));
      for (const c of q.choices) {
        assert.ok(c.length > 0 && !c.includes('NaN') && !c.includes('undefined'));
      }
    }
  }
});

test('topic router produces valid questions across Calculus, Trig, Quadratics, Geometry, Systems, and Decimals', () => {
  const topics = [
    ['12', 'Intro to Calculus: 8 problems on limits, derivatives, and FTC integrals'],
    ['11', 'Intro to Trigonometry: 8 questions on radians, unit circle, and waves'],
    ['9', 'Algebra Bridge: 8 problems on factoring quadratics, vertex form, and logarithms'],
    ['8', 'Math Study Block: 8 multi-step word problems modeled with systems of linear equations'],
    ['8', 'Math Study Block: 8 problems on Pythagorean theorem and slope'],
    ['8', 'Math Study Block: 8 problems on volume of cylinders, cones, and spheres'],
    ['5', 'Math Study Block: 8 problems on multiplying decimals by decimals and powers of 10'],
  ];
  for (const [grade, title] of topics) {
    const quiz = generateMathQuiz({ id: title, subject: 'Math', title }, grade, 0);
    assert.equal(quiz.questions.length, 8);
    for (const q of quiz.questions) {
      assert.equal(q.choices.length, 4);
      assert.equal(new Set(q.choices).size, 4, `duplicate in topic "${title}": ${q.choices}`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    }
  }
});

test('math draft encoding, grading, submission formatting, and score parsing round-trip cleanly', () => {
  const quiz = generateMathQuiz({ id: 't1', subject: 'Math', title: '5 problems on solving inequalities' }, '8', 0);
  const answers = {
    [quiz.questions[0].id]: quiz.questions[0].correctIndex,
    [quiz.questions[1].id]: (quiz.questions[1].correctIndex + 1) % 4,
  };
  const scratchNotes = 'Divide by -2 and flip > to <.';

  const encoded = encodeMathDraft({ attempt: 1, answers, scratchNotes });
  const decoded = decodeMathDraft(encoded);
  assert.deepEqual(decoded, { attempt: 1, answers, scratchNotes });

  // Plain-text legacy draft falls back cleanly into scratchNotes
  assert.deepEqual(decodeMathDraft('old plain notes'), { attempt: 0, answers: {}, scratchNotes: 'old plain notes' });

  const graded = gradeMathQuiz(quiz, answers);
  assert.equal(graded.correct, 1);
  assert.equal(graded.answeredCount, 2);
  assert.equal(graded.total, 5);

  const text = formatMathSubmissionText(quiz, answers, scratchNotes);
  assert.match(text, /Score: 1\/5 \(20%\)/);
  assert.match(text, /Scratchpad & Notes:/);
  assert.deepEqual(parseMathSubmissionScore(text), { score: 1, max: 5 });
});
