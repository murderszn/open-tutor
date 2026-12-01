import { createElement as h } from 'react';

const ICON_SPECS = {
  atom: [
    ['circle', { cx: 12, cy: 12, r: 1.8 }],
    ['ellipse', { cx: 12, cy: 12, rx: 9.5, ry: 3.8, transform: 'rotate(35 12 12)' }],
    ['ellipse', { cx: 12, cy: 12, rx: 9.5, ry: 3.8, transform: 'rotate(-35 12 12)' }],
    ['ellipse', { cx: 12, cy: 12, rx: 3.8, ry: 9.5 }]
  ],
  molecule: [
    ['polygon', { points: '12 4.5 16.5 7 16.5 12 12 14.5 7.5 12 7.5 7' }],
    ['line', { x1: 12, y1: 14.5, x2: 12, y2: 19 }],
    ['line', { x1: 16.5, y1: 7, x2: 20, y2: 5 }],
    ['line', { x1: 7.5, y1: 12, x2: 4, y2: 14 }],
    ['circle', { cx: 12, cy: 20.2, r: 1.3 }],
    ['circle', { cx: 20.8, cy: 4.5, r: 1.3 }],
    ['circle', { cx: 3.2, cy: 14.5, r: 1.3 }]
  ],
  orbit: [
    ['circle', { cx: 12, cy: 12, r: 4 }],
    ['ellipse', { cx: 12, cy: 12, rx: 10, ry: 3.8, transform: 'rotate(-24 12 12)' }],
    ['circle', { cx: 18.8, cy: 6.2, r: 1.4 }]
  ],
  bolt: [
    ['polygon', { points: '13 2 4.5 13.5 11.5 13.5 10.5 22 19.5 10.5 12.5 10.5' }]
  ],
  droplet: [
    ['path', { d: 'M12 2.8s6.5 7.1 6.5 11.7a6.5 6.5 0 1 1-13 0C5.5 9.9 12 2.8 12 2.8Z' }],
    ['path', { d: 'M9.5 15.2a3 3 0 0 0 2.5 2.5' }]
  ],
  recycle: [
    ['path', { d: 'M7 19H4.8a1.8 1.8 0 0 1-1.5-2.8l2-3.4' }],
    ['path', { d: 'M8.5 7.8 10.5 4.4a1.8 1.8 0 0 1 3 0l2 3.4' }],
    ['path', { d: 'M18.7 12.8l2 3.4a1.8 1.8 0 0 1-1.5 2.8H14' }],
    ['polyline', { points: '3.2 12.2 5.3 12.8 5.9 10.7' }],
    ['polyline', { points: '13.5 7.8 15.5 7.8 16.2 5.8' }],
    ['polyline', { points: '15.8 17.3 14 19 15.8 20.7' }]
  ],
  leaf: [
    ['path', { d: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.4 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z' }],
    ['path', { d: 'M3 21c0-3 1.8-5.3 5-6 2.4-.5 4.8-2 6-3' }]
  ],
  heart: [
    ['path', { d: 'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z' }]
  ],
  calculator: [
    ['rect', { x: 4.5, y: 2.5, width: 15, height: 19, rx: 2 }],
    ['rect', { x: 7.5, y: 5.5, width: 9, height: 3.5, rx: 0.75 }],
    ['line', { x1: 8, y1: 12.5, x2: 9.5, y2: 12.5 }],
    ['line', { x1: 11.25, y1: 12.5, x2: 12.75, y2: 12.5 }],
    ['line', { x1: 14.5, y1: 12.5, x2: 16, y2: 12.5 }],
    ['line', { x1: 8, y1: 15.5, x2: 9.5, y2: 15.5 }],
    ['line', { x1: 11.25, y1: 15.5, x2: 12.75, y2: 15.5 }],
    ['line', { x1: 14.5, y1: 15.5, x2: 16, y2: 15.5 }],
    ['line', { x1: 8, y1: 18.5, x2: 12.75, y2: 18.5 }],
    ['line', { x1: 14.5, y1: 18.5, x2: 16, y2: 18.5 }]
  ],
  compass: [
    ['circle', { cx: 12, cy: 12, r: 9.5 }],
    ['polygon', { points: '15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3' }],
    ['circle', { cx: 12, cy: 12, r: 0.8 }]
  ],
  wave: [
    ['path', { d: 'M2.5 12c2.1-6 4.4-6 6.5 0s4.4 6 6.5 0 4.4-6 6 0' }],
    ['line', { x1: 2.5, y1: 18, x2: 21.5, y2: 18 }]
  ],
  integral: [
    ['path', { d: 'M15.5 4.2c-2.2 0-3 1.6-3 4.2v7.2c0 2.6-.8 4.2-3 4.2' }],
    ['path', { d: 'M16.5 14.5h3' }],
    ['path', { d: 'M18 13v3' }],
    ['line', { x1: 5, y1: 6.5, x2: 8.5, y2: 6.5 }]
  ],
  chart: [
    ['path', { d: 'M3.5 3.5v17h17' }],
    ['polyline', { points: '7 15 11 10.5 14.5 13 19.5 7.5' }],
    ['polyline', { points: '16.5 7.5 19.5 7.5 19.5 10.5' }]
  ],
  landmark: [
    ['polygon', { points: '12 3 3.5 7.5 20.5 7.5' }],
    ['line', { x1: 3, y1: 20, x2: 21, y2: 20 }],
    ['line', { x1: 4.5, y1: 17, x2: 19.5, y2: 17 }],
    ['line', { x1: 6.5, y1: 10, x2: 6.5, y2: 17 }],
    ['line', { x1: 10.2, y1: 10, x2: 10.2, y2: 17 }],
    ['line', { x1: 13.8, y1: 10, x2: 13.8, y2: 17 }],
    ['line', { x1: 17.5, y1: 10, x2: 17.5, y2: 17 }]
  ],
  globe: [
    ['circle', { cx: 12, cy: 12, r: 9.5 }],
    ['ellipse', { cx: 12, cy: 12, rx: 4.2, ry: 9.5 }],
    ['line', { x1: 2.8, y1: 12, x2: 21.2, y2: 12 }],
    ['path', { d: 'M4.5 7.5h15' }],
    ['path', { d: 'M4.5 16.5h15' }]
  ],
  mapPin: [
    ['path', { d: 'M19.5 10c0 5.2-7.5 11.2-7.5 11.2S4.5 15.2 4.5 10a7.5 7.5 0 1 1 15 0Z' }],
    ['circle', { cx: 12, cy: 10, r: 2.7 }]
  ],
  bookOpen: [
    ['path', { d: 'M2.5 4.5h6a3.5 3.5 0 0 1 3.5 3.5v11.5a2.8 2.8 0 0 0-2.8-2.8H2.5Z' }],
    ['path', { d: 'M21.5 4.5h-6A3.5 3.5 0 0 0 12 8v11.5a2.8 2.8 0 0 1 2.8-2.8h6.7Z' }]
  ],
  feather: [
    ['path', { d: 'M20.2 3.8a4.8 4.8 0 0 0-6.8 0L5.5 11.7V18.5h6.8l7.9-7.9a4.8 4.8 0 0 0 0-6.8Z' }],
    ['line', { x1: 16, y1: 8, x2: 3, y2: 21 }],
    ['line', { x1: 17.5, y1: 14.5, x2: 9.5, y2: 14.5 }]
  ],
  scroll: [
    ['path', { d: 'M8 4h11a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-1v9a2.8 2.8 0 0 1-2.8 2.8H6.5A2.8 2.8 0 0 1 3.7 18v-1a1.8 1.8 0 0 1 1.8-1.8H6V6a2 2 0 0 1 2-2Z' }],
    ['line', { x1: 9.5, y1: 9, x2: 14.5, y2: 9 }],
    ['line', { x1: 9.5, y1: 13, x2: 14.5, y2: 13 }]
  ],
  terminal: [
    ['rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }],
    ['polyline', { points: '7.5 9.5 10.5 12 7.5 14.5' }],
    ['line', { x1: 12.5, y1: 14.5, x2: 16.5, y2: 14.5 }]
  ],
  cpu: [
    ['rect', { x: 6, y: 6, width: 12, height: 12, rx: 2 }],
    ['rect', { x: 9.5, y: 9.5, width: 5, height: 5 }],
    ['line', { x1: 9.5, y1: 3, x2: 9.5, y2: 6 }],
    ['line', { x1: 14.5, y1: 3, x2: 14.5, y2: 6 }],
    ['line', { x1: 9.5, y1: 18, x2: 9.5, y2: 21 }],
    ['line', { x1: 14.5, y1: 18, x2: 14.5, y2: 21 }],
    ['line', { x1: 3, y1: 9.5, x2: 6, y2: 9.5 }],
    ['line', { x1: 3, y1: 14.5, x2: 6, y2: 14.5 }],
    ['line', { x1: 18, y1: 9.5, x2: 21, y2: 9.5 }],
    ['line', { x1: 18, y1: 14.5, x2: 21, y2: 14.5 }]
  ],
  gamepad: [
    ['rect', { x: 2.5, y: 6.5, width: 19, height: 11, rx: 4.5 }],
    ['line', { x1: 7.5, y1: 10, x2: 7.5, y2: 14 }],
    ['line', { x1: 5.5, y1: 12, x2: 9.5, y2: 12 }],
    ['circle', { cx: 15, cy: 11, r: 0.7 }],
    ['circle', { cx: 17.5, cy: 13, r: 0.7 }]
  ],
  briefcase: [
    ['rect', { x: 3, y: 7, width: 18, height: 13, rx: 2 }],
    ['path', { d: 'M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2' }],
    ['line', { x1: 3, y1: 12.5, x2: 21, y2: 12.5 }]
  ],
  users: [
    ['circle', { cx: 9, cy: 8.5, r: 3 }],
    ['path', { d: 'M3.5 19.5a5.5 5.5 0 0 1 11 0' }],
    ['circle', { cx: 16.5, cy: 9.5, r: 2.3 }],
    ['path', { d: 'M16 14.3a4.3 4.3 0 0 1 4.5 5.2' }]
  ],
  ruler: [
    ['path', { d: 'M20.2 7.2 16.8 3.8a1.4 1.4 0 0 0-2 0L3.8 14.8a1.4 1.4 0 0 0 0 2l3.4 3.4a1.4 1.4 0 0 0 2 0l11-11a1.4 1.4 0 0 0 0-2Z' }],
    ['line', { x1: 13.5, y1: 7.5, x2: 15.5, y2: 9.5 }],
    ['line', { x1: 10.5, y1: 10.5, x2: 12.5, y2: 12.5 }],
    ['line', { x1: 7.5, y1: 13.5, x2: 9.5, y2: 15.5 }]
  ],
  table: [
    ['rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }],
    ['line', { x1: 3, y1: 9.5, x2: 21, y2: 9.5 }],
    ['line', { x1: 3, y1: 14.8, x2: 21, y2: 14.8 }],
    ['line', { x1: 9.5, y1: 9.5, x2: 9.5, y2: 20 }],
    ['line', { x1: 15.5, y1: 9.5, x2: 15.5, y2: 20 }]
  ],
  clipboard: [
    ['rect', { x: 5, y: 4.5, width: 14, height: 16.5, rx: 2 }],
    ['rect', { x: 8.5, y: 2.5, width: 7, height: 3.5, rx: 1 }],
    ['line', { x1: 8.5, y1: 11, x2: 15.5, y2: 11 }],
    ['line', { x1: 8.5, y1: 15, x2: 15.5, y2: 15 }]
  ]
};

export const CONTENT_ICON_NAMES = Object.freeze(Object.keys(ICON_SPECS));

const KEYWORD_RULES = [
  ['molecule', /\b(organic[- ]chemistry|hydrocarbons?|molecules?|molecular|particles?|conservation[- ]of[- ]mass)\b/],
  ['atom', /\b(periodic[- ]table|elements?|atoms?|atomic|chemistry)\b/],
  ['orbit', /\b(solar[- ]system|planets?|astronomy|orbits?|orbital|galax(?:y|ies)|moons?|stars?)\b/],
  ['droplet', /\b(water[- ]pathways|rainwater|runoff|watersheds?|water[- ]cycle|oceans?|rivers?|droplets?)\b/],
  ['bolt', /\b(how[- ]power|home[- ]systems|electric(?:ity)?|circuits?|voltage|current|energy|thermodynamics|forces[- ]and[- ]free|free[- ]body)\b/],
  ['recycle', /\b(recycl(?:e|ing)|waste|compost(?:ing)?|ecosystems?|sustainability|environment(?:al)?)\b/],
  ['leaf', /\b(photosynthesis|biology|plants?|botany|cells?|biomes?|forests?|leaf|leaves)\b/],
  ['heart', /\b(nutrition|micronutrients?|vitamins?|minerals?|cooking|health|physical[- ]activity|strength[- ]training|outdoor[- ]activity|heart)\b/],
  ['integral', /\b(calculus|integrals?|derivatives?|limits?)\b/],
  ['wave', /\b(trigonometry|trig|radians?|sine|cosine|waves?|identities|frequency)\b/],
  ['compass', /\b(geometry|bisector|construction|proof|angles?|triangles?|compass)\b/],
  ['ruler', /\b(weights|measures|conversions?|measurement|uncertainty|rulers?)\b/],
  ['chart', /\b(probability|inference|science[- ]graphs|rates[- ]of[- ]change|supply[- ]and[- ]demand|economics?|economic[- ]choices|indicators?|charts?|graphs?|statistics)\b/],
  ['calculator', /\b(algebra|math|ratios?|rates|percent|decimals?|arrays|counting|place[- ]value|fractions?|functions?|domain|equations?|calculator)\b/],
  ['mapPin', /\b(us[_ -]states|state[- ]capitals|community[- ]maps|place,\s*settlement|settlement,\s*and[- ]evidence|map[- ]pin)\b/],
  ['globe', /\b(un[_ -]countries|countries|world[_ -]facts|world[- ]history|geography|continents?|globe)\b/],
  ['landmark', /\b(us[_ -]presidents|presidents?|government|constitution(?:al)?|senators?|bill[- ]of[- ]rights|amendments?|reconstruction|cherokee[- ]nation|governance|black[- ]excellence|black[- ]panther|conflicts|wars|civics|history|landmark)\b/],
  ['scroll', /\b(bible|scriptures?|gospels?|psalms?|scrolls?)\b/],
  ['terminal', /\b(powershell|bash|shell|cli|terminal|git[- ]|cron|command[- ]line)\b/],
  ['gamepad', /\b(minecraft|roblox|game[- ]dev|shaders?|meshes|gamepad)\b/],
  ['cpu', /\b(computer|custom[- ]pc|cpu|algorithms?|coding|programming|flutter|mobile[- ]app|web[- ]design|file[- ]types|automotive|mechanics|simple[- ]machines|engineering|physics)\b/],
  ['briefcase', /\b(careers?|franchis(?:e|ing)|financial|business|budget|investing|money|briefcase)\b/],
  ['users', /\b(parent[- ]guide|weekly[- ]rhythm|open[- ]education|esas?|microgrants?|planning[- ]profile|planning[- ]hub|assessment[- ]and[- ]placement|learner[- ]concept|coverage|reference[- ]sources)\b/],
  ['feather', /\b(poetry|poems?|essay|rhetoric|argument|revising|narrative|writing|grammar|parts[- ]of[- ]speech|parts[- ]of[- ]a[- ]sentence|sentence[- ]structure|punctuation|literary[- ]terms|feather)\b/],
  ['bookOpen', /\b(shakespeare|romeo|great[- ]books|classic[- ]stories|reading|fluent[- ]reading|sounds,\s*read[- ]words|phonics|literature|library|semester[- ]curriculum)\b/],
  ['table', /\b(datasets?|tables?|csv|json)\b/],
  ['clipboard', /\b(quiz(?:zes)?|assessments?|checklists?|rubrics?|templates?|clipboard)\b/]
];

const SUBJECT_MAP = {
  math: 'calculator',
  mathematics: 'calculator',
  science: 'atom',
  'language arts': 'bookOpen',
  english: 'bookOpen',
  'social studies': 'landmark',
  history: 'landmark',
  technology: 'cpu',
  stem: 'cpu',
  bible: 'scroll',
  careers: 'briefcase',
  'financial literacy': 'briefcase',
  economics: 'chart',
  health: 'heart',
  'parenting & planning': 'users',
  parenting: 'users',
  general: 'clipboard'
};

const TYPE_MAP = {
  dataset: 'table',
  guide: 'bookOpen',
  index: 'bookOpen'
};

const KIND_MAP = {
  assignment: 'clipboard',
  quiz: 'clipboard',
  assessment: 'clipboard',
  practice: 'clipboard',
  project: 'clipboard',
  lesson: 'bookOpen',
  unit: 'bookOpen'
};

const INTERACTIVE_DATASET_RE = /(?:periodic_table_elements|solar_system_planets|us_states|us_presidents|un_countries)\.(?:csv|json)$/i;

export function isInteractiveDatasetResource(item = {}) {
  const type = String(item?.type || '').toLowerCase();
  const path = String(item?.path || '');
  return type === 'dataset' || INTERACTIVE_DATASET_RE.test(path);
}

export function resolveContentIconName(item) {
  const text = `${item?.title || ''} ${item?.path || ''} ${item?.summary || ''}`
    .toLowerCase()
    .replace(/[_/]+/g, ' ');

  for (const [iconName, pattern] of KEYWORD_RULES) {
    if (pattern.test(text)) {
      return iconName;
    }
  }

  const subject = String(item?.subject || '').trim().toLowerCase();
  if (subject && SUBJECT_MAP[subject]) {
    return SUBJECT_MAP[subject];
  }

  const type = String(item?.type || '').trim().toLowerCase();
  if (type && TYPE_MAP[type]) {
    return TYPE_MAP[type];
  }

  const kind = String(item?.kind || '').trim().toLowerCase();
  if (kind && KIND_MAP[kind]) {
    return KIND_MAP[kind];
  }

  return 'bookOpen';
}

export const chooseContentIconKey = resolveContentIconName;

export function ContentIcon({
  item,
  name,
  size = 20,
  className = '',
  strokeWidth = '1.75',
  ...rest
}) {
  const resolved = name && ICON_SPECS[name] ? name : resolveContentIconName(item);
  const shapes = ICON_SPECS[resolved] || ICON_SPECS.bookOpen;

  return h(
    'svg',
    {
      viewBox: '0 0 24 24',
      width: size,
      height: size,
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
      className: className || undefined,
      ...rest
    },
    ...shapes.map(([tag, props], index) => h(tag, { key: index, ...props }))
  );
}

export default ContentIcon;
