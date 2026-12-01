/**
 * Detect scripture references (e.g., "Proverbs 3:5-6", "1 Corinthians 13:4-7")
 * and build reading links to bible.com (YouVersion). Default translation: NIV (id 111).
 */

const BOOKS = [
  ['Genesis', 'GEN'], ['Exodus', 'EXO'], ['Leviticus', 'LEV'], ['Numbers', 'NUM'], ['Deuteronomy', 'DEU'],
  ['Joshua', 'JOS'], ['Judges', 'JDG'], ['Ruth', 'RUT'], ['1 Samuel', '1SA'], ['2 Samuel', '2SA'],
  ['1 Kings', '1KI'], ['2 Kings', '2KI'], ['1 Chronicles', '1CH'], ['2 Chronicles', '2CH'], ['Ezra', 'EZR'],
  ['Nehemiah', 'NEH'], ['Esther', 'EST'], ['Job', 'JOB'], ['Psalms', 'PSA'], ['Psalm', 'PSA'], ['Proverbs', 'PRO'],
  ['Ecclesiastes', 'ECC'], ['Song of Solomon', 'SNG'], ['Song of Songs', 'SNG'], ['Isaiah', 'ISA'], ['Jeremiah', 'JER'],
  ['Lamentations', 'LAM'], ['Ezekiel', 'EZK'], ['Daniel', 'DAN'], ['Hosea', 'HOS'], ['Joel', 'JOL'], ['Amos', 'AMO'],
  ['Obadiah', 'OBA'], ['Jonah', 'JON'], ['Micah', 'MIC'], ['Nahum', 'NAM'], ['Habakkuk', 'HAB'], ['Zephaniah', 'ZEP'],
  ['Haggai', 'HAG'], ['Zechariah', 'ZEC'], ['Malachi', 'MAL'],
  ['Matthew', 'MAT'], ['Mark', 'MRK'], ['Luke', 'LUK'], ['John', 'JHN'], ['Acts', 'ACT'], ['Romans', 'ROM'],
  ['1 Corinthians', '1CO'], ['2 Corinthians', '2CO'], ['Galatians', 'GAL'], ['Ephesians', 'EPH'],
  ['Philippians', 'PHP'], ['Colossians', 'COL'], ['1 Thessalonians', '1TH'], ['2 Thessalonians', '2TH'],
  ['1 Timothy', '1TI'], ['2 Timothy', '2TI'], ['Titus', 'TIT'], ['Philemon', 'PHM'], ['Hebrews', 'HEB'],
  ['James', 'JAS'], ['1 Peter', '1PE'], ['2 Peter', '2PE'], ['1 John', '1JN'], ['2 John', '2JN'], ['3 John', '3JN'],
  ['Jude', 'JUD'], ['Revelation', 'REV'],
];

const DEFAULT_VERSION = { id: 111, abbr: 'NIV' };

// Longest names first so "1 John" wins over "John" and "Song of Songs" over shorter matches.
const SORTED = [...BOOKS].sort((a, b) => b[0].length - a[0].length);
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const REF_REGEX = new RegExp(
  `\\b(${SORTED.map(([name]) => escape(name)).join('|')})\\s+(\\d{1,3})(?::(\\d{1,3})(?:\\s*[-–]\\s*(\\d{1,3}))?)?`,
  'g'
);
const CODE_BY_NAME = new Map(BOOKS.map(([name, code]) => [name.toLowerCase(), code]));

/** Build a bible.com URL for a single reference. */
export function bibleComUrl(book, chapter, verseStart, verseEnd, version = DEFAULT_VERSION) {
  const code = CODE_BY_NAME.get(String(book).toLowerCase());
  if (!code || !chapter) return null;
  let passage = `${code}.${chapter}`;
  if (verseStart) passage += `.${verseStart}${verseEnd && verseEnd !== verseStart ? `-${verseEnd}` : ''}`;
  return `https://www.bible.com/bible/${version.id}/${passage}.${version.abbr}`;
}

/** Find all unique scripture references in free text and return { label, url } links. */
export function findBibleReferences(text, version = DEFAULT_VERSION) {
  if (typeof text !== 'string' || !text) return [];
  const results = [];
  const seen = new Set();
  for (const m of text.matchAll(REF_REGEX)) {
    const [, book, chapter, vStart, vEnd] = m;
    const url = bibleComUrl(book, chapter, vStart, vEnd, version);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    const label = `${book} ${chapter}${vStart ? `:${vStart}${vEnd ? `–${vEnd}` : ''}` : ''}`;
    results.push({ label, url });
  }
  return results;
}
