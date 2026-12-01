import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_READER_SPEED,
  DEFAULT_VOICE_ID,
  GEMINI_VOICES,
  READER_SPEEDS,
  getSavedReaderSpeed,
  getVoiceSampleUrl,
  normalizeReaderSpeed,
  normalizeVoiceId,
  pcm16ToWavBlob,
  pickBestBrowserVoice,
  setSavedReaderSpeed,
  stripMarkdownForSpeech,
} from '../src/lib/naturalTts.js';

test('normalizeVoiceId maps curated Gemini voices and falls back to Charon', () => {
  assert.equal(DEFAULT_VOICE_ID, 'Charon');
  assert.ok(GEMINI_VOICES.some(v => v.id === 'Charon' && v.bundled));
  assert.ok(GEMINI_VOICES.some(v => v.id === 'Kore' && v.bundled));
  assert.equal(normalizeVoiceId('kore'), 'Kore');
  assert.equal(normalizeVoiceId('Aoede'), 'Aoede');
  assert.equal(normalizeVoiceId('unknown-robot'), 'Charon');
  assert.equal(normalizeVoiceId(null), 'Charon');
});

test('pcm16ToWavBlob writes valid 44-byte RIFF/WAVE header around PCM16LE samples', async () => {
  const pcm = new Uint8Array([0x00, 0x01, 0xff, 0x7f, 0x10, 0x00]);
  const blob = pcm16ToWavBlob(pcm, 24000);
  assert.equal(blob.type, 'audio/wav');
  assert.equal(blob.size, 44 + pcm.byteLength);

  const buf = new Uint8Array(await blob.arrayBuffer());
  const view = new DataView(buf.buffer);
  assert.equal(String.fromCharCode(...buf.slice(0, 4)), 'RIFF');
  assert.equal(view.getUint32(4, true), 36 + pcm.byteLength);
  assert.equal(String.fromCharCode(...buf.slice(8, 12)), 'WAVE');
  assert.equal(view.getUint16(22, true), 1);
  assert.equal(view.getUint32(24, true), 24000);
  assert.equal(view.getUint16(34, true), 16);
  assert.equal(view.getUint32(40, true), pcm.byteLength);
});

test('pickBestBrowserVoice prefers natural English voices over robotic novelty ones', () => {
  const voices = [
    { name: 'Zarvox', lang: 'en-US', voiceURI: 'Zarvox' },
    { name: 'Fred', lang: 'en-US', voiceURI: 'Fred' },
    { name: 'Google UK English Female', lang: 'en-GB', voiceURI: 'Google UK English Female' },
    { name: 'Ava (Natural)', lang: 'en-US', voiceURI: 'Ava (Natural)' },
  ];
  assert.equal(pickBestBrowserVoice(voices).name, 'Ava (Natural)');
  assert.equal(pickBestBrowserVoice([]), null);
});

test('stripMarkdownForSpeech cleans markdown syntax and truncates at sentence boundaries', () => {
  const md = [
    '# Solar Energy',
    'Read [this guide](https://example.com/guide) and inspect `code()`.',
    '- First **key** point. Second point here!',
    '```js\nconsole.log("ignore");\n```',
  ].join('\n\n');

  const cleaned = stripMarkdownForSpeech(md);
  assert.ok(!cleaned.includes('https://'));
  assert.ok(!cleaned.includes('console.log'));
  assert.ok(cleaned.includes('Solar Energy'));
  assert.ok(cleaned.includes('First key point.'));

  const longText = 'Sentence one is clear. Sentence two is clear. Sentence three is quite long and trails past the cap.';
  const truncated = stripMarkdownForSpeech(longText, 50);
  assert.equal(truncated, 'Sentence one is clear. Sentence two is clear.');
});

test('normalizeReaderSpeed, localStorage persistence, and bundled voice sample URLs', () => {
  assert.equal(DEFAULT_READER_SPEED, 0.95);
  assert.ok(READER_SPEEDS.some(r => r.value === 1.15));
  assert.equal(normalizeReaderSpeed('1.15'), 1.15);
  assert.equal(normalizeReaderSpeed(0.76), 0.75);
  assert.equal(normalizeReaderSpeed('invalid'), 0.95);

  const store = new Map();
  globalThis.window = {
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
  };
  try {
    assert.equal(getSavedReaderSpeed(), 0.95);
    assert.equal(setSavedReaderSpeed(1.15), 1.15);
    assert.equal(getSavedReaderSpeed(), 1.15);
  } finally {
    delete globalThis.window;
  }

  assert.equal(getVoiceSampleUrl('Charon', '/site/'), '/site/audio/primer/charon/p1-garden-seed.mp3');
  assert.equal(getVoiceSampleUrl('kore', '/'), '/audio/primer/kore/p1-garden-seed.mp3');
  assert.equal(getVoiceSampleUrl('Aoede', '/site/'), null);
});
