import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createHeadingSlugger,
  documentRouteTarget,
  fragmentMatchesHeading,
  headingSlug,
  headingText,
  isTeacherOnlyDocument,
  normalizeContentPath,
  resolveDocumentReference,
} from '../src/lib/documentNavigation.js';

const lesson = 'curriculum/grade-k/math/units/unit-01/lessons/lesson-01.md';

test('creates GitHub-style heading slugs with Unicode, punctuation removal, and unique duplicate suffixes', () => {
  const slug = createHeadingSlugger();
  assert.equal(headingSlug('Crème Brûlée 東京'), 'crème-brûlée-東京');
  assert.equal(slug('Crème Brûlée 東京'), 'crème-brûlée-東京');
  assert.equal(slug('Crème Brûlée 東京'), 'crème-brûlée-東京-1');
  assert.equal(slug('Crème Brûlée 東京'), 'crème-brûlée-東京-2');
  assert.equal(slug('What’s up?'), 'whats-up');
  assert.equal(slug('Crème Brûlée 東京'), 'crème-brûlée-東京-3');
});

test('extracts visible heading text from Markdown inline AST nodes', () => {
  assert.equal(headingText({ type: 'heading', children: [
    { type: 'text', value: 'Count ' },
    { type: 'emphasis', children: [{ type: 'text', value: 'objects' }] },
    { type: 'inlineCode', value: ' 1–5 ' },
    { type: 'image', alt: 'with counters' },
  ] }), 'Count objects 1–5 with counters');
});

test('resolves same-document, cross-document, directory, image, and data references within public roots', () => {
  assert.deepEqual(resolveDocumentReference('#Counting%20Objects', lesson), {
    kind: 'document', path: lesson, section: 'Counting Objects',
  });
  assert.deepEqual(resolveDocumentReference('../README.md#Unit%20Overview', lesson), {
    kind: 'document', path: 'curriculum/grade-k/math/units/unit-01/README.md', section: 'Unit Overview', search: '',
  });
  assert.deepEqual(resolveDocumentReference('../', lesson), {
    kind: 'document', path: 'curriculum/grade-k/math/units/unit-01/README.md', section: '', search: '',
  });
  assert.deepEqual(resolveDocumentReference('../assets/counting.png', lesson), {
    kind: 'asset', path: 'curriculum/grade-k/math/units/unit-01/assets/counting.png', section: '', search: '',
  });
  assert.deepEqual(resolveDocumentReference('../../../../../../resources/countries.csv', lesson), {
    kind: 'asset', path: 'resources/countries.csv', section: '', search: '',
  });
});

test('allows safe external links and rejects unsafe protocols, malformed encodings, and traversal outside content roots', () => {
  assert.deepEqual(resolveDocumentReference('https://example.org/lesson', lesson), {
    kind: 'external', href: 'https://example.org/lesson', protocol: 'https:',
  });
  assert.equal(resolveDocumentReference('mailto:teacher@example.org', lesson).protocol, 'mailto:');
  assert.equal(resolveDocumentReference('//example.org/lesson', lesson).protocol, 'https:');
  for (const reference of [
    'javascript:alert(1)', 'data:text/html,unsafe', 'ftp://example.org/file',
    '../../../../../../../private/key.md', '%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/%2e%2e/private.md',
    '/outside/secret.md', 'bad%2', '../..\\secret.md',
  ]) {
    assert.equal(resolveDocumentReference(reference, lesson), null, reference);
  }
  assert.equal(normalizeContentPath('resources/../private.md'), null);
  assert.equal(normalizeContentPath('resources/%2e%2e/private.md'), null);
  assert.equal(normalizeContentPath('resources/guides/lesson.md'), 'resources/guides/lesson.md');
});

test('same-document fragments preserve the current route and cross-document fragments use the reader route', () => {
  const currentPath = '/student/assignments/task-123';
  const currentParams = new URLSearchParams();
  assert.deepEqual(documentRouteTarget({ kind: 'document', path: lesson, section: 'second-step' }, { pathname: currentPath }, currentParams, lesson), {
    pathname: currentPath, search: '?section=second-step',
  });
  assert.deepEqual(documentRouteTarget({ kind: 'document', path: 'resources/guide.md', section: 'sources' }, { pathname: currentPath }, currentParams, lesson), {
    pathname: '/document', search: '?path=resources%2Fguide.md&section=sources',
  });
  const readerParams = new URLSearchParams('path=resources%2Fguide.md');
  assert.deepEqual(documentRouteTarget({ kind: 'document', path: 'resources/guide.md', section: 'sources' }, { pathname: '/document' }, readerParams, 'resources/guide.md'), {
    pathname: '/document', search: '?path=resources%2Fguide.md&section=sources',
  });
});

test('identifies teacher-only docs for link filtering, direct rendering, and download filtering', () => {
  for (const path of [
    'curriculum/grade-k/math/units/unit-01/answer-key.md',
    'curriculum/grade-k/math/units/unit-01/teacher-guide.md',
    'curriculum/grade-k/math/units/unit-01/resource-pack.md',
    'curriculum/grade-5/math/rubric.md',
  ]) assert.equal(isTeacherOnlyDocument(path), true, path);
  assert.equal(isTeacherOnlyDocument('curriculum/grade-k/math/units/unit-01/lessons/lesson-01.md'), false);
});

test('the Kindergarten practice pacing link resolves against its real Unicode punctuation heading', async () => {
  const unit = '../../curriculum/grade-k/math/units/unit-01-counting-and-classifying-objects/';
  const [practice, overview] = await Promise.all([
    readFile(new URL(`${unit}practice.md`, import.meta.url), 'utf8'),
    readFile(new URL(`${unit}README.md`, import.meta.url), 'utf8'),
  ]);
  const fragment = practice.match(/\]\(README\.md#([^)]*)\)/)?.[1];
  const heading = overview.match(/^## (16-session pacing.+)$/m)?.[1];
  assert.ok(fragment);
  assert.ok(heading);
  const actualId = headingSlug(heading);
  assert.equal(actualId, '16-session-pacing-4-weeks--4-sessions-1520-minutes-each');
  assert.notEqual(fragment, actualId, 'the authored fixture captures the documented punctuation mismatch');
  assert.equal(fragmentMatchesHeading(fragment, actualId, heading), true);
});
