/**
 * Live Wikimedia open-library fetcher, text-to-Primer normalizer, local cache,
 * and level-calibrated daily picker for "The Primer".
 * Zero giant hardcoded corpora and zero API keys required (CORS `origin=*`).
 */

import { bandForLevel, roundLevel } from './primerEngine.js';

const CACHE_KEY = 'opentutor.primer.cache.v1';
const MAX_CACHE_ENTRIES = 30;

const ENDPOINTS = {
  simplewiki: 'https://simple.wikipedia.org/w/api.php',
  enwiki: 'https://en.wikipedia.org/w/api.php',
  wikijunior: 'https://en.wikibooks.org/w/api.php',
  wikisource: 'https://en.wikisource.org/w/api.php',
};

const SOURCE_META = {
  simplewiki: {
    name: 'Simple English Wikipedia',
    license: 'CC BY-SA 4.0',
    baseUrl: 'https://simple.wikipedia.org/wiki/',
  },
  enwiki: {
    name: 'English Wikipedia',
    license: 'CC BY-SA 4.0',
    baseUrl: 'https://en.wikipedia.org/wiki/',
  },
  wikijunior: {
    name: 'Wikijunior (Wikibooks)',
    license: 'CC BY-SA 4.0',
    baseUrl: 'https://en.wikibooks.org/wiki/',
  },
  wikisource: {
    name: 'Wikisource',
    license: 'Public Domain',
    baseUrl: 'https://en.wikisource.org/wiki/',
  },
  local: {
    name: 'OpenTutor Built-in Offline',
    license: 'OpenTutor Curriculum',
    baseUrl: null,
  },
};

const STOP_WORDS = new Set([
  'the', 'and', 'that', 'with', 'from', 'they', 'this', 'have', 'were', 'been',
  'their', 'there', 'which', 'when', 'where', 'what', 'while', 'about', 'after',
  'before', 'through', 'between', 'into', 'over', 'under', 'also', 'many', 'most',
  'some', 'such', 'other', 'each', 'more', 'than', 'very', 'only', 'because',
  'called', 'usually', 'often', 'could', 'would', 'should', 'around', 'using',
]);

const ENTITY_MAP = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&lt;': '<',
  '&gt;': '>',
  '&mdash;': '—',
  '&ndash;': '–',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&lsquo;': '‘',
  '&rsquo;': '’',
};

function hashSeed(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      if (code === 8203 || code === 173) return '';
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/&(?:nbsp|amp|quot|apos|lt|gt|mdash|ndash|ldquo|rdquo|lsquo|rsquo);/gi, m => ENTITY_MAP[m.toLowerCase()] ?? m);
}

/** Extract clean paragraph prose from a Wikisource `action=parse` HTML snippet. */
export function extractWikisourceProse(html) {
  if (typeof html !== 'string' || !html) return '';
  let cleaned = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<table[\s\S]*?<\/table>/gi, ' ')
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<div[^>]*class="[^"]*(?:wst-header|ws-noexport|noprint|mw-editsection)[^"]*"[^>]*>[\s\S]*?<\/div>/gi, ' ');

  const paragraphs = [];
  for (const match of cleaned.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)) {
    const plain = decodeHtmlEntities(match[1].replace(/<[^>]+>/g, ''))
      .replace(/\s+/g, ' ')
      .trim();
    if (!plain) continue;
    // Skip uppercase Wikisource title banner lines
    if (plain === plain.toUpperCase() && plain.length < 70 && !/[.!?]$/.test(plain)) continue;
    paragraphs.push(plain);
  }
  return paragraphs.join(' ').trim();
}

/** Clean MediaWiki extract plain text before sentence splitting. */
export function cleanExtractText(rawText) {
  return decodeHtmlEntities(String(rawText || ''))
    .replace(/==+[^=\n]+==+/g, ' ')
    .replace(/\[\d+\]/g, '')
    .replace(/\([^()]*\/[^()]*\/[^()]*\)/g, '') // strip IPA pronunciations
    .replace(/\s+/g, ' ')
    .trim();
}

