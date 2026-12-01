import { PRIMER_PASSAGES } from '../data/primerPassages.js';

const BAND_TABLE = [
  { maxLevel: 0.5, gradeLabel: 'Kindergarten', bandLabel: 'Pre-Reader & CVC', lexileBand: 'BR–120L' },
  { maxLevel: 1.0, gradeLabel: 'Kindergarten', bandLabel: 'Emergent Decoder', lexileBand: '100L–220L' },
  { maxLevel: 1.5, gradeLabel: 'Grade 1', bandLabel: 'Early Decodable Fluency', lexileBand: '200L–340L' },
  { maxLevel: 2.0, gradeLabel: 'Grade 1', bandLabel: 'Developing Reader', lexileBand: '300L–450L' },
  { maxLevel: 2.9, gradeLabel: 'Grade 2', bandLabel: 'Fluent Reader', lexileBand: '420L–580L' },
  { maxLevel: 3.9, gradeLabel: 'Grade 3', bandLabel: 'Confident Reader', lexileBand: '550L–720L' },
  { maxLevel: 4.9, gradeLabel: 'Grade 4', bandLabel: 'Analytical Reader', lexileBand: '680L–840L' },
  { maxLevel: 5.9, gradeLabel: 'Grade 5', bandLabel: 'Independent Synthesis', lexileBand: '800L–960L' },
  { maxLevel: 6.9, gradeLabel: 'Grade 6', bandLabel: 'Middle School Inquiry', lexileBand: '900L–1040L' },
  { maxLevel: 7.9, gradeLabel: 'Grade 7', bandLabel: 'Critical Nonfiction & Literature', lexileBand: '980L–1120L' },
  { maxLevel: 8.9, gradeLabel: 'Grade 8', bandLabel: 'Evidence & Argument Reading', lexileBand: '1050L–1190L' },
  { maxLevel: 10.5, gradeLabel: 'Grades 9–10', bandLabel: 'High School Seminar', lexileBand: '1120L–1280L' },
  { maxLevel: 12.9, gradeLabel: 'Grades 11–12', bandLabel: 'Advanced Synthesis & Rhetoric', lexileBand: '1220L–1400L' },
];

export function roundLevel(value) {
  return Math.round(Math.min(12.9, Math.max(0.2, Number(value) || 0.5)) * 10) / 10;
}

export function defaultLevelForGrade(grade) {
  if (grade === 'K') return 0.5;
  const num = Number(grade);
  if (Number.isFinite(num) && num >= 1 && num <= 12) return roundLevel(num);
  return 1.0;
}

export function bandForLevel(level) {
  const safe = roundLevel(level);
  const entry = BAND_TABLE.find(b => safe <= b.maxLevel) || BAND_TABLE[BAND_TABLE.length - 1];
  return {
    level: safe,
    gradeLabel: entry.gradeLabel,
    bandLabel: entry.bandLabel,
    lexileBand: entry.lexileBand,
  };
}

