import { getAssignmentQuizBank } from '../data/assignmentQuizBanks.js';
import { parseAssignmentQuiz } from './assignmentQuizSource.js';
import { createRng, decodeMathDraft } from './mathQuizGenerator.js';

const DRAFT_PREFIX = '__OPENTUTOR_QUIZ_V1__:';
const MATH_DRAFT_PREFIX = '__OPENTUTOR_MATH_MC_V1__:';

function questionKey(question) {
  return JSON.stringify([question.prompt, question.choices]);
}

function questionId(question) {
  let hash = 2166136261;
  for (const char of questionKey(question)) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  return `question-${(hash >>> 0).toString(36)}`;
}

function shuffleChoices(question, rng) {
  const choices = question.choices.map((choice, index) => ({ choice, index }));
  for (let i = choices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return {
    ...question,
    choices: choices.map(({ choice }) => choice),
    correctIndex: choices.findIndex(({ index }) => index === question.correctIndex),
  };
}

export function buildAssignmentQuiz(task, grade, assignment, body, starterContent, materialPrompts = []) {
  const title = task.title || assignment?.title || 'Assignment';
  const assumeQuiz = /\b(?:quiz|assessment|test questions)\b/i.test(title);
  const authored = parseAssignmentQuiz(task.instructions, { assumeQuiz }).concat(parseAssignmentQuiz(body));
  if (!authored.length) authored.push(...materialPrompts.map(prompt => ({ prompt })));
  const bank = authored.length ? [] : getAssignmentQuizBank(task, grade, assignment);
  const rng = createRng(`${task.id || title}:${grade}`);
  let questions = authored.length ? authored : bank.map(question => shuffleChoices(question, rng));

  if (!questions.length && starterContent?.items.length) {
    questions = [{ prompt: `${starterContent.intro}\n\n${starterContent.items.map(item => `- ${item}`).join('\n')}` }];
  }
  if (!questions.length) {
    questions = [{ prompt: 'Use the assignment directions above to answer each requested part. Include an example or evidence where the task asks for it.' }];
  }

  const unique = new Map();
  for (const question of questions) {
    const key = questionKey(question);
    if (!unique.has(key) || (!hasQuizKey(unique.get(key)) && hasQuizKey(question))) unique.set(key, question);
  }
  const items = [...unique.values()].map(question => ({ ...question, id: questionId(question) }));
  return { topicLabel: title, count: items.length, questions: items };
}

export function isQuizDraft(text) {
  return typeof text === 'string' && (text.startsWith(DRAFT_PREFIX) || text.startsWith(MATH_DRAFT_PREFIX));
}

export function decodeQuizDraft(raw, quiz) {
  if (typeof raw === 'string' && raw.startsWith(MATH_DRAFT_PREFIX)) return decodeMathDraft(raw);
  if (typeof raw === 'string' && raw.startsWith(DRAFT_PREFIX)) {
    try {
      const { attempt, answers, scratchNotes } = JSON.parse(raw.slice(DRAFT_PREFIX.length));
      return {
        attempt: Number.isSafeInteger(attempt) && attempt >= 0 ? attempt : 0,
        answers: answers && typeof answers === 'object' && !Array.isArray(answers) ? answers : {},
        scratchNotes: typeof scratchNotes === 'string' ? scratchNotes : '',
      };
    } catch {
      // Keep the original text visible if the draft cannot be decoded.
    }
  }
  const text = typeof raw === 'string' ? raw : '';
  const firstWritten = quiz?.questions.find(question => !question.choices);
  return {
    attempt: 0,
    answers: firstWritten && text ? { [firstWritten.id]: text } : {},
    scratchNotes: firstWritten ? '' : text,
  };
}

export function encodeQuizDraft(draft) {
  return `${DRAFT_PREFIX}${JSON.stringify(draft)}`;
}

export function hasQuizKey(question) {
  return Number.isInteger(question.correctIndex) &&
    question.correctIndex >= 0 && question.correctIndex < (question.choices?.length || 0);
}

export function gradeAssignmentQuiz(quiz, answers) {
  let answeredCount = 0;
  let correct = 0;
  let scorable = 0;
  for (const question of quiz.questions) {
    const answer = answers[question.id];
    const keyed = hasQuizKey(question);
    if (keyed) scorable += 1;
    const answered = question.choices
      ? Number.isInteger(answer) && answer >= 0 && answer < question.choices.length
      : typeof answer === 'string' && Boolean(answer.trim());
    if (answered) {
      answeredCount += 1;
      if (keyed && answer === question.correctIndex) correct += 1;
    }
  }
  return { answeredCount, correct, scorable, total: quiz.questions.length };
}

export function formatQuizSubmission(quiz, answers, scratchNotes) {
  const result = gradeAssignmentQuiz(quiz, answers);
  const gradeLine = result.scorable === result.total
    ? `Score: ${result.correct}/${result.scorable}`
    : result.scorable ? `Auto-checked: ${result.correct}/${result.scorable} · Other answers need educator review` : 'Answers ready for educator review';
  const lines = [`Assignment quiz: ${quiz.topicLabel.replace(/\s+/g, ' ')}`, gradeLine, `Answered ${result.answeredCount}/${result.total}`, ''];
  quiz.questions.forEach((question, index) => {
    const answer = answers[question.id];
    const selected = question.choices ? Number.isInteger(answer) && question.choices[answer] : typeof answer === 'string' ? answer.trim() : '';
    lines.push(`${index + 1}. ${question.prompt}`, `Response: ${selected || '(unanswered)'}`);
    if (hasQuizKey(question)) lines.push(`Correct answer: ${question.choices[question.correctIndex]}`);
    lines.push('');
  });
  if (scratchNotes.trim()) lines.push('Scratchpad & notes', scratchNotes.trim());
  return lines.join('\n').trimEnd();
}

export function parseAssignmentQuizScore(text) {
  const match = /^Assignment quiz: [^\n]+\nScore: (\d+)\/(\d+)(?:\n|$)/.exec(text || '');
  if (!match) return null;
  const [, rawScore, rawMax] = match;
  const score = Number(rawScore);
  const max = Number(rawMax);
  return Number.isSafeInteger(max) && max > 0 && score <= max ? { score, max } : null;
}
