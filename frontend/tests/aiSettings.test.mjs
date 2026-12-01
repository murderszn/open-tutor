import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AI_TUTOR_MODES,
  DEFAULT_AI_MODE,
  createEmptyThread,
  deriveThreadTitle,
  getDefaultAiMode,
  getLocalGeminiKey,
  getSharePageContext,
  loadAiThreads,
  normalizeAiMode,
  saveAiThreads,
  setDefaultAiMode,
  setLocalGeminiKey,
  setSharePageContext,
} from '../src/lib/aiSettings.js';

function withMockStorage(fn) {
  const store = new Map();
  const prevWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: k => store.delete(k),
    },
  };
  try {
    return fn(store);
  } finally {
    if (prevWindow === undefined) delete globalThis.window;
    else globalThis.window = prevWindow;
  }
}

test('AI tutor modes normalize cleanly and persist default mode and context sharing', () => {
  assert.equal(DEFAULT_AI_MODE, 'teachers-aide');
  assert.equal(AI_TUTOR_MODES.length, 3);
  assert.equal(normalizeAiMode('subject-tutor'), 'subject-tutor');
  assert.equal(normalizeAiMode('unknown-mode'), 'teachers-aide');

  withMockStorage(() => {
    assert.equal(getDefaultAiMode(), 'teachers-aide');
    assert.equal(setDefaultAiMode('primer-coach'), 'primer-coach');
    assert.equal(getDefaultAiMode(), 'primer-coach');

    assert.equal(getSharePageContext(), true);
    assert.equal(setSharePageContext(false), false);
    assert.equal(getSharePageContext(), false);

    assert.equal(getLocalGeminiKey(), '');
    assert.equal(setLocalGeminiKey('  AIzaTest123  '), 'AIzaTest123');
    assert.equal(getLocalGeminiKey(), 'AIzaTest123');
    assert.equal(setLocalGeminiKey(''), '');
    assert.equal(getLocalGeminiKey(), '');
  });
});

test('AI threads auto-title, isolate by learner key, and cap history at 12 threads', () => {
  withMockStorage(() => {
    assert.equal(deriveThreadTitle([]), 'New chat');
    const title = deriveThreadTitle([
      { role: 'user', text: '   Help me understand how fractions work on a number line please   ' },
    ]);
    assert.ok(title.startsWith('Help me understand how fractions work'));
    assert.ok(title.length <= 42);

    const many = Array.from({ length: 15 }, (_, idx) => ({
      ...createEmptyThread('teachers-aide'),
      id: `t-${idx}`,
      updatedAt: 1000 + idx,
      messages: [{ id: `m-${idx}`, role: 'user', text: `Question number ${idx}`, timestamp: 1000 + idx }],
    }));

    saveAiThreads('student-1', many);
    const loaded = loadAiThreads('student-1');
    assert.equal(loaded.length, 12);
    assert.equal(loaded[0].id, 't-14');
    assert.equal(loaded[0].title, 'Question number 14');
    assert.deepEqual(loadAiThreads('student-2'), []);
  });
});
