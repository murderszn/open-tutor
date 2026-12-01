import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseAssignmentQuiz, stripAssignmentQuizAnswers } from '../src/lib/assignmentQuizSource.js';

test('extracts inline and wrapped choices with explicit isolated keys', () => {
  const input = `# Quiz\n\n**Q1.** Which color?\nA. Red B. Blue\nC. Green D. Gold\n\n2. Which animal?\nA) Cat\nB) Dog\nC) Bird\nD) Fish\n\n## Answer key\n1. B\n2. C\n`;
  assert.deepEqual(parseAssignmentQuiz(input), [
    { prompt: 'Which color?', choices: ['Red', 'Blue', 'Green', 'Gold'], correctIndex: 1 },
    { prompt: 'Which animal?', choices: ['Cat', 'Dog', 'Bird', 'Fish'], correctIndex: 2 },
  ]);
});

test('preserves options when key is missing or conflicting and excludes key text', () => {
  const out = parseAssignmentQuiz('# Quiz\n1. Which? A. One B. Two C. Three D. Four\n\n## Answers\n1. A\n1. B\n');
  assert.deepEqual(out, [{ prompt: 'Which?', choices: ['One', 'Two', 'Three', 'Four'] }]);
});

test('does not mistake lesson outlines, examples, supports, or teacher notes for tasks', () => {
  const input = '# Lesson\n## Concepts\n1. First concept\n2. Second concept\n## Independent practice\n1. Explain your reasoning.\n2. Compare two accounts.\n## Teacher note\n1. Answer: secret\n## Safety\n1. Do not run.\n';
  assert.deepEqual(parseAssignmentQuiz(input), [{prompt:'Explain your reasoning.'}, {prompt:'Compare two accounts.'}]);
});

test('reads a real social studies quiz without leaking the separate key', () => {
  const file = new URL('../../curriculum/grade-4/social-studies/units/unit-03-exploration-encounters-exchange-consequences/assessments/week-13_quiz.md', import.meta.url);
  const out = parseAssignmentQuiz(readFileSync(file, 'utf8'));
  assert.equal(out.length, 10);
  assert.match(out[0].prompt, /Which voyage came first\?/);
  assert.deepEqual(out[0].choices, ['Hudson (1609)', 'Cartier (1534)', 'Columbus (1492)', 'Cabot (1497)']);
  assert.ok(out.every(q => !('correctIndex' in q)));
  assert.match(out[9].prompt, /forced labor/);
});

test('extracts actual lesson practice but excludes worked and teacher material', () => {
  const file = new URL('../../curriculum/grade-10/language-arts/units/unit-02-comparative-theme/lessons/lesson-02-comparative-thesis.md', import.meta.url);
  const out = parseAssignmentQuiz(readFileSync(file, 'utf8'));
  assert.equal(out.length, 6);
  assert.match(out[3].prompt, /^Write a comparative thesis/);
  assert.ok(!out.some(q => /The texts and the shared question|Likely misconception/.test(q.prompt)));
});


test('strips explicitly labeled keys but preserves worked examples and later headings', () => {
  const doc = '# Quiz\n## Worked example\nAn answer is explained.\n## Answer Key\n1. B\n## Further reading\nRead more.';
  assert.equal(stripAssignmentQuizAnswers(doc), '# Quiz\n## Worked example\nAn answer is explained.\n## Further reading\nRead more.');
  assert.equal(stripAssignmentQuizAnswers('# Quiz\n1. Q?\n\n**Answers**\n1. B'), '# Quiz\n1. Q?\n');
});

test('handles real bold labels, blank-line bullet choices and wrapped text', () => {
  const doc = '# Quiz\n## Questions\n**1. (RL.6.2)** Which is true?\n\n- A. First\n- B. Second\n  continued\n- C. Third\n\n**Question 2:** Explain why.\n\n## ✅ Answer Key — teacher\n1. B — second is correct\n';
  assert.deepEqual(parseAssignmentQuiz(doc), [
    { prompt: 'Which is true?', choices: ['First', 'Second continued', 'Third'], correctIndex: 1 },
    { prompt: 'Explain why.' },
  ]);
  assert.doesNotMatch(stripAssignmentQuizAnswers(doc), /second is correct/);
});

test('preserves practice labels and ignores numbered passage paragraphs', () => {
  const doc = '# Practice Sets\n## Set A\n**A1.** Answer the question.\n\n**A2.** Which? (a) One (b) Two\n\n## The passage\n**1.** This is source prose.\n## Task 1\nWrite a paragraph explaining the point.\n';
  assert.deepEqual(parseAssignmentQuiz(doc), [
    {prompt:'Answer the question.'}, {prompt:'Which? (a) One (b) Two'},
    {prompt:'Write a paragraph explaining the point.'},
  ]);
});

test('reads actual standards-tagged multiple-choice quiz', () => {
  const file = new URL('../../curriculum/grade-6/language-arts/units/unit-02-literature-theme-plot-narrator/assessments/week-10_quiz.md', import.meta.url);
  const out = parseAssignmentQuiz(readFileSync(file, 'utf8'));
  assert.equal(out.length, 10);
  assert.equal(out[0].choices.length, 4);
  assert.match(out[1].choices[1], /letter eleven times/);
});

test('does not extract numbered prose beneath a passage subheading', () => {
  const doc = '# Assessment\n## The passage\n### A title\n**1.** The story begins.\n\n**2.** The story ends.\n## Questions\n1. What happened?\n';
  assert.deepEqual(parseAssignmentQuiz(doc), [{prompt:'What happened?'}]);
});

test('multipart and order questions remain complete written prompts', () => {
  const file = new URL('../../curriculum/grade-9/science/units/unit-02-cells-membranes-transport/assessments/week-10_quiz.md', import.meta.url);
  const out = parseAssignmentQuiz(readFileSync(file, 'utf8'));
  for (const i of [3, 5, 6, 9]) { assert.ok(!out[i].choices); assert.match(out[i].prompt, /\(a\).*\(b\)/); }
  const order = parseAssignmentQuiz('# Quiz\n1. Put these dates in order: A. 1492 B. 1609 C. 1534\n');
  assert.equal(order[0].choices, undefined);
  assert.match(order[0].prompt, /C\. 1534/);
  assert.deepEqual(parseAssignmentQuiz('# Quiz\n1. Which one is best explained by: (a) first (b) second\n')[0].choices, ['first', 'second']);
});

test('does not classify H1 story as passage and allows quiz override', () => {
  const file = new URL('../../curriculum/grade-4/language-arts/quizzes/literary-terms-story-elements-narrative-devices-quiz.md', import.meta.url);
  assert.equal(parseAssignmentQuiz(readFileSync(file, 'utf8')).length, 10);
  assert.equal(parseAssignmentQuiz('# Assignment\n1. Explain your answer.\n', { assumeQuiz: true }).length, 1);
});

test('captures oral heading questions without parenthetical answers', () => {
  const file = new URL('../../curriculum/grade-k/social-studies/units/unit-01-identity-belonging-and-classroom-community/assessments/week-04_quiz.md', import.meta.url);
  const out = parseAssignmentQuiz(readFileSync(file, 'utf8'));
  assert.equal(out.length, 8);
  assert.match(out[0].prompt, /makes you unique/);
  assert.doesNotMatch(out[2].prompt, /Eyes, kind face/);
});