function tokenizeWords(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Compare expected passage words against spoken/self-checked transcript in order
 * and report word accuracy % plus specific struggled words.
 */
export function computeWordAccuracy(expectedText, spokenText, manualStruggledWords = []) {
  const expected = tokenizeWords(expectedText);
  if (!expected.length) {
    return { accuracy: 100, matchedCount: 0, totalWords: 0, struggledWords: [] };
  }

  const manualSet = new Set((manualStruggledWords || []).map(w => w.toLowerCase().trim()).filter(Boolean));
  const spoken = tokenizeWords(spokenText);

  if (!spoken.length) {
    const missed = expected.filter(w => manualSet.has(w));
    const uniqueMissed = [...new Set(missed)];
    const accuracy = Math.max(0, Math.round(((expected.length - missed.length) / expected.length) * 100));
    return {
      accuracy,
      matchedCount: expected.length - missed.length,
      totalWords: expected.length,
      struggledWords: uniqueMissed,
    };
  }

  let matchedCount = 0;
  const struggled = [];
  let spokenCursor = 0;

  for (const target of expected) {
    if (manualSet.has(target)) {
      struggled.push(target);
      continue;
    }
    let foundIndex = -1;
    const windowEnd = Math.min(spoken.length, spokenCursor + 6);
    for (let j = spokenCursor; j < windowEnd; j++) {
      if (spoken[j] === target) {
        foundIndex = j;
        break;
      }
    }
    if (foundIndex >= 0) {
      matchedCount++;
      spokenCursor = foundIndex + 1;
    } else {
      struggled.push(target);
    }
  }

  const accuracy = Math.round((matchedCount / expected.length) * 100);
  return {
    accuracy,
    matchedCount,
    totalWords: expected.length,
    struggledWords: [...new Set(struggled)].slice(0, 12),
  };
}

export function scoreComprehension(passage, selectedAnswers = {}, retellText = '') {
  const checks = Array.isArray(passage?.comprehensionChecks) ? passage.comprehensionChecks : [];
  let correctCount = 0;
  for (const q of checks) {
    if (selectedAnswers[q.id] === q.answerIndex) {
      correctCount++;
    }
  }

  const retellWords = new Set(tokenizeWords(retellText));
  const keywords = passage?.retellPrompt?.keywords || [];
  const retellMatchedKeywords = keywords.filter(kw => retellWords.has(kw.toLowerCase()));
  const retellPoints = keywords.length
    ? Math.min(1, retellMatchedKeywords.length / Math.min(2, keywords.length))
    : (retellText.trim().length >= 12 ? 1 : 0);

  const totalUnits = checks.length + (passage?.retellPrompt ? 1 : 0);
  const earnedUnits = correctCount + (passage?.retellPrompt ? retellPoints : 0);
  const score = totalUnits > 0 ? Math.round((earnedUnits / totalUnits) * 100) : 100;

  return {
    score,
    correctCount,
    totalChecks: checks.length,
    retellMatchedKeywords,
  };
}

export function computeNextReadingLevel(currentLevel, accuracy, comprehension) {
  const safeCurrent = roundLevel(currentLevel);
  const acc = Number(accuracy) || 0;
  const comp = Number(comprehension) || 0;

  let levelDelta = 0;
  let status = 'steady';
  let recommendation = 'Solid practice! Read one more passage in this band to lock in fluency.';

  if (acc >= 90 && comp >= 85) {
    levelDelta = 0.3;
    status = 'level-up';
    recommendation = 'Strong decoding and comprehension! Advancing to a richer reading band.';
  } else if (acc >= 80 && comp >= 75) {
    levelDelta = 0.2;
    status = 'advance';
    recommendation = 'Ready to stretch upward! Stepping up reading complexity gently.';
  } else if (acc < 65 || comp < 60) {
    levelDelta = safeCurrent > 0.3 ? -0.2 : 0;
    status = 'scaffold';
    recommendation = 'Let’s slow down and reinforce these sounds together before stepping up.';
  }

  const nextLevel = roundLevel(safeCurrent + levelDelta);
  const band = bandForLevel(nextLevel);
  return {
    previousLevel: safeCurrent,
    nextLevel,
    levelDelta: Math.round((nextLevel - safeCurrent) * 10) / 10,
    status,
    recommendation,
    ...band,
  };
}

export function selectRecommendedPassage(profile, passages = PRIMER_PASSAGES) {
  if (!passages.length) return null;
  const targetLevel = roundLevel(profile?.level ?? 1.0);
  const completedIds = new Set((profile?.sessions || []).map(s => s.passageId));
  const unread = passages.filter(p => !completedIds.has(p.id));
  const pool = unread.length ? unread : passages;

  return [...pool].sort((a, b) => Math.abs(a.level - targetLevel) - Math.abs(b.level - targetLevel))[0];
}
