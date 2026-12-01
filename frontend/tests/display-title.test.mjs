import assert from 'node:assert/strict';
import test from 'node:test';
import { stripTitleEmojis } from '../src/lib/displayTitle.js';

test('stripTitleEmojis removes decorative emojis and normalizes spacing', () => {
  assert.equal(stripTitleEmojis('☀️ Photosynthesis — Grade 4'), 'Photosynthesis — Grade 4');
  assert.equal(
    stripTitleEmojis('⚔️ Dramatic Foil Analysis: Shakespeare’s Romeo & Juliet — Learner'),
    'Dramatic Foil Analysis: Shakespeare’s Romeo & Juliet — Learner',
  );
  assert.equal(
    stripTitleEmojis('⚖️ Assignment: The Bill of Rights in Modern Legal Scenarios'),
    'Assignment: The Bill of Rights in Modern Legal Scenarios',
  );
  assert.equal(
    stripTitleEmojis('⚙️ Engineering Lab: Simple Machines & Mechanical Advantage'),
    'Engineering Lab: Simple Machines & Mechanical Advantage',
  );
  assert.equal(
    stripTitleEmojis('✍️ Learner — Narrative Scene Revision (Grade 7 LA)'),
    'Learner — Narrative Scene Revision (Grade 7 LA)',
  );
  assert.equal(
    stripTitleEmojis('🇺🇸 Assignment: Reach Out to Your Senator ([Your State])'),
    'Assignment: Reach Out to Your Senator ([Your State])',
  );
  assert.equal(
    stripTitleEmojis('✊🏾 Poetry Focus: Langston Hughes & Maya Angelou'),
    'Poetry Focus: Langston Hughes & Maya Angelou',
  );
  assert.equal(stripTitleEmojis('1️⃣ Step One: Matter & Energy'), 'Step One: Matter & Energy');
  assert.equal(stripTitleEmojis('Bible: Psalm 100:4–5'), 'Bible: Psalm 100:4–5');
  assert.equal(stripTitleEmojis(''), '');
  assert.equal(stripTitleEmojis(null), '');
});
