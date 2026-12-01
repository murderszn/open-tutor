import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.jsx')) {
      return {
        format: 'module',
        shortCircuit: true,
        source: readFileSync(fileURLToPath(url), 'utf8')
      };
    }
    return nextLoad(url, context);
  }
});

const {
  default: ContentIcon,
  CONTENT_ICON_NAMES,
  isInteractiveDatasetResource,
  resolveContentIconName
} = await import('../src/components/ContentIcon.jsx');

const EXPECTED_KEYS = [
  'atom',
  'molecule',
  'orbit',
  'bolt',
  'droplet',
  'recycle',
  'leaf',
  'heart',
  'calculator',
  'compass',
  'wave',
  'integral',
  'chart',
  'landmark',
  'globe',
  'mapPin',
  'bookOpen',
  'feather',
  'scroll',
  'terminal',
  'cpu',
  'gamepad',
  'briefcase',
  'users',
  'ruler',
  'table',
  'clipboard'
];

test('exports all 27 semantic icon keys', () => {
  assert.equal(CONTENT_ICON_NAMES.length, 27);
  for (const key of EXPECTED_KEYS) {
    assert.ok(CONTENT_ICON_NAMES.includes(key), `Missing icon key: ${key}`);
  }
});

test('resolveContentIconName maps real catalog and resource titles/paths accurately', () => {
  const cases = [
    [{ title: 'periodic_table_elements.csv', path: 'resources/periodic_table_elements.csv', subject: 'Science', type: 'dataset' }, 'atom'],
    [{ title: 'Chemistry Fundamentals — Middle School Guide', path: 'resources/chemistry_fundamentals.md', subject: 'Science' }, 'atom'],
    [{ title: 'solar_system_planets.csv', path: 'resources/solar_system_planets.csv', subject: 'Science', type: 'dataset' }, 'orbit'],
    [{ title: 'Astronomy Fundamentals', path: 'resources/astronomy_fundamentals.md', subject: 'Science' }, 'orbit'],
    [{ title: 'Intro to Organic Chemistry — Hydrocarbons, Bonding, and IUPAC Naming', path: 'resources/organic-chemistry-hydrocarbons.md', subject: 'Science' }, 'molecule'],
    [{ title: 'Where did the matter go?', path: 'resources/particles-and-conservation-of-mass.md', subject: 'Science' }, 'molecule'],
    [{ title: 'Intro to Calculus — Limits, Derivatives, and Integrals', path: 'resources/intro-to-calculus.md', subject: 'Math' }, 'integral'],
    [{ title: 'Intro to Trigonometry — Radians, the Unit Circle, Identities & Waves', path: 'resources/intro-to-trigonometry.md', subject: 'Math' }, 'wave'],
    [{ title: 'Construct and prove a perpendicular bisector', path: 'resources/math-geometry-construction-and-proof.md', subject: 'Math' }, 'compass'],
    [{ title: 'Math Fundamentals — Grades 4–7', path: 'resources/math_fundamentals.md', subject: 'Math' }, 'calculator'],
    [{ title: 'us_presidents.csv', path: 'resources/us_presidents.csv', subject: 'Social Studies', type: 'dataset' }, 'landmark'],
    [{ title: 'U.S. Government Basics — Branches & Agencies', path: 'resources/government_basics.md', subject: 'Social Studies' }, 'landmark'],
    [{ title: 'us_states.csv', path: 'resources/us_states.csv', subject: 'Social Studies', type: 'dataset' }, 'mapPin'],
    [{ title: 'Community maps and choices', path: 'resources/community-maps-and-choices-k-2.md', subject: 'Social Studies' }, 'mapPin'],
    [{ title: 'un_countries.csv', path: 'resources/un_countries.csv', subject: 'Social Studies', type: 'dataset' }, 'globe'],
    [{ title: 'World Facts & ASCII Visuals', path: 'resources/world_facts.md', subject: 'Social Studies' }, 'globe'],
    [{ title: 'Dramatic Foil Analysis: Shakespeare’s Romeo & Juliet — Learner', path: 'curriculum/grade-8/language-arts/assignments/romeo-and-juliet-foils.md', subject: 'Language Arts' }, 'bookOpen'],
    [{ title: 'Language Arts — Great Books & Classic Stories', path: 'resources/language_arts_great_books_and_stories.md', subject: 'Language Arts' }, 'bookOpen'],
    [{ title: 'Poetry Focus: Langston Hughes & Maya Angelou', path: 'assignments/language-arts/harlem-renaissance-poetry/README.md', subject: 'Language Arts' }, 'feather'],
    [{ title: 'Bible Fundamentals — Overview, Study Habits, and Core Themes', path: 'resources/bible_fundamentals.md', subject: 'Bible' }, 'scroll'],
    [{ title: 'Weekly Scripture Guide — Full Year (52 Weeks)', path: 'resources/weekly_scriptures.md', subject: 'Bible' }, 'scroll'],
    [{ title: 'PowerShell Execution Basics', path: 'assignments/powershell-execution-basics/README.md', subject: 'Technology' }, 'terminal'],
    [{ title: 'Computer Parts & Custom PC Basics', path: 'resources/computer-parts-custom-pc.md', subject: 'Technology' }, 'cpu'],
    [{ title: 'Minecraft Java — Scripting & Datapacks', path: 'resources/minecraft-scripting-intro.md', subject: 'Technology' }, 'gamepad'],
    [{ title: 'Parent Guide: Getting Started with Open Education', path: 'resources/parent-guide-open-education.md', subject: 'Parenting & Planning' }, 'users'],
    [{ title: 'Where does rainwater go after it lands?', path: 'resources/water-pathways-and-runoff.md', subject: 'Science' }, 'droplet'],
    [{ title: 'Water Pathways and Runoff', path: 'resources/water-pathways-and-runoff.md', subject: 'Science' }, 'droplet'],
    [{ title: 'Home Systems: Power, Water, and Waste', path: 'resources/how-power-water-and-waste-reach-home.md', subject: 'Science' }, 'bolt'],
    [{ title: 'How Power, Water, and Waste Reach Your Home', path: 'resources/how-power-water-and-waste-reach-home.md', subject: 'Science' }, 'bolt'],
    [{ title: 'Photosynthesis — Grade 4', path: 'curriculum/grade-4/stem/assignments/photosynthesis.md', subject: 'Science' }, 'leaf'],
    [{ title: 'Micronutrients — Vitamins & Minerals', path: 'resources/micronutrients.md', subject: 'Health' }, 'heart'],
    [{ title: 'Weights, Measures, and Conversions Guide', path: 'resources/weights_and_measures.md', subject: 'Math' }, 'ruler'],
    [{ title: 'Supply & Demand — Micro and Macro Economics', path: 'resources/supply_and_demand_economics.md', subject: 'Economics' }, 'chart'],
    [{ title: 'Careers — Paths, Education, Specialties, Pay (US est.)', path: 'resources/careers.md', subject: 'Careers' }, 'briefcase'],
    [{ title: 'Recycling and Composting Audit', path: 'assignments/science/recycling-audit.md', subject: 'Science' }, 'recycle'],
    [{ title: 'Generic Data Export', path: 'data/export.csv', type: 'dataset' }, 'table'],
    [{ title: 'Unit 2 Check-in Quiz', path: 'curriculum/grade-5/check-in.md', kind: 'Quiz' }, 'clipboard']
  ];

  for (const [item, expected] of cases) {
    assert.equal(resolveContentIconName(item), expected, `Expected ${expected} for ${item.title}`);
  }
});

