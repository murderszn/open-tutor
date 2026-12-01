import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCsvObjects, parseJsonRecords, toNum } from '../src/lib/datasetParser.js';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

test('parseCsvObjects handles UTF-8 BOM, CRLF, quoted commas, and escaped quotes cleanly', () => {
  const raw = '\uFEFFname,fact,count\r\n"Earth, Home","Has ""liquid"" water",1\r\nMars,"Red planet",2\r\n';
  const { headers, rows } = parseCsvObjects(raw);
  assert.deepEqual(headers, ['name', 'fact', 'count']);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].name, 'Earth, Home');
  assert.equal(rows[0].fact, 'Has "liquid" water');
  assert.equal(rows[1].count, '2');
});

test('parseJsonRecords handles arrays, wrapper objects, and bad JSON safely', () => {
  const { headers, rows } = parseJsonRecords('[{"name":"A","pop":10},{"name":"B","area":20}]');
  assert.deepEqual(headers, ['name', 'pop', 'area']);
  assert.equal(rows.length, 2);
  assert.deepEqual(parseJsonRecords('{bad json'), { headers: [], rows: [] });
});

test('toNum parses comma-formatted numbers and rejects blanks safely', () => {
  assert.equal(toNum('5,024,000'), 5024000);
  assert.equal(toNum(''), null);
  assert.equal(toNum('abc'), null);
});

test('all 5 classroom resource CSV files parse cleanly with exact expected row counts', async () => {
  const cases = [
    ['resources/periodic_table_elements.csv', 118, ['atomic_number', 'symbol', 'name', 'category']],
    ['resources/solar_system_planets.csv', 8, ['planet_order_from_sun', 'name', 'equatorial_diameter_km']],
    ['resources/us_states.csv', 50, ['name_common', 'usps', 'capital', 'population_approx']],
    ['resources/us_presidents.csv', 47, ['presidency_number', 'president_name', 'party', 'home_state']],
    ['resources/un_countries.csv', 195, ['name_common', 'cca2', 'region', 'capital']],
  ];
  for (const [rel, expectedRows, cols] of cases) {
    const raw = await fs.readFile(path.join(REPO_ROOT, rel), 'utf8');
    const { headers, rows } = parseCsvObjects(raw);
    assert.equal(rows.length, expectedRows, `row count mismatch for ${rel}`);
    for (const c of cols) {
      assert.ok(headers.includes(c), `missing column ${c} in ${rel}`);
    }
  }
});
