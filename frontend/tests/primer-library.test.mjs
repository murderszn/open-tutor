import test from 'node:test';
import assert from 'node:assert/strict';
import { PRIMER_OPEN_CATALOG } from '../src/data/primerOpenCatalog.js';
import { bandForLevel, defaultLevelForGrade } from '../src/lib/primerEngine.js';
import {
  estimateFleschKincaid,
  extractWikisourceProse,
  fetchOpenPassage,
  normalizeTextToPrimerPassage,
  searchOpenPassages,
  selectDailyCatalogEntry,
  splitIntoSentences,
  syllabifyWord,
} from '../src/lib/primerLibrary.js';

test('primer bands cover all grades K through 12 cleanly', () => {
  assert.equal(bandForLevel(defaultLevelForGrade('K')).gradeLabel, 'Kindergarten');
  assert.equal(bandForLevel(5.5).gradeLabel, 'Grade 5');
  assert.equal(bandForLevel(6.4).gradeLabel, 'Grade 6');
  assert.equal(bandForLevel(8.2).gradeLabel, 'Grade 8');
  assert.equal(bandForLevel(10.0).gradeLabel, 'Grades 9–10');
  assert.equal(bandForLevel(12.2).gradeLabel, 'Grades 11–12');
});

test('PRIMER_OPEN_CATALOG provides unique, multi-source entries across K–12 levels', () => {
  assert.ok(PRIMER_OPEN_CATALOG.length >= 100);
  const ids = new Set(PRIMER_OPEN_CATALOG.map(e => e.id));
  assert.equal(ids.size, PRIMER_OPEN_CATALOG.length, 'catalog IDs must be unique');

  const sources = new Set(PRIMER_OPEN_CATALOG.map(e => e.source));
  for (const s of ['simplewiki', 'enwiki', 'wikijunior', 'wikisource']) {
    assert.ok(sources.has(s), `expected source ${s} in catalog`);
  }

  assert.ok(PRIMER_OPEN_CATALOG.some(e => e.level < 1.5), 'needs Grade K–1 coverage');
  assert.ok(PRIMER_OPEN_CATALOG.some(e => e.level >= 5 && e.level < 6), 'needs Grade 5 coverage');
  assert.ok(PRIMER_OPEN_CATALOG.some(e => e.level >= 8 && e.level < 9), 'needs Grade 8 coverage');
  assert.ok(PRIMER_OPEN_CATALOG.some(e => e.level >= 11), 'needs Grade 11–12 coverage');
});

test('normalizeTextToPrimerPassage produces grounded checks, spotlight words, and attribution', () => {
  const sample =
    'Mars is the fourth planet from the Sun in our Solar System. People often call Mars the Red Planet because iron oxide on its surface gives it a reddish appearance. Mars has two small moons named Phobos and Deimos that orbit close to its dusty plains. Scientists send robotic rovers to study ancient riverbeds and rocks on Mars.';
  const entry = {
    id: 'sw-mars-test',
    level: 4.5,
    title: 'Exploring Mars',
    source: 'simplewiki',
    pageTitle: 'Mars',
    category: 'Science & Space',
    phonicsLabel: 'Science Domain Words',
  };

  const passage = normalizeTextToPrimerPassage(sample, entry);
  assert.equal(passage.id, 'sw-mars-test');
  assert.equal(passage.sentences.length, 4);
  assert.equal(passage.targetWords.length, 4);
  assert.equal(passage.comprehensionChecks.length, 2);
  assert.ok(passage.comprehensionChecks.every(q => q.options.length === 3 && q.answerIndex >= 0 && q.answerIndex < 3));
  assert.ok(passage.retellPrompt.keywords.length >= 2);
  assert.equal(passage.sourceAttribution.name, 'Simple English Wikipedia');
  assert.equal(passage.sourceAttribution.url, 'https://simple.wikipedia.org/wiki/Mars');
  assert.ok(estimateFleschKincaid(passage.sentences) >= 1);
  assert.ok(syllabifyWord('appearance').includes('·') || syllabifyWord('appearance') === 'appearance');
});

test('extractWikisourceProse and splitIntoSentences strip HTML markup cleanly', () => {
  const html = '<div class="wst-header">THE HARE</div><p>A Hare was making fun of a Tortoise one day for being so slow. "I have never yet been beaten," said he.</p><p>The Tortoise smiled quietly and accepted the race across the sunny meadow.</p>';
  const prose = extractWikisourceProse(html);
  const sentences = splitIntoSentences(prose);
  assert.equal(sentences.length, 3);
  assert.match(sentences[0], /Hare/);
  assert.match(sentences[2], /Tortoise/);
});

test('fetchOpenPassage and searchOpenPassages handle mocked Wikimedia responses cleanly', async () => {
  const mockFetch = async url => {
    if (url.includes('list=search')) {
      return {
        ok: true,
        json: async () => ({
          query: { search: [{ pageid: 42, title: 'Volcano', snippet: 'A <span>volcano</span> is an opening.' }] },
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        query: {
          pages: {
            42: {
              title: 'Volcano',
              extract: 'A volcano is an opening in Earth crust where hot melted rock escapes. Magma beneath the surface rises through vents and flows out as lava during an eruption. Many active volcanoes sit along the Pacific Ring of Fire.',
            },
          },
        },
      }),
    };
  };

  const hits = await searchOpenPassages('volcano', 4.5, mockFetch);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].source, 'simplewiki');
  assert.equal(hits[0].pageTitle, 'Volcano');

  const passage = await fetchOpenPassage(hits[0], { fetchImpl: mockFetch, useCache: false });
  assert.equal(passage.sentences.length, 3);
  assert.equal(passage.comprehensionChecks.length, 2);
});

test('selectDailyCatalogEntry rotates unread level-matched texts without repeating completed ones', () => {
  const recDay1 = selectDailyCatalogEntry({ level: 5.5, sessions: [] }, PRIMER_OPEN_CATALOG, '2026-12-01', 0);
  const recDay2 = selectDailyCatalogEntry({ level: 5.5, sessions: [] }, PRIMER_OPEN_CATALOG, '2026-12-02', 0);
  const afterDone = selectDailyCatalogEntry(
    { level: 5.5, sessions: [{ passageId: recDay1.id }] },
    PRIMER_OPEN_CATALOG,
    '2026-12-01',
    0
  );
  assert.ok(recDay1 && recDay2);
  assert.ok(Math.abs(recDay1.level - 5.5) <= 1.2);
  assert.notEqual(afterDone.id, recDay1.id, 'should advance to an unread level-matched text once completed');
});
