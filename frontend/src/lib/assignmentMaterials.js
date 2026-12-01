import { formatDayMeta, formatWeekLabel, isChessTask } from './scheduleDates.js';

const spaceTexts = {
  reading: `### Article A · A rover on Mars

A Mars rover is a robot that explores the ground on another planet. Its cameras help scientists choose a route and notice features worth studying. A rover can take close pictures of rocks and use instruments to test what they are made of. People on Earth plan its work and receive its findings by radio. A rover can work without carrying water, food, or air for a crew.

### Article B · Astronauts on the Moon

When astronauts explore the Moon, cameras help them record what they see, and rock samples can help scientists learn about the surface. An astronaut can notice an unexpected feature and decide where to look next. A crew needs spacesuits, breathable air, water, and a way to return safely. Astronauts use radios to share observations with their team and people on Earth.`,
  practice: 'space-evidence',
  references: `- [Watch: Perseverance landing animation · NASA JPL](https://www.youtube.com/watch?v=rzmd7RouGrM). Look for equipment that helps the rover land without a crew.
- [Read: Perseverance rover · NASA Science](https://science.nasa.gov/mission/mars-2020-perseverance/). Find what engineers sent the rover to look for.
- [Watch and read: Apollo 11 mission highlights · NASA](https://www.nasa.gov/mission/apollo-11/). Look for equipment astronauts carried on the Moon.`,
  prompts: [
    'How are the two missions alike? Give two similarities and cite a detail from each article.',
    'How are the two missions different? Explain two differences, using both articles.',
  ],
};

