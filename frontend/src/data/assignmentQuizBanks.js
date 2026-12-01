/** Self-contained practice for explicit topics when an assignment has no authored quiz. */
const q = (prompt, choices, correctIndex, explanation) => ({ prompt, choices, correctIndex, explanation });

const banks = {
  factOpinion: [
    q('“Water boils at about 100°C at sea level.” Which label and reason fit?', ['Fact. The temperature can be measured.', 'Opinion. The writer is judging which temperature is best.'], 0, 'A thermometer and a controlled test could verify the boiling point.'),
    q('“Solar panels are the best-looking power source.” Which label and reason fit?', ['Fact. The panels collect sunlight.', 'Opinion. “Best-looking” expresses a preference.'], 1, 'People can agree on what the panels do and still disagree about how they look.'),
    q('“Earth takes about 365 days to go around the Sun.” Which label and reason fit?', ['Fact. The orbit’s length can be measured.', 'Opinion. The number of days is a matter of taste.'], 0, 'Astronomical observations can verify the length of an orbit.'),
    q('“Python is the easiest and most fun language to learn.” Which label and reason fit?', ['Fact. Python is a programming language.', 'Opinion. What seems easy or fun varies by learner.'], 1, 'The claim expresses a judgment about the experience of learning Python.'),
    q('“The human heart pumps blood around the body.” Which label and reason fit?', ['Fact. The heart’s action can be observed.', 'Opinion. The sentence says how much someone likes the heart.'], 0, 'Medical observations can confirm what the heart does.'),
    q('“Board games are more fun than smartphone games.” Which label and reason fit?', ['Fact. Both kinds of game exist.', 'Opinion. “More fun” depends on the person.'], 1, 'The statement ranks the activities by a personal preference.'),
  ],
  purpose: [
    q('“Please plant a tree at school. Trees can shade our playground.” What is the main purpose?', ['Persuade', 'Inform', 'Entertain', 'Give a recipe'], 0, 'The writer urges the reader to take an action and offers a reason.'),
    q('“A seed needs water and suitable warmth to begin growing.” What is the main purpose?', ['Entertain', 'Persuade', 'Inform', 'Tell a joke'], 2, 'The sentence gives information about seeds.'),
    q('“A tiny dragon sneezed, and all the hats flew off the shelf!” What is the main purpose?', ['Give directions', 'Entertain', 'Persuade readers to buy hats', 'Report a scientific measurement'], 1, 'The imaginary event is written to amuse the reader.'),
  ],
  spellingEarly: [
    q('Which word is spelled correctly?', ['frend', 'friend', 'freind', 'frind'], 1, 'The conventional spelling is friend.'),
    q('Which word is spelled correctly?', ['becaus', 'becose', 'because', 'becauss'], 2, 'The conventional spelling is because.'),
    q('Choose the spelling that completes the sentence: “The dog wagged ___ tail.”', ['its', 'it’s', 'its’', 'itss'], 0, 'Its shows that the tail belongs to the dog; it’s means it is or it has.'),
  ],
  spellingOlder: [
    q('Which word is spelled correctly?', ['definately', 'definitely', 'definitly', 'definatly'], 1, 'The conventional spelling is definitely.'),
    q('Choose the correct word: “The students put ___ notebooks away.”', ['there', 'they’re', 'their', 'thier'], 2, 'Their shows possession; there refers to a place, and they’re means they are.'),
    q('Which word is spelled correctly?', ['accomodate', 'accommodate', 'acommodate', 'accommodatte'], 1, 'Accommodate has two c’s and two m’s.'),
  ],
  synonymsEarly: [
    q('Which word is a synonym for happy?', ['joyful', 'angry', 'sleepy', 'empty'], 0, 'Joyful has a similar meaning to happy.'),
    q('Which word is an antonym for large?', ['huge', 'big', 'small', 'wide'], 2, 'Small is opposite in meaning to large.'),
    q('Which word is closest in meaning to quick?', ['slow', 'rapid', 'quiet', 'late'], 1, 'Rapid means fast or quick.'),
  ],
  synonymsOlder: [
    q('Which word is closest in meaning to abundant?', ['scarce', 'plentiful', 'fragile', 'ancient'], 1, 'Abundant and plentiful both mean available in large amounts.'),
    q('Which word is an antonym for fragile?', ['delicate', 'breakable', 'sturdy', 'thin'], 2, 'Sturdy is the opposite of easily broken.'),
    q('In “The witness gave a brief account,” which word best replaces brief?', ['short', 'angry', 'late', 'unclear'], 0, 'Here brief means short; meaning depends on context.'),
    q('Which word is closest in meaning to courageous?', ['reckless', 'brave', 'careless', 'nervous'], 1, 'Someone courageous is brave, even if they feel afraid.'),
    q('Which word is an antonym for ancient?', ['historic', 'unfamiliar', 'modern', 'sturdy'], 2, 'Ancient describes something very old, while modern describes something recent or current.'),
  ],
  proofreadingEarly: [
    q('Which sentence has correct capitalization and punctuation?', ['we went to the park.', 'We went to the park.', 'We went to the park', 'we went to the park?'], 1, 'Start a sentence with a capital and end this statement with a period.'),
    q('Which sentence is punctuated as a question?', ['Where is my hat.', 'where is my hat?', 'Where is my hat?', 'Where is my hat!'], 2, 'A question starts with a capital and ends with a question mark.'),
    q('Which sentence capitalizes a person’s name correctly?', ['My friend maya can swim.', 'My friend Maya can swim.', 'my friend maya can swim.', 'My Friend maya can swim.'], 1, 'A name starts with a capital letter.'),
  ],
  proofreadingOlder: [
    q('Choose the correctly edited sentence.', ['Last Friday, Maya visited Boston.', 'last Friday, maya visited Boston.', 'Last friday, Maya visited boston.', 'Last Friday Maya visited boston'], 0, 'Capitalize the day and proper names; end the statement with a period.'),
    q('Choose the correctly punctuated sentence.', ['Did you visit the museum.', 'Did you visit the museum?', 'did you visit the museum?', 'Did you visit the museum!'], 1, 'The sentence asks a question, so it ends with a question mark.'),
    q('Which revision fixes the run-on sentence?', ['I read the map we found the park.', 'I read the map, we found the park.', 'I read the map, and we found the park.', 'I read the map and. We found the park.'], 2, 'A comma and coordinating conjunction join the two independent clauses.'),
    q('Which sentence capitalizes the book title correctly?', ['We read Charlotte’s web.', 'We read charlotte’s Web.', 'We read Charlotte’s Web.', 'we read Charlotte’s Web.'], 2, 'Capitalize the start of the sentence and the major words in the book title.'),
  ],
  maps: [
    q('What does a map key or legend explain?', ['The meaning of symbols on the map', 'The age of every building', 'Tomorrow’s weather', 'The author’s favorite place'], 0, 'A key explains the map’s symbols and colors.'),
    q('On a map where north points up, which direction is to the right?', ['West', 'South', 'East', 'North'], 2, 'With north up, east is to the right.'),
    q('A map scale says 1 cm represents 2 km. Two places are 3 cm apart in a straight line. About how far apart are they?', ['1 km', '5 km', '6 km', '12 km'], 2, 'Multiply 3 cm by 2 km per cm to get 6 km.'),
  ],
  mapsEarly: [
    q('What does a map key tell us?', ['What the symbols mean', 'What time it is', 'How to spell every name', 'What will happen tomorrow'], 0, 'The key explains symbols on a map.'),
    q('On a map with north at the top, which direction is to the right?', ['East', 'West', 'North', 'South'], 0, 'With north up, east is right.'),
    q('A map shows a school to the left of a park. Which is to the right of the school?', ['The park', 'The school', 'A mountain', 'The moon'], 0, 'The park is shown to the right of the school.'),
  ],
  historySources: [
    q('Which source could provide a firsthand view of a past event?', ['A letter written by someone who witnessed it', 'A modern summary with no sources', 'A fictional time-travel story', 'A prediction about next year'], 0, 'A witness’s letter is a primary source for that person’s experience, though it can still be incomplete.'),
    q('A photograph shows people outside a shop. What can you tell from that detail alone?', ['People were outside a shop when the image was made.', 'Everyone in town shopped there.', 'The people were all happy.', 'The shop was the oldest in town.'], 0, 'The other answers require additional evidence.'),
    q('Why compare multiple historical sources?', ['To consider different perspectives and check claims', 'To make every source agree', 'To avoid asking who made a source', 'To prove every memory is exact'], 0, 'Sources can differ in perspective, evidence, and reliability.'),
  ],
  civicsEarly: [
    q('Why might a classroom have a rule about taking turns?', ['To help people share fairly', 'To stop everyone from learning', 'To make maps larger', 'To change the weather'], 0, 'Taking turns can help everyone participate.'),
    q('A group disagrees about a game. What is a helpful first step?', ['Listen to each person’s idea', 'Refuse to let anyone speak', 'Hide the equipment', 'Choose without hearing anyone'], 0, 'Listening helps the group understand different needs.'),
    q('Which is a responsibility in a shared classroom?', ['Helping care for shared materials', 'Taking everyone’s supplies home', 'Ignoring agreed rules', 'Keeping others from speaking'], 0, 'Caring for shared materials helps the community.'),
  ],
  civics: [
    q('What is the main purpose of separating powers among branches of government?', ['To divide government responsibilities and provide checks', 'To give one branch unlimited power', 'To eliminate laws', 'To prevent courts from hearing cases'], 0, 'Dividing powers and checks can limit the concentration of authority.'),
    q('In the United States, what does federalism describe?', ['Power shared between national and state governments', 'All power held by one city', 'A system without laws', 'A court’s decision about a single case'], 0, 'Federalism divides and shares governmental power across national and state levels.'),
    q('What is a constitutional amendment?', ['A formal change or addition to a constitution', 'An informal classroom suggestion', 'A map of a state', 'A court’s list of witnesses'], 0, 'An amendment formally changes or adds to a constitution.'),
  ],
  motion: [
    q('A cyclist travels 24 km north in 2 hours. What is the average velocity?', ['12 km/h north', '12 km/h', '48 km/h north', '22 km/h south'], 0, '24 ÷ 2 = 12 km/h, and velocity includes direction.'),
    q('A runner travels 100 m in 10 s. What is the average speed?', ['10 m/s', '1000 m/s', '90 m/s', '0.1 m/s'], 0, 'Average speed is distance divided by time: 100 ÷ 10 = 10 m/s.'),
    q('A train travels at 80 km/h for 3.5 hours. How far does it travel?', ['83.5 km', '280 km', '240 km', '28 km'], 1, 'Distance is speed multiplied by time: 80 × 3.5 = 280 km.'),
    q('A car speeds up from 0 to 20 m/s in 4 s along a straight road. What is its average acceleration?', ['5 m/s²', '16 m/s²', '80 m/s²', '0.2 m/s²'], 0, 'The velocity change divided by time is 20 ÷ 4 = 5 m/s².'),
  ],
  rhyme: [
    q('Which word rhymes with cat?', ['hat', 'dog', 'sun', 'cup'], 0, 'Cat and hat end with the same sound.'),
    q('Which word rhymes with sit?', ['fit', 'sat', 'sun', 'top'], 0, 'Sit and fit end with the same sound.'),
    q('Which word rhymes with pan?', ['can', 'pen', 'pig', 'pot'], 0, 'Pan and can share the ending sound.'),
  ],
  beginningSounds: [
    q('What is the first sound in dog?', ['/d/', '/g/', '/s/', '/m/'], 0, 'Dog begins with the /d/ sound.'),
    q('Which word begins with the same sound as sun?', ['sock', 'moon', 'cat', 'pig'], 0, 'Sun and sock begin with /s/.'),
    q('Which word begins with /b/?', ['ball', 'fish', 'top', 'sun'], 0, 'Ball begins with /b/.'),
  ],
  endingSounds: [
    q('What is the last sound in cat?', ['/t/', '/c/', '/m/', '/p/'], 0, 'Cat ends with /t/.'),
    q('Which word ends with /g/?', ['dog', 'sun', 'hat', 'bed'], 0, 'Dog ends with /g/.'),
    q('Which word ends with the same sound as map?', ['cup', 'cat', 'sun', 'bed'], 0, 'Map and cup both end with /p/.'),
  ],
  syllables: [
    q('How many spoken syllables are in “apple”?', ['2', '1', '3', '4'], 0, 'Ap-ple has two spoken parts.'),
    q('How many spoken syllables are in “banana”?', ['3', '1', '2', '4'], 0, 'Ba-na-na has three spoken parts.'),
    q('How many spoken syllables are in “dog”?', ['1', '2', '3', '4'], 0, 'Dog has one spoken part.'),
  ],
  sequence: [
    q('A seed sprouts, grows leaves, and then flowers. What happens first?', ['It sprouts.', 'It flowers.', 'It grows leaves.', 'It drops a book.'], 0, 'The given sequence begins with sprouting.'),
    q('Mina puts on socks, then shoes, and then goes outside. What happens after she puts on socks?', ['She puts on shoes.', 'She goes outside.', 'She plants a tree.', 'She takes a bath.'], 0, 'The sentence says shoes come next.'),
    q('Which word often signals the last step?', ['Finally', 'First', 'Before', 'Beginning'], 0, 'Finally often introduces the last step.'),
  ],
  storyElements: [
    q('“A fox found a key in the forest.” What is the setting?', ['The forest', 'The fox', 'The key', 'Finding'], 0, 'The setting is where the event happens.'),
    q('“A fox found a key in the forest.” Who is a character?', ['The fox', 'The forest', 'The key', 'The ground'], 0, 'The fox takes part in the story.'),
    q('Lina cannot find her hat, so she looks under the bed and finds it. What is the problem?', ['Lina cannot find her hat.', 'Lina looks under the bed.', 'Lina finds her hat.', 'The bed is blue.'], 0, 'The missing hat is the problem; finding it is the solution.'),
  ],
  causes: [
    q('“Because it rained, the game moved indoors.” What was the cause?', ['It rained.', 'The game moved indoors.', 'The players ate lunch.', 'The sun came out.'], 0, 'Rain explains why the game moved.'),
    q('“The ice melted because it was warm.” What was the effect?', ['The ice melted.', 'It was warm.', 'A cloud appeared.', 'The ice was cold.'], 0, 'The melting is what happened as a result of warmth.'),
    q('Which word often signals a cause?', ['Because', 'Finally', 'Meanwhile', 'Next'], 0, 'Because often introduces a reason or cause.'),
  ],
  commas: [
    q('Which sentence punctuates the list correctly?', ['We packed apples, pears, and grapes.', 'We packed apples pears and grapes.', 'We packed, apples pears and grapes.', 'We packed apples pears, and, grapes.'], 0, 'Commas separate items in this list.'),
    q('Which sentence correctly separates the items?', ['I chose red, blue, and green.', 'I chose red blue and green.', 'I chose, red, blue and, green.', 'I chose red, blue and, green.'], 0, 'Each comma separates list items; the comma before and is a common style.'),
    q('In “We saw a robin, a duck, and a goose,” how many kinds of birds are listed?', ['Three', 'Two', 'Four', 'One'], 0, 'The list contains a robin, a duck, and a goose.'),
  ],
  voice: [
    q('Which sentence uses active voice?', ['The dog chased the ball.', 'The ball was chased by the dog.', 'The ball was thrown.', 'The ball was found.'], 0, 'In active voice, the subject performs the action.'),
    q('Choose an active-voice revision of “The song was sung by Ava.”', ['Ava sang the song.', 'The song was sung.', 'The song is a melody.', 'Ava was sung by the song.'], 0, 'Ava is the doer and becomes the subject.'),
    q('Which sentence is passive?', ['The gate was opened by Leo.', 'Leo opened the gate.', 'Leo walks home.', 'The gate is blue.'], 0, 'The subject receives the action; Leo performs it.'),
  ],
  parallel: [
    q('Which sentence uses parallel verb forms?', ['She runs, swims, and bikes.', 'She runs, swimming, and to bike.', 'She runs, swims, and biking.', 'She running, swim, and bikes.'], 0, 'All three verbs have the same grammatical form.'),
    q('Choose the parallel revision: “He likes drawing, hiking, and to swim.”', ['He likes drawing, hiking, and swimming.', 'He likes drawing, hiking, and swims.', 'He likes draws, hiking, and swimming.', 'He likes drawing, hikes, and to swim.'], 0, 'Drawing, hiking, and swimming have matching forms.'),
    q('Why use parallel structure in a list?', ['It makes related items grammatically consistent.', 'It makes every sentence a question.', 'It removes all verbs.', 'It requires every word to rhyme.'], 0, 'Matching grammatical forms help readers follow related ideas.'),
  ],
  continents: [
    q('Which is a continent?', ['Africa', 'Atlantic Ocean', 'Pacific Ocean', 'Arctic Ocean'], 0, 'Africa is a continent; the others are oceans.'),
    q('Which is an ocean?', ['Pacific', 'Asia', 'Europe', 'Africa'], 0, 'The Pacific is an ocean.'),
    q('Which continent contains the South Pole?', ['Antarctica', 'Europe', 'Africa', 'South America'], 0, 'The South Pole is in Antarctica.'),
  ],
  flag: [
    q('What do the 50 stars on the United States flag represent?', ['The 50 states', 'The 13 original colonies', 'The five oceans', 'The branches of government'], 0, 'Each star represents a state.'),
    q('What do the 13 stripes on the United States flag represent?', ['The original 13 colonies', 'The 50 states', 'The 13 largest cities', 'The oceans'], 0, 'The stripes represent the original 13 colonies.'),
    q('How many stripes are on the United States flag?', ['13', '50', '7', '3'], 0, 'There are 13 stripes.'),
  ],
  saving: [
    q('A book costs $12. You have saved $8. How much more do you need?', ['$4', '$20', '$8', '$2'], 0, '12 minus 8 is 4 dollars.'),
    q('What does saving money mean?', ['Setting some money aside for later', 'Spending all money immediately', 'Making a price tag', 'Borrowing without repayment'], 0, 'Saving means keeping money for a future purpose.'),
    q('You have $10 and choose a $10 game instead of the $10 book you next wanted. What is the opportunity cost?', ['The book given up', 'The game chosen', 'Another $10 added to savings', 'The price label'], 0, 'Opportunity cost is the best alternative given up.'),
  ],
  supplyDemand: [
    q('If demand rises while supply stays the same, what tends to happen to the market price, all else equal?', ['It tends to rise.', 'It must fall to zero.', 'It always stays the same.', 'Supply becomes unlimited.'], 0, 'More buyers competing for the same supply tends to put upward pressure on price.'),
    q('What is demand?', ['The quantities buyers are willing and able to buy at different prices', 'Only the number of sellers', 'A guarantee that everyone gets a ticket', 'The total number of factories'], 0, 'Demand relates desired and affordable quantities to prices.'),
    q('A fixed number of tickets is available and many more people want them. Which factor helps explain higher resale prices?', ['Strong demand relative to supply', 'Unlimited ticket supply', 'No buyers', 'A lower number of interested buyers'], 0, 'When demand is strong relative to fixed supply, buyers may bid prices up.'),
  ],
  reconstruction: [
    q('Which amendment abolished slavery and involuntary servitude, except as punishment for crime after conviction?', ['13th Amendment', '14th Amendment', '15th Amendment', '1st Amendment'], 0, 'The 13th Amendment contains that prohibition and exception.'),
    q('Which amendment includes the Equal Protection Clause?', ['14th Amendment', '13th Amendment', '15th Amendment', '2nd Amendment'], 0, 'The 14th Amendment provides for equal protection of the laws.'),
    q('What did the 15th Amendment prohibit as a basis for denying the right to vote?', ['Race, color, or previous condition of servitude', 'Being under 18', 'Living in a different county', 'Not owning a car'], 0, 'The 15th Amendment prohibits denial on those grounds; discrimination continued through other barriers.'),
  ],
  civilRights: [
    q('What was a goal of the U.S. Civil Rights Movement?', ['Ending racial discrimination and securing equal rights', 'Eliminating public schools', 'Creating the original 13 colonies', 'Ending elections'], 0, 'The movement used many strategies to challenge racial discrimination.'),
    q('What was the Montgomery bus boycott?', ['A sustained protest against racial segregation on buses', 'A campaign to build a railroad', 'A vote to close all schools', 'A war between states'], 0, 'People refused to ride segregated buses as a form of protest.'),
    q('Why compare accounts of a march?', ['Different participants can describe different experiences.', 'One account automatically contains every perspective.', 'Dates never matter.', 'A photograph cannot provide evidence.'], 0, 'Comparing accounts can reveal distinct experiences and missing information.'),
  ],
  algorithm: [
    q('What is an algorithm?', ['An ordered set of steps for a task', 'A kind of battery', 'A picture without instructions', 'A random guess that cannot be checked'], 0, 'An algorithm describes steps to follow.'),
    q('Why test a set of instructions?', ['To find unclear or missing steps', 'To ensure order never matters', 'To remove the goal', 'To guarantee a person reads your mind'], 0, 'Testing shows where a reader may need clearer steps.'),
    q('Which instruction is clearest?', ['Put the cup on the table.', 'Do the thing over there.', 'Make it happen somehow.', 'Use that stuff.'], 0, 'It names both the object and its destination.'),
  ],
  foodWeb: [
    q('In a food web, an arrow from grass to a rabbit usually shows what?', ['Energy moving from grass to rabbit', 'The grass eating the rabbit', 'The rabbit making sunlight', 'The direction of the wind'], 0, 'The arrow points from the food source to the consumer.'),
    q('Which organism is a producer?', ['Grass', 'Rabbit', 'Hawk', 'Fox'], 0, 'Grass makes sugars using light energy.'),
    q('Why can a food web show more than one arrow entering a consumer?', ['The consumer may eat more than one kind of organism.', 'Energy travels only from consumers to plants.', 'All organisms eat the same thing.', 'Arrows show the weather.'], 0, 'A consumer can obtain energy from several food sources.'),
  ],
  dna: [
    q('In DNA, which base pairs with adenine (A)?', ['Thymine (T)', 'Cytosine (C)', 'Guanine (G)', 'Adenine (A)'], 0, 'In DNA, A pairs with T.'),
    q('In DNA, which base pairs with cytosine (C)?', ['Guanine (G)', 'Thymine (T)', 'Adenine (A)', 'Cytosine (C)'], 0, 'In DNA, C pairs with G.'),
    q('What is a gene?', ['A DNA sequence that contributes to a functional product', 'An entire organism', 'A kind of weather', 'A molecule of water'], 0, 'Genes contain information used to make functional RNA or proteins.'),
  ],
  circuit: [
    q('What must a simple circuit have for steady current to flow?', ['A closed conducting path and an energy source', 'A gap in every wire', 'A bulb with no connections', 'Only an open switch'], 0, 'A closed path allows current through the circuit.'),
    q('What does opening a switch in a simple series circuit do?', ['Breaks the path so current stops', 'Creates an extra battery', 'Makes the wire disappear', 'Guarantees a brighter bulb'], 0, 'An open switch interrupts the conducting path.'),
    q('What is electric current?', ['The rate of flow of electric charge', 'The color of a wire', 'The size of a battery case', 'A measure of temperature'], 0, 'Current measures charge passing a point per unit time.'),
  ],
  plants: [
    q('Which plant part usually absorbs water from the soil?', ['Roots', 'Petals', 'Seeds', 'Fruit'], 0, 'Roots take up water and help anchor the plant.'),
    q('Which plant part helps hold leaves up?', ['Stem', 'Root', 'Soil', 'Sun'], 0, 'The stem supports the plant and moves materials within it.'),
    q('Which plant part often captures sunlight?', ['Leaf', 'Rock', 'Soil', 'Pot'], 0, 'Leaves capture light for photosynthesis.'),
  ],
  photosynthesis: [
    q('Which inputs do plants use for photosynthesis?', ['Carbon dioxide, water, and light energy', 'Oxygen and sugar only', 'Soil and moonlight only', 'Oxygen and nitrogen only'], 0, 'Plants use light energy to make sugars from carbon dioxide and water.'),
    q('Which substance is released during photosynthesis?', ['Oxygen', 'Carbon dioxide only', 'Plastic', 'Sand'], 0, 'Oxygen is a product of photosynthesis.'),
    q('What happens to light energy during photosynthesis?', ['Some is stored as chemical energy in sugars', 'It disappears without a trace', 'It turns entirely into soil', 'It prevents plants from making food'], 0, 'The process stores some light energy in chemical bonds.'),
  ],
};

