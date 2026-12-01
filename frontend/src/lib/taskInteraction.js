/**
 * Classifies how each student assignment should run in AssignmentRunner
 * so every K-12 task is genuinely completable without broken prompts or dead upload boxes.
 */

import { findBibleReferences } from './bibleLinks.js';

const LEGACY_PATH_REGEX = /(?:daily-dropbox|quizzes folder|save in students\/|save in the quizzes|migrated-subject-assignments)/i;

const STARTER_PACKS = [
  {
    match: /fact vs\.?\s*opinion/i,
    title: '6 Statements to Classify (Fact or Opinion + Evidence)',
    intro: 'Label each statement as a Fact (can be tested/verified) or Opinion (judgment/belief) and explain your reason:',
    items: [
      'Water boils at 100°C (212°F) at sea level.',
      'Solar panels are the best-looking power source for a neighborhood.',
      'Earth takes about 365.25 days to complete one orbit around the Sun.',
      'Python is easier and more fun to learn than any other coding language.',
      'The human heart pumps blood continuously through arteries and veins.',
      'Smartphones have made weekends more boring than outdoor board games.',
    ],
  },
  {
    match: /author'?s\s+purpose|\(pie\)/i,
    title: '3 Short Passages for PIE (Persuade, Inform, Entertain)',
    intro: 'Read each short passage below and state whether the author’s main purpose is to Persuade, Inform, or Entertain (and why):',
    items: [
      '1. "Every school should extend recess by 15 minutes because movement sharpens afternoon focus and teamwork!"',
      '2. "Monarch butterflies migrate up to 3,000 miles south each autumn using the sun and Earth’s magnetic field to navigate."',
      '3. "When Sam opened his backpack and a tiny green frog leaped onto the teacher’s desk, the whole class froze for three seconds before bursting into laughter."',
    ],
  },
  {
    match: /\bspelling\b.*words|week'?s\s+words/i,
    title: '10 Challenge Spelling Words',
    intro: 'Practice spelling each word cleanly, or swap in words from this week’s reading book, and use 3–5 of them in original sentences:',
    items: [
      'fraction · numerator · denominator · equivalent · continent',
      'experiment · hypothesis · observe · paragraph · evidence',
    ],
  },
  {
    match: /synonyms\s+and\s+antonyms/i,
    title: '5 Vocabulary Words (2 Synonyms + 2 Antonyms Each)',
    intro: 'Write two synonyms (similar meaning) and two antonyms (opposite meaning) for each word below:',
    items: [
      '1. courageous   2. abundant   3. fragile   4. ancient   5. observe',
    ],
  },
  {
    match: /speed,\s*velocity,\s*and\s*acceleration|v\s*=\s*d\/t/i,
    title: '4 Motion Practice Problems (v = d / t)',
    intro: 'Define the difference between speed (how fast) and velocity (speed + direction), then solve all 4 problems:',
    items: [
      '1. A cyclist rides 24 km north in 2 hours. What is the cyclist’s average velocity?',
      '2. A sprinter runs 100 meters in 10 seconds. Find the average speed in m/s.',
      '3. A train travels at 80 km/h for 3.5 hours. How far does it travel?',
      '4. A car accelerates from 0 m/s to 20 m/s in 4 seconds. What is its acceleration (change in speed ÷ time)?',
    ],
  },
  {
    match: /technical\s+analysis\s+chart\s+pattern/i,
    title: 'Chart Pattern Hunt Checklist',
    intro: 'Look up any stock/ETF chart (e.g., S&P 500 or AAPL) or sketch one from memory and identify 2–3 patterns below:',
    items: [
      'Support & Resistance: horizontal price floors (support) where buyers step in and ceilings (resistance) where rallies stall.',
      'Trendline (Uptrend / Downtrend): connecting rising higher lows (uptrend) or falling lower highs (downtrend).',
      'Reversal Shapes: look for a Double Top ("M" shape), Double Bottom ("W" shape), or Head & Shoulders.',
    ],
  },
  {
    match: /editing for capitalization\s*&\s*punctuation/i,
    title: 'Sample Sentences to Proofread',
    intro: 'Fix the capitalization and end punctuation in these 4 sentences:',
    items: [
      '1. last friday my cousin maya visited the museum of science in boston',
      '2. did you read the book charlotte’s web before thanksgiving break',
      '3. president abraham lincoln gave the gettysburg address in pennsylvania',
      '4. watch out for the icy sidewalk on elm street',
    ],
  },
  {
    match: /30-minute review|map\/source day/i,
    title: 'Structured Review Prompts',
    intro: 'Use these three prompts if you do not have a printed worksheet handy:',
    items: [
      '1. Key Idea: Summarize the single most important concept or turning point from this week in 2–3 sentences.',
      '2. Visual / Evidence: Sketch a quick labeled diagram, timeline, or map cue in the Scratchpad below (or describe it in words).',
      '3. Question Still Open: Write one "how" or "why" question you want to explore next.',
    ],
  },
];