const readings = [
  [/comparing informational texts.*space exploration/i, spaceTexts],
  [/\bdistance formula\b|pythagorean theorem.*distance on the coordinate plane/i, {
    reading: `### The straight path is the hypotenuse

From A (−2, −1) to B (2, 2), travel 4 units horizontally and 3 units vertically. Those legs form a right angle. The straight-line distance is √(4² + 3²) = √25 = 5 units. For perimeter, add the lengths of the sides. For area, find the lengths needed by the figure’s area formula.`,
    practice: 'coordinate-distance',
    references: `- [Watch: The distance formula · Khan Academy on YouTube](https://www.youtube.com/watch?v=nyZuite17Pc). Pause when the triangle appears and identify its legs.
- [Read the transcript and review the worked example · Khan Academy](https://www.khanacademy.org/math/geometry/geometry-basics/geometry-basics/v/distance-formula).`,
  }],
  [/\bdividing whole numbers? by unit fractions?\b/i, {
    reading: `### How many pieces fit?

If you cut 3 whole strips into pieces that are each 1/4 strip long, every strip gives you 4 pieces. There are 3 × 4 = 12 pieces. So 3 ÷ 1/4 = 12.`,
    practice: 'whole-divided-by-unit',
    references: `- [Watch: Dividing whole numbers by unit fractions · Khan Academy on YouTube](https://www.youtube.com/watch?v=0lsDqvH5mDs). Pause before the pieces are counted and try it yourself.
- [Read: Divide with unit fractions · OpenTutor](../curriculum/grade-5/math/lessons/divide-with-unit-fractions.md).`,
  }],
  [/\bdivid(?:e|ing) (?:with )?unit fractions?\b|\bfraction division\b|\bunit fraction division\b/i, {
    reading: `### How big is each share?

If 2 people split 1/3 of a strip equally, each gets one of the 6 equal parts of a whole strip. So 1/3 ÷ 2 = 1/6. The model shows the size of a share measured against the original whole.`,
    practice: 'unit-divided-by-whole',
    references: `- [Watch: Visually dividing a unit fraction by a whole number · Khan Academy on YouTube](https://www.youtube.com/watch?v=RygpFkLCSaM). Look at how each larger section gets split into smaller sections.
- [Read: Divide with unit fractions · OpenTutor](../curriculum/grade-5/math/lessons/divide-with-unit-fractions.md).`,
  }],
  [/main idea in history.*colonial crafts/i, {
    reading: `### How colonial craftspeople supplied a town

A blacksmith heated iron until it was soft enough to shape with a hammer. People bought or traded for tools, nails, and hinges from a blacksmith. A weaver crossed threads on a loom to make cloth. Families could turn the cloth into clothing or blankets. Both craftspeople used skills and tools to turn raw materials into things neighbors needed.`,
    prompts: ['Write the main idea in your own words. Which two details support it?'],
  }],
  [/\bmain idea practice\b/i, {
    reading: `### A garden for pollinators

The school garden gives pollinators food and shelter throughout the growing season. Flowers that bloom in spring provide food early in the year. Summer flowers feed insects after the spring blooms have faded. Some stems and leaves stay in the garden through winter, giving small insects places to shelter.`,
    prompts: ['Write the main idea in one sentence. List three details from the passage that support it.'],
  }],
  [/\bto be or not to be\b|shakespeare overview.*hamlet/i, {
    reading: `### An excerpt from Hamlet’s soliloquy

> To be, or not to be: that is the question:\n> Whether ’tis nobler in the mind to suffer\n> The slings and arrows of outrageous fortune,\n> Or to take arms against a sea of troubles,\n> And by opposing end them.

Hamlet weighs two responses to hardship. Notice the different actions suggested by “suffer” and “take arms.”`,
    references: `- [Watch: Hamlet’s soliloquy · Shakespeare’s Globe on YouTube](https://www.youtube.com/watch?v=OzvI3WS61ps). Listen for how the performer pauses around the two choices.
- [Read: Hamlet, Act 3, Scene 1 · Folger Shakespeare Library](https://www.folger.edu/explore/shakespeares-works/hamlet/read/3/1/). Find the lines immediately before the speech and see who is nearby.
- [Try it: Put the speech in order · Folger Shakespeare Library](https://www.folger.edu/blogs/shakespeare-and-beyond/quiz-order-it-hamlets-to-be-or-not-to-be-soliloquy/).`,
    prompts: ['Explain the two responses Hamlet considers. Quote words from the passage that show the difference.'],
  }],
  [/\bdramatic monologue writing\b/i, {
    reading: `### A character has to decide

Jules promised to keep a friend’s secret. Now someone else is getting blamed for what the friend did. Jules has one minute before the teacher returns. Start your monologue with what Jules notices and let the character’s thoughts move from one possible choice to the other. You can also invent a dilemma of your own.

**Opening example.** “The hallway is quiet now. In a minute she’ll come around that corner and ask me what I saw. I promised I’d keep it to myself. Did I promise to let someone else take the blame?”`,
    prompts: ['Write the character’s monologue. Give them a reason for each choice and let their words show which pressure matters most.'],
  }],
  [/\bjavascript event handling\b/i, {
    reading: `### Start with a counter

Make an HTML page with two buttons with IDs \`plus\` and \`minus\` and an output with ID \`count\`. Give the output a starting value of 0. In your script, store a number in \`let count = 0\`. When a button is clicked, update the number, then show it in the output with \`document.getElementById('count').textContent = count\`.

Use \`addEventListener('click', ...)\` to connect each button to its own action. Test the sequence **plus, plus, minus**. The final value should be 1.`,
    prompts: ['Paste your JavaScript for the two click handlers and state what the output showed at each step of your test.'],
  }],
  [/\bjavascript calculator logic\b/i, {
    reading: `### Start with the four operations

[Interactive Web Calculator project guide](../curriculum/grade-8/stem/assignments/web-calculator-interactive.md). Use its Functional Requirements to guide this step. Start with four functions that each take two numbers. Check them with 8 and 2, then test division by zero.`,
    prompts: ['Show your four arithmetic functions and give the result of each test, including how your divide function handles zero.'],
  }],
  [/\bintolerable acts\b|\bfirst continental congress\b/i, {
    reading: `### Read before you answer

[Road to Revolution timeline](../curriculum/grade-5/social-studies/units/unit-03-revolution-causes-events-viewpoints/lessons/lesson-01-road-to-revolution-timeline.md). Find the entries for Parliament’s response to the Boston Tea Party and the meeting in Philadelphia.`,
    references: `- [Watch: Boston Tea Party in four minutes · American Battlefield Trust on YouTube](https://www.youtube.com/watch?v=2jnhVKAKFLI). Listen for what the protesters opposed.
- [Explore: Carpenters’ Hall · National Park Service](https://www.nps.gov/places/000/carpenters-hall.htm). Find why delegates met there.
- [Read: Timeline of the Revolution · National Park Service](https://www.nps.gov/subjects/americanrevolution/timeline.htm). Find the Coercive Acts and Congress entries.`,
    prompts: ['What did Parliament do after the Boston Tea Party? How did colonial leaders organize a response? Cite a detail from the timeline.'],
  }],
  [/\belection of 1860\b|\bsouth carolina secession.*fort sumter\b/i, {
    reading: `### Read before you answer

[The Election of 1860, Secession, and the Outbreak of the Civil War](../curriculum/grade-8/social-studies/quizzes/the-election-of-1860-secession-the-outbreak-of-the-civil-war-quiz.md). Start with the **Learn & Review** readings for the election, secession, and Fort Sumter.`,
    prompts: ['Put the election, South Carolina’s secession, and Fort Sumter in order. Explain how one event shaped the next.'],
  }],
  [/\blincoln.douglas debates\b/i, {
    reading: `### What Lincoln and Douglas argued about

In 1858, Abraham Lincoln and Stephen Douglas debated while campaigning for a U.S. Senate seat from Illinois. A central dispute was whether slavery could expand into U.S. territories. Douglas defended popular sovereignty, the idea that settlers should decide the issue. Lincoln opposed the spread of slavery. During the debates he pressed Douglas to explain how settlers could block slavery after the Supreme Court’s Dred Scott decision. Douglas argued that slavery could not take hold if territorial lawmakers refused to pass laws that supported it.

[The Freeport Doctrine · National Park Service](https://www.nps.gov/liho/learn/historyculture/freeport-doctrine.htm)`,
    references: `- [Explore: All seven debates · National Park Service](https://home.nps.gov/liho/learn/historyculture/debates.htm). Locate Freeport and one other debate.
- [Read the source: Debate at Freeport · National Park Service](https://www.nps.gov/liho/learn/historyculture/debate2.htm). Find Lincoln’s question and Douglas’s response.`,
    prompts: ['What did popular sovereignty mean in these debates? Explain how Lincoln and Douglas differed on the expansion of slavery.'],
  }],
  [/holiday traditions around the world/i, {
    reading: `### Two celebrations

**Hanukkah.** During this Jewish holiday, some families gather to light candles on a special lamp each night. Children may play a spinning-top game called dreidel.

**Christmas.** During this Christian holiday, some families gather to sing carols and hang lights or ornaments on a tree. Families celebrate in many different ways.`,
    prompts: ['Name one thing families in both descriptions do. What is one tradition that is different?'],
  }],
  [/people around the world.*pictures|winter around the world/i, {
    reading: `### Two scenes to picture

**Scene A.** In a snowy town, a child pulls on boots and mittens, then goes outside to roll a snowball with a friend.

**Scene B.** In a warm town, a child puts on sandals and joins a friend outside for a family meal.

Use these imagined scenes to talk about what the children do and how the weather changes what they wear.`,
    prompts: ['Name one way the scenes are alike and one way they are different. Point to a detail in each scene.'],
  }],
  [/feelings check.in.*faces/i, {
    reading: '### Look at the faces\n\n**🙂 Happy** · **😢 Sad** · **😮 Surprised**',
    prompts: ['Which face is closest to how you feel today? You can say, point to, or type your choice.'],
  }],
];

export function assignmentMaterials(task) {
  const title = task?.title || '';
  if (isChessTask(task)) return {
    reading: '1. Set up a board or open a chess game you already use.\n2. Play one full game. Before a move, check whether the piece you want to move is safe on its new square.\n3. Replay one important move. Describe what happened and one different move you could try next time.',
  };
  return readings.find(([pattern]) => pattern.test(title))?.[1];
}

export function assignmentScheduleLabel(task) {
  return isChessTask(task) && task.due ? formatDayMeta(task.due).fullLabel : formatWeekLabel(task.week);
}

export function missingAssignmentMaterials(task, reading, hasBuiltInWork = false) {
  if (reading?.trim() || hasBuiltInWork) return false;
  const instructions = task?.instructions?.trim() || '';
  if (!instructions) return true;
  if (/https?:\/\/[^\s)]+|\]\([^)]+\)|\n\s*\n\S/i.test(instructions)) return false;
  return /\b(?:read|watch|look at)\s+(?:two|2|a short|the short|the video|pictures of|a passage)\b/i.test(instructions);
}