/** Return questions only for an explicit subject and topic; unknown matches stay open-ended. */
export function getAssignmentQuizBank(task, grade, assignment = null) {
  const subject = String(task?.subject || assignment?.subject || '').toLowerCase();
  const text = [task?.title, task?.instructions, assignment?.title, assignment?.path]
    .filter(value => typeof value === 'string')
    .join(' ').replace(/[-_/]+/g, ' ').replace(/[’‘]/g, "'").toLowerCase();
  const gradeText = String(grade ?? '').toLowerCase();
  const number = /(?:grade\s*)?(\d{1,2})/.exec(gradeText);
  const level = /^(?:grade\s*)?k(?:indergarten)?$/.test(gradeText.trim()) ? 0 : number ? Number(number[1]) : null;
  const early = level !== null && level <= 2;
  let key = '';
  if (/language\s*arts|english|reading|writing/.test(subject)) {
    if (/\bfact\s*(?:vs\.?|versus|and|or)\s*opinion\b/.test(text)) key = 'factOpinion';
    else if (/\bauthor'?s?\s+purpose\b|\(pie\)/.test(text)) key = 'purpose';
    else if (/\bsynonyms?\b|\bantonyms?\b/.test(text)) key = early ? 'synonymsEarly' : 'synonymsOlder';
    else if (early && /\b(?:rhyme|rhyming|word family)\b/.test(text)) key = 'rhyme';
    else if (early && /\bbeginning sounds?\b/.test(text)) key = 'beginningSounds';
    else if (early && /\bending sounds?\b/.test(text)) key = 'endingSounds';
    else if (early && /\bsyllable claps?\b/.test(text)) key = 'syllables';
    else if (/\bstory sequence\b|\bsequence cards\b|\bsequence\b.{0,35}\b(?:steps|routine)\b/.test(text)) key = 'sequence';
    else if (early && /\b(?:story map|story characters|setting)\b/.test(text)) key = 'storyElements';
    else if (/\bcause\s*(?:and|&)\s*effect\b/.test(text)) key = 'causes';
    else if (/\bcommas? in a list\b/.test(text)) key = 'commas';
    else if (/\bactive\s*(?:vs\.?|and|versus)\s*passive voice\b/.test(text)) key = 'voice';
    else if (/\bparallel structure\b/.test(text)) key = 'parallel';
    else if (/\bspelling\b/.test(text)) key = level !== null && level <= 5 ? 'spellingEarly' : 'spellingOlder';
    else if (/\bproofread(?:ing)?\b|\bedit(?:ing)?\b.{0,45}\b(?:capitalization|punctuation)\b|\bcapitalization\s*(?:and|&)\s*punctuation\b/.test(text)) key = early ? 'proofreadingEarly' : 'proofreadingOlder';
  } else if (/social\s*studies|history|geography|civics/.test(subject)) {
    if (/\b(?:continents intro|continents and oceans|7 continents|5 oceans|globe spin)\b/.test(text)) key = 'continents';
    else if (/\b(?:american flag|u\.?s\.? flag)\b/.test(text)) key = 'flag';
    else if (/\b(?:money and saving|money & saving)\b/.test(text)) key = 'saving';
    else if (/\bsupply\s*(?:and|&)\s*demand\b/.test(text) && (level === null || level >= 5)) key = 'supplyDemand';
    else if (/\breconstruction (?:era|amendments)\b/.test(text) && (level === null || level >= 6)) key = 'reconstruction';
    else if (/\bcivil rights movement\b/.test(text)) key = 'civilRights';
    else if (/\b(?:map skills|map key|map symbols|compass rose|cardinal directions|community maps|local maps|geographic tools|maps regions)\b/.test(text)) key = early ? 'mapsEarly' : 'maps';
    else if (/\b(?:historical (?:sources|evidence|inquiry)|primary sources?|local history|communities over time)\b/.test(text)) key = 'historySources';
    else if (early && /\b(?:rules|fairness|responsibilities|community membership|classroom community)\b/.test(text)) key = 'civicsEarly';
    else if (level !== null && level >= 6 && /\b(?:federalism|separation of powers|branches of government|constitutional government|constitution federalism|constitutional amendments)\b/.test(text)) key = 'civics';
  } else if (/science|stem|physics/.test(subject)) {
    if (/\balgorithm thinking\b/.test(text) && (level === null || level >= 3)) key = 'algorithm';
    else if (/\becosystem food web\b/.test(text) && (level === null || level >= 3)) key = 'foodWeb';
    else if (/\bdna basics\b/.test(text) && (level === null || level >= 6)) key = 'dna';
    else if (/\bplant parts\b/.test(text) && early) key = 'plants';
    else if (/\belectricity basics\b|\bsimple circuit\b/.test(text) && (level === null || level >= 5)) key = 'circuit';
    else if (/\bphotosynthesis\b/.test(text)) key = 'photosynthesis';
    else if (/\bspeed\b.{0,25}\bvelocity\b.{0,25}\bacceleration\b|\bv\s*=\s*d\s*\/\s*t\b/.test(text) && (level === null || level >= 5)) key = 'motion';
  }
  return key ? banks[key].map(item => ({ ...item, choices: [...item.choices] })) : [];
}