/** Split prose cleanly into standalone sentences, guarding abbreviations. */
export function splitIntoSentences(text) {
  const normalized = cleanExtractText(text)
    .replace(/\b(Mr|Mrs|Ms|Dr|St|Mt|vs|etc|U\.S|e\.g|i\.e)\./gi, '$1<DOT>')
    .replace(/\b([A-Z])\./g, '$1<DOT>');

  return normalized
    .split(/(?<=[.!?]["”’)]?)\s+/)
    .map(s => s.replace(/<DOT>/g, '.').trim())
    .filter(s => s.length >= 16 && /[a-zA-Z]/.test(s) && !/^(See also|References|Notes|External links)/i.test(s));
}

function countSyllables(word) {
  const w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (w.length <= 3) return Math.max(1, w.length ? 1 : 0);
  const stripped = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = stripped.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

/** Simple dotted syllable breakdown for spotlight phonics cards. */
export function syllabifyWord(word) {
  const clean = String(word || '').trim();
  if (clean.length <= 4) return clean;
  const parts = clean.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy](?=[^aeiouy])|)/gi);
  if (!parts || parts.length <= 1) return clean;
  const joined = parts.join('·');
  return joined.replace(/[^a-zA-Z·]/g, '').length === clean.replace(/[^a-zA-Z]/g, '').length ? joined : clean;
}

/** Approximate Flesch-Kincaid Grade Level for the passage preview. */
export function estimateFleschKincaid(sentences) {
  if (!sentences?.length) return 1.0;
  const words = sentences.join(' ').match(/[A-Za-z0-9'’-]+/g) || [];
  if (!words.length) return 1.0;
  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const fk = 0.39 * (words.length / sentences.length) + 11.8 * (syllables / words.length) - 15.59;
  return Math.round(Math.max(0.5, Math.min(13.5, fk)) * 10) / 10;
}

function chooseSentenceSlice(sentences, level) {
  const lv = Number(level) || 4;
  const maxSent = lv < 2 ? 4 : lv < 5 ? 5 : lv < 8 ? 6 : 8;
  const maxWords = lv < 2 ? 85 : lv < 5 ? 135 : lv < 8 ? 185 : 230;
  const chosen = [];
  let words = 0;
  for (const s of sentences) {
    const wc = s.split(/\s+/).length;
    if (chosen.length >= maxSent || (chosen.length >= 3 && words + wc > maxWords)) break;
    chosen.push(s);
    words += wc;
  }
  return chosen.length ? chosen : sentences.slice(0, 3);
}

function extractCandidateWords(sentences, count = 8) {
  const seen = new Set();
  const candidates = [];
  for (const s of sentences) {
    const words = s.match(/\b[A-Za-z]{4,}\b/g) || [];
    for (const raw of words) {
      const lower = raw.toLowerCase();
      if (STOP_WORDS.has(lower) || seen.has(lower)) continue;
      seen.add(lower);
      candidates.push({ word: raw, lower, sentence: s });
    }
  }
  candidates.sort((a, b) => b.word.length - a.word.length);
  return candidates.slice(0, count);
}

/** Build deterministic, text-grounded Primer passage object from open raw text. */
export function normalizeTextToPrimerPassage(rawText, entry) {
  const level = roundLevel(entry?.level ?? 5.0);
  const band = bandForLevel(level);
  const allSentences = splitIntoSentences(rawText);
  const sentences = chooseSentenceSlice(allSentences, level);
  const estimatedGrade = estimateFleschKincaid(sentences);
  const richWords = extractCandidateWords(sentences, 12);

  const targetWords = richWords.slice(0, 4).map(item => ({
    word: item.word,
    syllables: syllabifyWord(item.word),
    tip: `${syllabifyWord(item.word)} (${countSyllables(item.word)} syllable${countSyllables(item.word) === 1 ? '' : 's'})`,
    meaning: `Used in context: "${item.sentence}"`,
  }));

  // Question 1: cloze / vocabulary-in-context directly grounded in a sentence from the passage
  const clozeCandidate = richWords.find(w => w.word.length >= 5) || richWords[0];
  const comprehensionChecks = [];
  if (clozeCandidate) {
    const blanked = clozeCandidate.sentence.replace(new RegExp(`\\b${clozeCandidate.word}\\b`), '_____');
    const distractors = richWords
      .filter(w => w.lower !== clozeCandidate.lower)
      .slice(0, 2)
      .map(w => w.word);
    while (distractors.length < 2) {
      const backup = distractors.length === 0 ? 'shadow' : 'mountain';
      if (!distractors.includes(backup) && backup !== clozeCandidate.lower) distractors.push(backup);
      else distractors.push(`detail-${distractors.length + 1}`);
    }
    const rawOpts = [clozeCandidate.word, ...distractors];
    const rot = hashSeed(`${entry?.id || 'p'}-q1`) % 3;
    const options = [rawOpts[rot], rawOpts[(rot + 1) % 3], rawOpts[(rot + 2) % 3]];
    comprehensionChecks.push({
      id: 'q1',
      prompt: `Which word best completes this sentence from the reading? "${blanked}"`,
      options,
      answerIndex: options.indexOf(clozeCandidate.word),
      explanation: `In the reading, the complete sentence is: "${clozeCandidate.sentence}"`,
    });
  }

  // Question 2: identify the genuine topic / key statement from the passage
  const leadSentence = sentences[0] || entry?.title || 'This topic explains key facts.';
  const wrongA = 'How medieval bakers mixed sourdough starter in stone ovens';
  const wrongB = 'Rules for scoring an indoor ice hockey tournament';
  const rawQ2 = [leadSentence, wrongA, wrongB];
  const rot2 = hashSeed(`${entry?.id || 'p'}-q2`) % 3;
  const opts2 = [rawQ2[rot2], rawQ2[(rot2 + 1) % 3], rawQ2[(rot2 + 2) % 3]];
  comprehensionChecks.push({
    id: 'q2',
    prompt: 'Which statement comes directly from this reading?',
    options: opts2,
    answerIndex: opts2.indexOf(leadSentence),
    explanation: `The passage opens with: "${leadSentence}"`,
  });

  const keywords = richWords.slice(0, 6).map(w => w.lower);
  const srcMeta = SOURCE_META[entry?.source] || SOURCE_META.simplewiki;
  const pageSlug = entry?.pageTitle ? encodeURIComponent(entry.pageTitle.replace(/ /g, '_')) : '';

  return {
    id: entry?.id || `open-${hashSeed(entry?.title || rawText.slice(0, 40))}`,
    level,
    gradeLabel: entry?.gradeLabel || band.gradeLabel,
    bandLabel: entry?.bandLabel || band.bandLabel,
    lexileBand: entry?.lexileBand || band.lexileBand,
    estimatedGrade,
    title: entry?.title || entry?.pageTitle || 'Daily Open Reading',
    category: entry?.category || 'Open Reading',
    phonicsSkill: entry?.source || 'open-reading',
    phonicsLabel: entry?.phonicsLabel || 'Fluency & Vocabulary in Context',
    source: entry?.source || 'simplewiki',
    sourceAttribution: {
      name: srcMeta.name,
      license: srcMeta.license,
      url: srcMeta.baseUrl && pageSlug ? `${srcMeta.baseUrl}${pageSlug}` : null,
    },
    targetWords,
    sentences,
    comprehensionChecks,
    retellPrompt: {
      id: 'retell',
      prompt: 'Summarize two key ideas from what you just read in your own words.',
      keywords: keywords.length ? keywords : ['read', 'detail', 'main'],
      hint: keywords.length ? `Try weaving in words like: ${keywords.slice(0, 4).join(', ')}.` : 'Mention two specific facts from the text.',
    },
  };
}

function readCache() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeCache(cache) {
  try {
    if (typeof localStorage === 'undefined') return;
    const keys = Object.keys(cache);
    if (keys.length > MAX_CACHE_ENTRIES) {
      keys
        .sort((a, b) => (cache[a]?.cachedAt || 0) - (cache[b]?.cachedAt || 0))
        .slice(0, keys.length - MAX_CACHE_ENTRIES)
        .forEach(k => delete cache[k]);
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage quota errors
  }
}

/** Fetch and normalize a catalog entry from Wikimedia (with localStorage cache). */
export async function fetchOpenPassage(entry, { fetchImpl = globalThis.fetch, useCache = true } = {}) {
  if (!entry) throw new Error('Missing catalog entry.');
  if (entry.source === 'local') return entry;

  if (useCache) {
    const cached = readCache()[entry.id];
    if (cached?.passage?.sentences?.length) {
      return cached.passage;
    }
  }

  const endpoint = ENDPOINTS[entry.source] || ENDPOINTS.simplewiki;
  const pageTitle = entry.pageTitle || entry.title;
  let url;
  if (entry.source === 'wikisource') {
    url = `${endpoint}?action=parse&prop=text&redirects=1&format=json&origin=*&page=${encodeURIComponent(pageTitle)}`;
  } else {
    const chars = entry.source === 'enwiki' ? 2200 : 1600;
    url = `${endpoint}?action=query&prop=extracts&exchars=${chars}&explaintext=1&redirects=1&format=json&origin=*&titles=${encodeURIComponent(pageTitle)}`;
  }

  const res = await fetchImpl(url);
  if (!res?.ok) throw new Error(`Unable to fetch passage (${res?.status || 'network error'}).`);
  const data = await res.json();

  let rawText = '';
  if (entry.source === 'wikisource') {
    const html = data?.parse?.text?.['*'] || '';
    rawText = extractWikisourceProse(html);
  } else {
    const pages = Object.values(data?.query?.pages || {});
    rawText = pages[0]?.extract || '';
  }

  const passage = normalizeTextToPrimerPassage(rawText, entry);
  if (!passage.sentences.length) {
    throw new Error(`No readable prose returned for "${pageTitle}".`);
  }

  if (useCache) {
    const cache = readCache();
    cache[entry.id] = { cachedAt: Date.now(), passage };
    writeCache(cache);
  }

  return passage;
}

/** Search Simple Wikipedia (< 6.0) or English Wikipedia (>= 6.0) live for any topic. */
export async function searchOpenPassages(query, targetLevel = 5.0, fetchImpl = globalThis.fetch) {
  const clean = String(query || '').trim();
  if (!clean) return [];
  const source = Number(targetLevel) < 6.0 ? 'simplewiki' : 'enwiki';
  const endpoint = ENDPOINTS[source];
  const url = `${endpoint}?action=query&list=search&srlimit=8&utf8=1&format=json&origin=*&srsearch=${encodeURIComponent(clean)}`;

  const res = await fetchImpl(url);
  if (!res?.ok) throw new Error('Search request failed.');
  const data = await res.json();
  const hits = data?.query?.search || [];
  const band = bandForLevel(targetLevel);

  return hits.map(hit => ({
    id: `${source}-search-${hit.pageid}`,
    level: roundLevel(targetLevel),
    gradeLabel: band.gradeLabel,
    bandLabel: band.bandLabel,
    lexileBand: band.lexileBand,
    title: hit.title,
    pageTitle: hit.title,
    source,
    category: 'Live Topic Search',
    phonicsLabel: `${source === 'simplewiki' ? 'Simple Wikipedia' : 'Wikipedia'} · Context Fluency`,
    snippet: decodeHtmlEntities(String(hit.snippet || '').replace(/<[^>]+>/g, '')).trim(),
  }));
}

/** Deterministically select today's unread, level-matched passage from the full catalog. */
export function selectDailyCatalogEntry(profile, catalog = [], dateStr = new Date().toISOString().slice(0, 10), offset = 0) {
  if (!catalog.length) return null;
  const targetLevel = roundLevel(profile?.level ?? 1.0);
  const completedIds = new Set((profile?.sessions || []).map(s => s.passageId));
  const unread = catalog.filter(entry => !completedIds.has(entry.id));
  const poolBase = unread.length ? unread : catalog;

  // Prefer entries within ±1.2 grade levels of the learner; widen only if needed.
  let near = poolBase.filter(entry => Math.abs(entry.level - targetLevel) <= 1.2);
  if (!near.length) near = poolBase.filter(entry => Math.abs(entry.level - targetLevel) <= 2.5);
  if (!near.length) near = [...poolBase];

  // Put open-source readings first once learner moves past early K-1 phonics if multiple options exist,
  // while keeping local passages evenly rotating at all early levels.
  near.sort((a, b) => {
    const diff = Math.abs(a.level - targetLevel) - Math.abs(b.level - targetLevel);
    if (Math.abs(diff) > 0.4) return diff;
    return a.id.localeCompare(b.id);
  });

  const daySeed = hashSeed(`${dateStr}|lv${targetLevel}|${near.length}`);
  const idx = (daySeed + Math.max(0, Number(offset) || 0)) % near.length;
  return near[idx];
}