// Match concrete learner-created artifacts, not topic words such as "map" or "lab".
const ARTIFACT_ACTION = /\b(?:draw|sketch|build|construct|code|create|design|make|paint|film)\b[^.!?\n]{0,70}\b(?:diagram|poster|model|bridge|tower|truss|game|app|website|video|photo(?:graph)?s?|drawing|sketch|illustration|comic|prototype|paper fan|food web|food chain|sprite|circuit|weather|scene|faces|triangle|card|molecules|organisms)\b/i;
const ARTIFACT_SUBMISSION = /\b(?:deliverables?|submit|upload|turn in)\s*:?\s*(?:an? |your |the )?(?:\w+[ -]){0,3}(?:photo(?:graph)?s?|sketch(?:es)?|drawing|diagram|model|prototype|video|\.sb3|code|lab report)\b/i;

/** Infer an optional catalog hint from actual learner instructions. */
export function inferArtifactHint(body) {
  // Ignore resource shelves, teacher directions and answer keys. This hint is
  // intentionally conservative: an ordinary written response is not an artifact.
  const learnerText = String(body || '').split(/^#{1,3}\s+(?:resources?|teacher|answer key|extension resources)\b/im)[0];
  return ARTIFACT_ACTION.test(learnerText) || ARTIFACT_SUBMISSION.test(learnerText);
}

/**
 * Determine interaction mode for an assignment card / runner.
 * @returns {{ mode: 'math-mc'|'quiz'|'acknowledge'|'activity', [key: string]: any }}
 */
export function classifyTaskInteraction(task, assignment = null, studentGrade = '') {
  const subject = String(task?.subject || '').trim();
  const subjectLower = subject.toLowerCase();
  const title = String(task?.title || '').trim();
  const instructions = String(task?.instructions || '').trim();
  const hasLinkedDoc = Boolean(assignment?.path || task?.assignmentId);
  // Catalog metadata is shared by the card and runner; do not classify from
  // the asynchronously loaded document or substitute a schedule's brief title.
  const catalogText = `${assignment?.title || ''} ${assignment?.summary || ''}`.trim();
  const combined = hasLinkedDoc && catalogText ? catalogText : `${title} ${instructions}`.trim();
  const path = String(assignment?.path || '').toLowerCase();
  const isAssessment = /(?:^|\/)quizzes?\/|(?:^|\/)assessments\//.test(path) ||
    /\b(?:quiz|assessment|test questions)\b/i.test(assignment?.title || title);
  // Specific catalog activities were checked against their deliverables. A
  // generic 'lab', 'project', or 'experiment' title is insufficient evidence.
  const knownArtifactPath = /\/(?:triangle-spotting-field-lab|probability-experiment-lab|simple-machines-lab|earth-spheres-investigation|scratch-game-challenge|python-oop-bank-simulation|web-calculator-interactive|newtons-laws-investigation|paper-bridge-engineering-lab|thermodynamics-cooling-lab)\.md$/.test(path) ||
    /\/unit-02-congruence-and-triangle-reasoning\/project\.md$/.test(path);
  const artifactAction = ARTIFACT_ACTION.test(combined) || /\b(?:draw|sketch)\b[^.!?\n]{0,50}\bmap\b/i.test(combined) || ARTIFACT_SUBMISSION.test(combined);
  const namedArtifactActivity = /\b(?:paper bridge engineering lab|triangle spotting field lab|probability experiment lab|thermodynamics cooling lab)\b/i.test(combined);
  const isArtifactActivity = !isAssessment && (assignment?.artifactActivity === true || knownArtifactPath || namedArtifactActivity || artifactAction);

  // 1. Math quizzes retain their existing multiple-choice flow.
  if (subjectLower === 'math' && !isArtifactActivity) {
    return {
      mode: 'math-mc',
      grade: studentGrade || '',
      hasLegacyFolderNote: LEGACY_PATH_REGEX.test(combined),
    };
  }

  // 2. Chess, Bible Study, YouTube, and non-upload oral/offline activities -> Click to Acknowledge
  if (subjectLower === 'chess' || /^chess:/i.test(title)) {
    return {
      mode: 'acknowledge',
      ackKind: 'chess',
      heading: 'Play & Review Your Chess Game',
      helperLine: 'There is nothing to upload for Chess — play your game, review a key move or mistake afterward, and click below when done.',
      notePlaceholder: 'Optional: jot down one opening, tactic, or tricky move you noticed…',
    };
  }

  if (subjectLower === 'bible' || /^bible:/i.test(title) || /this week'?s scripture/i.test(combined)) {
    return {
      mode: 'acknowledge',
      ackKind: 'bible',
      heading: 'Scripture Reading & Reflection',
      helperLine: 'Read this week’s passage together or quietly, reflect on what it means in daily life, and click below to acknowledge completion (no upload needed).',
      notePlaceholder: 'Optional: write one takeaway or prayer thought…',
      verseLinks: findBibleReferences(combined),
    };
  }

  if (subjectLower === 'youtube' || /^youtube:/i.test(title)) {
    return {
      mode: 'acknowledge',
      ackKind: 'youtube',
      heading: 'Film, Edit & Share Your Video',
      helperLine: 'Once your video session is finished offline, click below to mark this block complete (no file upload required in OpenTutor).',
      notePlaceholder: 'Optional: note the video topic or milestone you completed…',
    };
  }

  const pureActivityAck = !hasLinkedDoc && !isAssessment && !isArtifactActivity && (
    /\b(audiobook listening|kindness and turn-taking|independent reading\b(?!.*\b(?:summary|sentence|sentences|log|paragraph|write))|monthly\s+social\s+studies\s+celebration|accomplishments\s+celebration|outdoor\s+activity|walk\s+outside|walk\s+around\s+the\s+block|stretch|sing\b|clap\b|memory\s+game|pretend\s+(?:doctor|grocery)|(?:role[ -]play|mirror\s+play|shadow\s+time|park\s+play|sink\s+or\s+float\s+play\s+lab))\b/i.test(combined) ||
    (/\b(present and explain|oral summary|talk with|mom\/dad|parents)\b/i.test(combined) && !/\b(write|paragraph|sentences|essay|report|list\s+\d)\b/i.test(combined))
  );

  if (pureActivityAck) {
    return {
      mode: 'acknowledge',
      ackKind: 'activity',
      heading: 'Offline / Discussion Activity',
      helperLine: 'Nothing to upload for this activity — complete it with your parent or on your own, then click below to mark it finished.',
      notePlaceholder: 'Optional: share one thing you talked about or practiced…',
    };
  }

  // 3. Only concrete artifact-producing activities offer uploads; ordinary tasks use quizzes.
  const needsSketchPad = /\b(draw|sketch|diagram|map|color|comic|poster|flowchart)\b/i.test(combined);
  const isHandsOnOrOffline = needsSketchPad || /\b(build|experiment|test\s|drop\s|mix\s|gather|measure|scratch\.mit\.edu|out\s+loud|interview|present|retell|model|tower|bridge|magnet|sink\s+or\s+float|flashlight|pulse|coins|cooking|bake)\b/i.test(combined);
  const hasLegacyFolderNote = LEGACY_PATH_REGEX.test(combined);
  const starterPack = !hasLinkedDoc ? STARTER_PACKS.find(pack => pack.match.test(combined)) || null : null;

  return {
    mode: isArtifactActivity ? 'activity' : 'quiz',
    needsSketchPad,
    isHandsOnOrOffline,
    hasLegacyFolderNote,
    starterContent: starterPack,
  };
}