test('resolveContentIconName falls back to subject, type, and kind when keywords do not match', () => {
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Math' }), 'calculator');
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Science' }), 'atom');
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Language Arts' }), 'bookOpen');
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Social Studies' }), 'landmark');
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Technology' }), 'cpu');
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Bible' }), 'scroll');
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Health' }), 'heart');
  assert.equal(resolveContentIconName({ title: 'Untitled', subject: 'Parenting & Planning' }), 'users');
  assert.equal(resolveContentIconName({ title: 'Untitled', type: 'dataset' }), 'table');
  assert.equal(resolveContentIconName({ title: 'Untitled', kind: 'Assignment' }), 'clipboard');
  assert.equal(resolveContentIconName({}), 'bookOpen');
});

test('ContentIcon returns a valid monochrome React SVG element for every key', () => {
  const periodic = ContentIcon({ item: { title: 'Periodic Table' } });
  assert.equal(periodic.type, 'svg');
  assert.equal(periodic.props.viewBox, '0 0 24 24');
  assert.equal(periodic.props.width, 20);
  assert.equal(periodic.props.height, 20);
  assert.equal(periodic.props.fill, 'none');
  assert.equal(periodic.props.stroke, 'currentColor');
  assert.equal(periodic.props.strokeWidth, '1.75');
  assert.equal(periodic.props.strokeLinecap, 'round');
  assert.equal(periodic.props.strokeLinejoin, 'round');
  assert.equal(periodic.props['aria-hidden'], 'true');

  for (const key of EXPECTED_KEYS) {
    const el = ContentIcon({ name: key, size: 24 });
    assert.equal(el.type, 'svg', `Expected svg for ${key}`);
    assert.equal(el.props.width, 24);
    assert.equal(el.props.height, 24);
    assert.ok(Array.isArray(el.props.children) ? el.props.children.length > 0 : Boolean(el.props.children), `Expected SVG shapes for ${key}`);
  }
});

test('isInteractiveDatasetResource matches dataset items and dataset paths, not plain markdown guides', () => {
  const datasetPaths = [
    'resources/periodic_table_elements.csv',
    'resources/solar_system_planets.csv',
    'resources/us_states.csv',
    'resources/us_presidents.csv',
    'resources/un_countries.csv',
    'resources/un_countries.json'
  ];

  for (const path of datasetPaths) {
    assert.equal(isInteractiveDatasetResource({ path, type: 'dataset' }), true);
    assert.equal(isInteractiveDatasetResource({ path, type: 'guide' }), true);
  }

  assert.equal(
    isInteractiveDatasetResource({
      title: 'Generic Dataset Export',
      path: 'data/custom.csv',
      type: 'dataset'
    }),
    true
  );

  assert.equal(
    isInteractiveDatasetResource({
      title: 'Interactive Chemistry Lab Guide',
      path: 'resources/chemistry-interactive-lab.md',
      type: 'guide'
    }),
    false
  );
  assert.equal(
    isInteractiveDatasetResource({
      title: 'Explorer Notes',
      path: 'resources/astronomy_fundamentals.md',
      type: 'index'
    }),
    false
  );
});
