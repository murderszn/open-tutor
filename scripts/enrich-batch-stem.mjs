import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');

const ASSIGNMENTS = {};

ASSIGNMENTS['curriculum/grade-4/stem/assignments/intro-to-algorithms.md'] = `# 💻 Grade 4 — Step-by-Step Algorithm Card

**Subject:** STEM & Computer Science · **Grade:** 4 · **Time:** 45 minutes  
**Core Reference:** [Intro to Computer Science & Logic](../../../../resources/computer-parts-custom-pc.md)

---

## 🎯 Learning Goal
Learn how computer algorithms use sequences, loops (repetition), and conditional branches (if/then) to solve problems, detect and fix bugs, and design an algorithm card.

---

## 📚 What Is an Algorithm?

An **algorithm** is an exact, step-by-step set of instructions designed to accomplish a specific task. Computers cannot guess or assume anything; every single step must be precise and unambiguous.

### The 3 Core Building Blocks
1. **Sequence:** Steps that run in order from top to bottom (Step 1, Step 2, Step 3).
2. **Loop (Iteration):** Repeating an action a specific number of times (e.g. *Repeat 4 times: Walk forward 1 step*).
3. **Condition (Branching):** Making a decision based on a question (e.g. *IF wall ahead THEN turn right ELSE walk forward*).

---

## ✍️ Questions & Algorithm Challenges

1. **Maze Navigation Challenge:**
   A robot starts at coordinate $(1, 1)$ facing North on a $5 \times 5$ grid. It executes this algorithm:
   \`\`\`text
   1. Move Forward 3 steps
   2. Turn Right 90 degrees
   3. Move Forward 2 steps
   4. Turn Right 90 degrees
   5. Move Forward 1 step
   \`\`\`
   - What $(x, y)$ coordinate does the robot end on?
   - What direction is the robot currently facing?

2. **Debugging Challenge (Find the 2 Bugs):**
   A programmer wrote this algorithm to make breakfast cereal, but it causes a mess:
   \`\`\`text
   Step 1: Pour milk into bowl.
   Step 2: Place bowl on table.
   Step 3: Pour cereal from box.
   Step 4: Eat with a fork.
   \`\`\`
   - Identify the **two logical bugs** in this sequence.
   - Rewrite the 4 steps in the correct, clean order with the right utensil.

3. **Writing a Loop Algorithm:**
   Instead of writing "Walk 1 step" ten times, programmers use a loop.
   Write an algorithm for drawing a **Square** on screen using a "Repeat 4 times" block. (Hint: Specify steps forward and turn angle in degrees).

4. **Conditional Logic (If / Else):**
   Write a 4-step algorithm for a smart traffic light at a pedestrian crosswalk using at least one \`IF / THEN / ELSE\` statement.

5. **Design Your Own Algorithm Card:**
   Create an algorithm card for a real-life task (e.g. brushing teeth, making hot cocoa, or solving a 2-digit addition problem). Your card must include:
   - Input required
   - At least 5 numbered steps
   - At least one loop or condition
   - The final output

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Grid Coordinates:**
   - Starts at $(1, 1)$ facing North.
   - Moves North 3 steps $\rightarrow (1, 4)$.
   - Turns Right $\rightarrow$ facing East.
   - Moves East 2 steps $\rightarrow (3, 4)$.
   - Turns Right $\rightarrow$ facing South.
   - Moves South 1 step $\rightarrow \mathbf{(3, 3)}$.
   - Final direction: **Facing South**.
2. **Debugging:**
   - Bug 1: Pouring milk in Step 1 before placing the bowl on the table causes milk to spill onto the floor. Also, pouring cereal *after* milk often causes milk splash.
   - Bug 2: Step 4 says "Eat with a fork"—cereal and milk require a spoon.
   - Corrected sequence: 1) Place clean bowl on table. 2) Pour cereal into bowl. 3) Pour milk over cereal. 4) Eat with a spoon.
3. **Square Algorithm:**
   \`\`\`text
   Repeat 4 times:
     Move forward 100 pixels
     Turn right 90 degrees
   \`\`\`
4. **Traffic Light Conditional:**
   \`\`\`text
   Step 1: Keep traffic light GREEN for cars.
   Step 2: IF pedestrian button is pressed THEN
             Turn light YELLOW for 4 seconds,
             Turn light RED for cars,
             Turn WALK sign ON for 20 seconds
           ELSE
             Continue showing GREEN for cars.
   \`\`\`
5. **Algorithm Card Rubric:** Includes clear input, sequential numbered steps, at least one conditional or loop, and clear stopping point.

</details>

---

## 📋 Deliverable Checklist
- [ ] Grid coordinate and direction answered for Problem 1.
- [ ] Both bugs identified and rewritten sequence for Problem 2.
- [ ] Loop algorithm for square written in Problem 3.
- [ ] Traffic light conditional logic written in Problem 4.
- [ ] Completed Algorithm Card created for Problem 5.
`;

ASSIGNMENTS['curriculum/grade-7/stem/assignments/intro-to-algorithms.md'] = `# 💻 Grade 7 — Algorithm & Flowchart Design

**Subject:** STEM & Computer Science · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Computer Science Principles & Algorithms](../../../../resources/computer-parts-custom-pc.md)

---

## 🎯 Learning Goal
Design, trace, and evaluate algorithms using standard ANSI flowcharts, pseudocode, and mathematical analysis of linear search versus binary search time complexity.

---

## 📚 Computer Science Concepts

- **Pseudocode:** A plain-language, structured representation of computer code that uses standard programming constructs (\`FOR\`, \`WHILE\`, \`IF / ELSE\`, \`RETURN\`).
- **Flowchart Standard Symbols:**
  - *Oval / Capsule:* Terminator (Start / End).
  - *Rectangle:* Process / Computation (e.g. \`x = x + 1\`).
  - *Diamond:* Decision / Branching (True / False question).
  - *Parallelogram:* Input / Output (e.g. \`Read temperature\`, \`Display message\`).
- **Search Complexity:**
  - **Linear Search ($O(N)$):** Checks every item one by one from index $0$ to $N-1$.
  - **Binary Search ($O(\log_2 N)$):** In a *sorted* list, inspects the midpoint and divides the remaining search space in half each step.

---

## ✍️ Questions & Algorithm Challenges

1. **Binary Search Trace:**
   You have this sorted array of 15 numbers:
   \`[2, 5, 8, 12, 16, 23, 38, 45, 56, 67, 78, 82, 89, 95, 99]\`
   You are searching for the target value **$78$**.
   - Step 1: What is the middle element and its index? Is $78$ greater than or less than this element?
   - Step 2: What is the new sub-array searched? What is the new middle element?
   - Step 3: How many total comparisons did binary search require to find $78$?
   - How many comparisons would linear search have required?

2. **Thermostat Flowchart Design:**
   Draw or construct a text-based flowchart for a smart home thermostat maintaining a target temperature of $70^\circ\text{F}$ with a $2^\circ$ deadband (hysteresis) to prevent short-cycling:
   - If current temp $T < 68^\circ\text{F}$, turn Furnace ON.
   - If current temp $T > 72^\circ\text{F}$, turn AC ON.
   - If $68^\circ\text{F} \le T \le 72^\circ\text{F}$, turn Furnace and AC OFF.
   - Use correct symbols (Terminator, Sensor Input, Decision diamonds, Process boxes).

3. **Pseudocode Algorithm Writing:**
   Write clean pseudocode for finding both the **maximum** number and the **average** of an array of numbers called \`scores\` containing $N$ integers. Use a loop.

4. **Time Complexity Comparison:**
   Fill in the table comparing maximum steps needed in the worst-case scenario:
   | List Size ($N$) | Linear Search ($N$ steps) | Binary Search ($\lceil\log_2 N\rceil$ steps) |
   | :--- | :--- | :--- |
   | 16 items | | |
   | 1,024 items | | |
   | 1,000,000 items | | |
   - Explain why binary search requires the list to be sorted first, while linear search does not.

5. **Sorting & Verification:**
   Explain the difference between a **syntax error** (which prevents an algorithm from running) and a **logic error** (where the algorithm runs but produces incorrect results). Give an example of each in everyday programming.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Binary Search Trace:**
   - Array size $N = 15$. Indices 0 to 14.
   - Step 1: Middle index = $7$, element is **$45$**. Target $78 > 45$, so eliminate lower half (indices 0–7). New range is indices 8–14: \`[56, 67, 78, 82, 89, 95, 99]\`.
   - Step 2: Middle index = $8 + \lfloor(14-8)/2\rfloor = 11$, element is **$82$**. Target $78 < 82$, so eliminate upper half. New range is indices 8–10: \`[56, 67, 78]\`.
   - Step 3: Middle index = $8 + \lfloor(10-8)/2\rfloor = 9$, element is **$67$**. Target $78 > 67$. New range is index 10: \`[78]\`.
   - Step 4: Element at index 10 is **$78$** $\rightarrow$ Match found!
   - Total comparisons: **4 comparisons**.
   - Linear search comparison: $78$ is at index 10 (the 11th item), so linear search requires **11 comparisons**.
2. **Thermostat Logic:**
   - Start $\rightarrow$ Read $T$ from sensor $\rightarrow$ Decision: Is $T < 68$?
     - YES $\rightarrow$ Process: Turn Heater ON, AC OFF $\rightarrow$ Wait 60s $\rightarrow$ Loop back.
     - NO $\rightarrow$ Decision: Is $T > 72$?
       - YES $\rightarrow$ Process: Turn AC ON, Heater OFF $\rightarrow$ Wait 60s $\rightarrow$ Loop back.
       - NO $\rightarrow$ Process: Turn Heater OFF, AC OFF $\rightarrow$ Wait 60s $\rightarrow$ Loop back.
3. **Pseudocode:**
   \`\`\`text
   FUNCTION analyzeScores(scores, N):
       maxVal = scores[0]
       totalSum = 0
       FOR i FROM 0 TO N - 1 DO:
           totalSum = totalSum + scores[i]
           IF scores[i] > maxVal THEN
               maxVal = scores[i]
           END IF
       END FOR
       average = totalSum / N
       RETURN maxVal, average
   END FUNCTION
   \`\`\`
4. **Complexity Table:**
   | List Size ($N$) | Linear Search | Binary Search |
   | :--- | :--- | :--- |
   | 16 items | 16 steps | **4 steps** |
   | 1,024 items | 1,024 steps | **10 steps** |
   | 1,000,000 items | 1,000,000 steps | **20 steps** |
   - Binary search relies on halving the remaining search space based on whether the target is higher or lower than the midpoint. If the list is unsorted, a number could be anywhere, so halving might discard the target.
5. **Errors:**
   - Syntax error: A grammar or spelling mistake in the code (e.g. forgetting a closing parenthesis \`print("hello"\` or typing \`whille\`). The interpreter halts immediately.
   - Logic error: Code is syntactically valid and runs, but the math or logic is flawed (e.g. writing \`average = totalSum * N\` instead of division).

</details>

---

## 📋 Deliverable Checklist
- [ ] Complete binary search step-by-step trace showing indices and values.
- [ ] Flowchart diagram or structured representation for thermostat.
- [ ] Clean pseudocode with loop and variables for max and average.
- [ ] Completed search complexity table.
`;

ASSIGNMENTS['curriculum/grade-4/stem/assignments/ecosystem-habitat-model.md'] = `# 🌿 Learner — Ecosystem Habitat Model (Grade 4 STEM)

**Subject:** STEM & Life Science · **Grade:** 4 · **Time:** 45 minutes  
**Core Reference:** [Ecology & Living Systems Guide](../../../../resources/biology_fundamentals.md)

---

## 🎯 Learning Goal
Identify the biotic (living) and abiotic (non-living) parts of a freshwater pond ecosystem, construct a 4-level food chain tracing solar energy flow, and build an illustrated habitat diorama model.

---

## 📚 Freshwater Pond Ecosystem Case Study

In a healthy freshwater pond, living things survive through interconnected food chains:
- **Sunlight:** The ultimate abiotic energy source powering the entire ecosystem.
- **Producers:** *Phytoplankton* (microscopic algae) and *Cattail plants* convert sunlight, water, and $CO_2$ into chemical energy (sugar) through photosynthesis.
- **Primary Consumers (Herbivores):** *Mayfly nymphs* and *Zooplankton* feed on algae.
- **Secondary Consumers (Carnivores / Omnivores):** *Bluegill sunfish* and *Green frogs* eat insects and nymphs.
- **Tertiary Consumers (Apex Predators):** *Great Blue Heron* and *Largemouth bass* catch fish and frogs.
- **Decomposers:** *Freshwater bacteria* and *Water snails* break down dead leaves and organisms, recycling nutrients back into the pond soil and water.

---

## ✍️ Questions & Exercises

1. **Biotic vs. Abiotic Classification:**
   Sort these 8 items into two groups: **Biotic Factors** and **Abiotic Factors**:
   *Water temperature, Dragonfly nymph, Dissolved oxygen, Mud substrate, Bullfrog, Sunlight, Cattail reeds, Water pH*.

2. **Trace the Energy Chain:**
   Put these 5 organisms in order from energy source to apex predator using arrows ($\rightarrow$):
   *Sunlight, Great Blue Heron, Mayfly nymph, Phytoplankton (algae), Bluegill sunfish*.

3. **Ecosystem Disruption Prediction:**
   Imagine lawn fertilizer washes into the pond after heavy rains, causing an explosion of algae that blocks sunlight from underwater plants, followed by bacteria using up all dissolved oxygen as the algae dies.
   - What happens to the Bluegill fish and mayfly populations when oxygen drops near zero?
   - What is the scientific term for this event? (Hint: *Eutrophication* or *Algal Bloom*).

4. **Producer vs. Consumer:**
   Why can an ecosystem have thousands of producer plants and algae, but only a few dozen large herons or bass? Where does the extra energy go?

5. **Habitat Model Design:**
   Sketch or create a labeled physical diorama or digital diagram of a pond habitat. Your model must show:
   - At least 2 abiotic factors labeled.
   - At least 1 producer, 1 herbivore, 1 carnivore, and 1 decomposer.
   - Arrows pointing in the direction of energy flow (from food $\rightarrow$ eater).

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Classification:**
   - *Biotic (Living / Organic):* Dragonfly nymph, Bullfrog, Cattail reeds, Water snails.
   - *Abiotic (Non-living / Physical):* Water temperature, Dissolved oxygen, Mud substrate, Sunlight.
2. **Food Chain:**
   $$\text{Sunlight} \longrightarrow \text{Phytoplankton (Producer)} \longrightarrow \text{Mayfly nymph (Primary Consumer)} \longrightarrow \text{Bluegill sunfish (Secondary Consumer)} \longrightarrow \text{Great Blue Heron (Apex Predator)}$$
3. **Ecosystem Disruption:**
   - When oxygen drops (hypoxia), bluegill fish and mayfly nymphs suffocate because they cannot breathe through their gills. Many die or are forced to flee.
   - This process is called an **algal bloom** leading to **eutrophication** and "dead zones."
4. **Energy Pyramid:** Organisms use about 90% of the energy they consume to live, move, swim, and produce body heat. Only about **10%** of the energy is stored as body mass to be passed on to the next creature. Therefore, high-level predators require massive amounts of plant energy at the base of the pyramid.
5. **Model Rubric:** Clearly labeled producers, consumers, decomposers, and abiotic elements with accurate energy arrows.

</details>

---

## 📋 Deliverable Checklist
- [ ] Sorted list of biotic and abiotic factors.
- [ ] 5-step energy food chain written with arrows.
- [ ] Disruption explanation answering oxygen depletion.
- [ ] Completed labeled habitat diorama or drawing.
`;

ASSIGNMENTS['curriculum/grade-7/stem/assignments/ecosystems-energy-flow.md'] = `# 🌿 Learner — Ecosystems & Energy Flow (Grade 7 STEM)

**Subject:** STEM & Environmental Science · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Ecological Systems & Thermodynamics](../../../../resources/biology_fundamentals.md)

---

## 🎯 Learning Goal
Apply the First and Second Laws of Thermodynamics to ecological pyramids, calculate energy loss across trophic levels using the 10% rule, and model trophic cascades caused by keystone species.

---

## 📊 Energy Transfer in a Temperate Forest Ecosystem

| Trophic Level | Organism Role | Example Organisms | Available Energy (Joules) | Biomass ($g/m^2$) |
| :--- | :--- | :--- | :--- | :--- |
| **Level 1** | Primary Producers (Autotrophs) | Oak trees, ferns, shrubs | $1,000,000\text{ J}$ | $800\text{ g/m}^2$ |
| **Level 2** | Primary Consumers (Herbivores) | White-tailed deer, caterpillars, mice | $100,000\text{ J}$ | $80\text{ g/m}^2$ |
| **Level 3** | Secondary Consumers (Carnivores) | Red foxes, songbirds, garter snakes | $10,000\text{ J}$ | $8\text{ g/m}^2$ |
| **Level 4** | Tertiary / Apex Predators | Gray wolves, Red-tailed hawks | $1,000\text{ J}$ | $0.8\text{ g/m}^2$ |

---

## ✍️ Questions & Calculations

1. **Thermodynamic Energy Loss Calculation:**
   According to the 10% Rule (Lindeman's Efficiency), only approximately **$10\%$** of the energy at any trophic level is converted into new biomass for the next level.
   - Look at the table above. What percentage of energy is lost between Level 1 and Level 2?
   - State the Second Law of Thermodynamics and explain what happens to the remaining $90\%$ of energy (mention metabolic cellular respiration, movement, and waste heat).

2. **Biomass Calculations:**
   Suppose an apex predator (a wolf) requires $3,000\text{ kcal}$ of food energy per day to survive.
   - Using the 10% rule, how many kcal of primary consumer biomass (deer) must be consumed to provide this?
   - How many kcal of producer plant matter were originally needed to generate that deer biomass? Show your calculation steps.

3. **Bioaccumulation vs. Biomagnification:**
   Contrast these two critical environmental toxicology terms:
   - **Bioaccumulation:** How a toxin builds up inside a single organism over its lifetime.
   - **Biomagnification:** How non-biodegradable toxins (like mercury or DDT) increase in concentration at higher trophic levels.
   - If pond water contains $0.000005\text{ ppm}$ of a fat-soluble chemical, explain why a hawk at trophic level 4 could end up with $25.0\text{ ppm}$ in its fatty tissues.

4. **Keystone Species & Trophic Cascades:**
   Read about the reintroduction of gray wolves to Yellowstone National Park in 1995:
   - Wolves preyed on elk herds.
   - Elk stopped grazing down riverside willow and aspen saplings.
   - Tree growth returned along rivers.
   - Beaver populations rebounded, building dams that created wetlands for songbirds, fish, and otters.
   - Explain how a top predator can dramatically reshape the physical landscape and riverbanks of an entire ecosystem.

5. **Ecological Energy Pyramid Diagram:**
   Construct a labeled energy pyramid diagram representing the forest ecosystem above:
   - Label each trophic level with name, organisms, and energy in Joules ($J$).
   - Draw heat loss arrows exiting each level to represent metabolic entropy.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **10% Rule & Thermodynamics:**
   - Energy lost = $\frac{1,000,000 - 100,000}{1,000,000} \times 100\% = \mathbf{90\%}$.
   - The Second Law of Thermodynamics states that in any energy transfer, entropy increases and some useful energy is dispersed as low-grade heat. Herbivores burn most food calories for basal metabolism, running, pumping blood, and maintaining body temperature ($37^\circ\text{C}$); unabsorbed matter is lost as feces. Only 10% forms new muscle or bone tissue.
2. **Biomass Trophic Math:**
   - Wolf requirement: $3,000\text{ kcal/day}$.
   - At Level 3 $\rightarrow$ Level 4 transition ($10\%$ efficiency): Deer biomass needed = $3,000 \times 10 = \mathbf{30,000\text{ kcal/day}}$.
   - At Level 1 $\rightarrow$ Level 2 transition: Producer plant biomass required = $30,000 \times 10 = \mathbf{300,000\text{ kcal/day}}$ of vegetation!
3. **Toxicology:** Fat-soluble toxins cannot be broken down or excreted in urine. When zooplankton eat thousands of contaminated algae cells, the toxin concentrates. When small fish eat thousands of zooplankton, it concentrates further. By the time an apex hawk eats fish, the toxin concentration has magnified millions of times ($0.000005\text{ ppm} \rightarrow 25\text{ ppm}$), causing reproductive failure such as fragile eggshells.
4. **Trophic Cascade:** Wolves reduced overbrowsing by elk along vulnerable river channels. Stabilized willow root systems prevented bank erosion, narrowing river channels and slowing water flow. This allowed beavers to build dams, creating cold water habitats that increased biodiversity.
5. **Pyramid Diagram:** Scaled stacked tiers showing $1,000,000\text{ J} \rightarrow 100,000\text{ J} \rightarrow 10,000\text{ J} \rightarrow 1,000\text{ J}$ with radiant heat arrows at each tier.

</details>

---

## 📋 Deliverable Checklist
- [ ] Calculations for Question 1 and Question 2 with math steps.
- [ ] Clear distinction between bioaccumulation and biomagnification in Question 3.
- [ ] 150-word trophic cascade case study summary for Question 4.
- [ ] Drawn or formatted energy pyramid diagram.
`;

ASSIGNMENTS['curriculum/grade-7/stem/assignments/earth-systems-data-story.md'] = `# 🌍 Learner — Earth Systems Data Story (Grade 7 STEM)

**Subject:** STEM & Earth Science · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Earth Systems & Climate Dynamics](../../../../resources/earth_space_science_fundamentals.md)

---

## 🎯 Learning Goal
Analyze interactions across Earth's four spheres (Atmosphere, Hydrosphere, Geosphere, and Biosphere), calculate Arctic sea ice extent trends, and write an evidence-based data story describing feedback loops.

---

## 📊 Arctic Sea Ice Minimum Extent Dataset (September Records)

*Data Source: National Snow and Ice Data Center (NSIDC)*

| Year | September Ice Extent (Million $\text{km}^2$) | Average Arctic Surface Temp ($^\circ\text{C}$) | Ocean Surface Albedo ($\%$) |
| :--- | :--- | :--- | :--- |
| **1980** | 7.67 | $-1.2$ | $65\%$ |
| **1990** | 6.24 | $-0.8$ | $60\%$ |
| **2000** | 6.32 | $-0.5$ | $58\%$ |
| **2010** | 4.87 | $+0.4$ | $46\%$ |
| **2020** | 3.92 | $+1.3$ | $38\%$ |
| **2024** | 4.28 | $+1.1$ | $41\%$ |

---

## ✍️ Questions & Data Analysis

1. **Rate of Ice Loss Calculation:**
   - Calculate the change in sea ice extent from **1980** ($7.67\text{ million km}^2$) to **2020** ($3.92\text{ million km}^2$).
   - Over that 40-year period, what was the average loss rate in **million $\text{km}^2$ per decade**?

2. **The Ice-Albedo Positive Feedback Loop:**
   - Define **albedo** (the percentage of solar radiation reflected by a surface).
   - Fresh sea ice has an albedo of $\approx 60\text{–}85\%$, while open ocean water has an albedo of only $\approx 7\text{–}10\%$.
   - Using the four spheres (Atmosphere $\rightarrow$ Hydrosphere $\rightarrow$ Biosphere), construct a step-by-step diagram or flow showing why melting ice causes even faster melting:
     $$\text{Warmer air} \longrightarrow \text{Ice melts} \longrightarrow \text{Darker ocean exposed} \longrightarrow \text{?} \longrightarrow \text{?}$$

3. **Biosphere Impacts:**
   How does a reduction in sea ice extent directly impact:
   - A) Marine microorganisms (algae living on the underside of pack ice).
   - B) Arctic apex predators (polar bears requiring pack ice platforms to hunt ringed seals).
   - C) Coastal human communities (loss of sea ice buffers leading to storm surge erosion of permafrost shorelines).

4. **Ocean-Atmosphere Coupling (Jet Stream):**
   The jet stream is powered by the temperature difference between the cold Arctic and warm mid-latitudes.
   - When the Arctic warms faster than the rest of the planet ("Arctic Amplification"), what happens to that temperature gradient?
   - How does a slower, wavier jet stream lead to prolonged heatwaves and stagnant winter storms in North America and Europe?

5. **The 250-Word Earth Systems Data Story:**
   Synthesize your findings into a mini-essay. Your story must cite at least two data points from the table above and explain how an initial change in the **atmosphere** ripples through the **hydrosphere**, alters the **geosphere**, and affects the **biosphere**.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Ice Loss Calculations:**
   - Total loss: $7.67 - 3.92 = \mathbf{3.75\text{ million km}^2}$.
   - Percentage loss: $\frac{3.75}{7.67} \times 100\% \approx \mathbf{48.9\%}$ (nearly half the summer ice lost).
   - Rate per decade (4 decades): $\frac{3.75}{4} = \mathbf{0.9375\text{ million km}^2\text{ per decade}}$.
2. **Ice-Albedo Feedback:**
   - Albedo is reflectivity. Ice reflects up to 85% of solar radiation directly back into space.
   - Dark open ocean absorbs 90%+ of solar radiation, converting light into thermal heat.
   - Sequence: Warmer atmosphere melts reflective white ice $\rightarrow$ exposes dark ocean water $\rightarrow$ open ocean absorbs significantly more solar heat $\rightarrow$ water temperature rises $\rightarrow$ warmer water melts more ice from below $\rightarrow$ positive feedback continues.
3. **Biosphere Consequences:**
   - Microorganisms: Loss of ice-edge algae disrupts the primary food web base for krill, cod, and whales.
   - Polar Bears: Bears face longer fasting seasons stranded on land, causing declining cub survival and body mass.
   - Indigenous Communities: Without protective shore-fast ice dampening autumn waves, intense storms rapidly erode thawed permafrost cliffs, forcing entire villages to relocate inland.
4. **Jet Stream:** A reduced equator-to-pole temperature gradient weakens the atmospheric pressure gradient force, causing the polar jet stream to slow down and develop high-amplitude, meandering "Rossby waves." These loops stall weather patterns in place, resulting in persistent heat domes in summer and deep polar vortex dips in winter.
5. **Data Story Rubric:** Effectively links greenhouse warming (Atmosphere) to sea ice loss (Hydrosphere), permafrost erosion (Geosphere), and species survival (Biosphere) citing 1980 vs 2020 statistics.

</details>

---

## 📋 Deliverable Checklist
- [ ] Sea ice loss math and decade rate calculated with units.
- [ ] Complete causal chain for the ice-albedo positive feedback loop.
- [ ] 3-part biosphere impact analysis.
- [ ] 250-word integrated Earth Systems Data Story.
`;

ASSIGNMENTS['curriculum/grade-7/stem/assignments/forces-and-motion-design.md'] = `# 🏎️ Learner — Forces & Motion Design Lab (Grade 7 STEM)

**Subject:** STEM & Physical Science · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Physics & Classical Mechanics Fundamentals](../../../../resources/physical_science_chemistry_fundamentals.md)

---

## 🎯 Learning Goal
Apply Newton's Three Laws of Motion, kinetic energy ($KE = \frac{1}{2}mv^2$), and the Impulse-Momentum theorem ($J = F\Delta t = \Delta p$) to design an engineering crumple zone that minimizes impact force during a collision.

---

## 📚 Physics Concepts

- **Newton's First Law (Inertia):** An object in motion continues at constant velocity unless acted upon by an unbalanced net external force.
- **Newton's Second Law:** Force equals mass times acceleration:
  $$F = ma = m\frac{\Delta v}{\Delta t}$$
- **Newton's Third Law:** When body A exerts a force on body B, body B exerts an equal and opposite force on body A.
- **Impulse-Momentum Theorem:**
  $$\text{Impulse } J = F_{avg} \cdot \Delta t = m(v_f - v_i) = \Delta p$$
  *Key Takeaway: To reduce peak impact force ($F_{avg}$), you must increase the collision duration ($\Delta t$).*

---

## 📊 Crash Test Data Table: Vehicle Impact at $20\text{ m/s}$ ($45\text{ mph}$)

*Vehicle mass $m = 1,500\text{ kg}$; initial velocity $v_i = 20\text{ m/s}$; final velocity $v_f = 0\text{ m/s}$.*

| Barrier Type | Stopping Distance ($d$) | Impact Duration ($\Delta t$) | Average Deceleration ($a$) | Average Impact Force ($F_{avg}$) | Impact Force in G's ($a / 9.8$) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Rigid Concrete Wall** | $0.10\text{ m}$ ($10\text{ cm}$) | $0.010\text{ s}$ ($10\text{ ms}$) | $-2,000\text{ m/s}^2$ | **$3,000,000\text{ N}$** | $204\text{ G}$ (Fatal) |
| **Standard Steel Bumper**| $0.40\text{ m}$ ($40\text{ cm}$) | $0.040\text{ s}$ ($40\text{ ms}$) | $-500\text{ m/s}^2$ | **$750,000\text{ N}$** | $51\text{ G}$ (Severe) |
| **Engineered Crumple Zone**| $1.00\text{ m}$ ($100\text{ cm}$) | $0.100\text{ s}$ ($100\text{ ms}$) | $-200\text{ m/s}^2$ | **$300,000\text{ N}$** | $20.4\text{ G}$ (Survivable) |
| **Crumple Zone + Airbag** | $1.40\text{ m}$ | $0.140\text{ s}$ ($140\text{ ms}$) | $-143\text{ m/s}^2$ | **$214,000\text{ N}$** | $14.6\text{ G}$ (Minor Injury) |

---

## ✍️ Questions & Calculations

1. **Initial Kinetic Energy ($KE$):**
   Calculate the kinetic energy of the $1,500\text{ kg}$ car traveling at $20\text{ m/s}$ before impact:
   $$KE = \frac{1}{2} m v^2$$
   Express your answer in Joules ($J$) and kilojoules ($kJ$).

2. **Impact Force Comparison:**
   - Look at the table above. How many times greater is the impact force of hitting a rigid concrete wall ($3,000,000\text{ N}$) compared to hitting a barrier with an engineered crumple zone ($300,000\text{ N}$)?
   - Explain how increasing stopping time ($\Delta t$) from $0.01\text{ s}$ to $0.10\text{ s}$ accomplishes this, even though the car's initial momentum was identical in both crashes.

3. **Inertia & Passenger Restraints:**
   Use **Newton's First Law** to explain what happens to an unbelted passenger when the car rapidly decelerates from $20\text{ m/s}$ to $0\text{ m/s}$ in $0.04\text{ s}$. Why does the passenger continue flying forward?

4. **Action-Reaction Forces:**
   According to **Newton's Third Law**, when a car collides with a barrier with $300,000\text{ N}$ of force:
   - What force does the barrier exert back on the car?
   - In what direction?

5. **Engineering Design Challenge (Egg Crash / Bumper Lab):**
   Design a crumple zone for an egg passenger car rolling down a 1-meter ramp into a wall:
   - Sketch your design with labeled materials (cardboard accordion ribs, bubble wrap, cotton, rubber bands).
   - Identify the component responsible for **increasing impact time ($\Delta t$)**.
   - Identify how your passenger cabin remains rigid while the front crumple zone deforms.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Kinetic Energy:**
   $$KE = \frac{1}{2} (1500) (20)^2 = \frac{1}{2} (1500) (400) = \mathbf{300,000\text{ Joules}} = \mathbf{300\text{ kJ}}$$
   All 300 kJ of kinetic energy must be dissipated through metal deformation, friction, and heat during the collision.
2. **Force & Impulse:**
   - $\frac{3,000,000}{300,000} = \mathbf{10\times\text{ greater force}}$.
   - Since impulse $\Delta p = F \cdot \Delta t$ is constant ($1500 \times 20 = 30,000\text{ kg}\cdot\text{m/s}$), force is inversely proportional to time: $F = \frac{\Delta p}{\Delta t}$. Multiplying the collision duration by 10 divides the average force on the occupants by 10!
3. **Inertia:** Newton's First Law states that an object in motion maintains its velocity unless an external force acts on it. When the brakes or barrier stop the car, no force is yet acting on an unbelted passenger. The passenger continues traveling forward at $20\text{ m/s}$ ($45\text{ mph}$) until striking the dashboard or windshield. Seatbelts apply the necessary restraining force over the same deceleration distance as the car.
4. **Third Law:** The barrier exerts exactly **$300,000\text{ N}$** of force in the **opposite direction** (backward against the front of the vehicle).
5. **Design Rubric:** Clear passenger cell that resists deformation, accordion/crush structure in front that collapses smoothly to absorb energy over distance, and labeled shock-absorbing materials.

</details>

---

## 📋 Deliverable Checklist
- [ ] Kinetic energy calculation shown with correct units ($J$ and $kJ$).
- [ ] Impact force comparison and impulse theorem explanation.
- [ ] Explanation of passenger inertia using Newton's First Law.
- [ ] Labeled crumple zone sketch with deform zone vs rigid safety cell.
`;

ASSIGNMENTS['curriculum/grade-4/stem/assignments/weather-observer-journal.md'] = `# 🌤️ Learner — Weather Observer Journal (Grade 4 STEM)

**Subject:** STEM & Earth Science · **Grade:** 4 · **Time:** 45 minutes  
**Core Reference:** [Meteorology & Atmospheric Systems](../../../../resources/earth_space_science_fundamentals.md)

---

## 🎯 Learning Goal
Record and interpret atmospheric weather variables (temperature, barometric pressure, wind direction, humidity, and cloud types), detect passing weather fronts, and formulate a 24-hour weather prediction.

---

## 📚 Weather Variables & Cloud Identification Guide

Meteorologists track five key variables:
1. **Temperature ($^\circ\text{F}$ or $^\circ\text{C}$):** Measure of heat energy in the air.
2. **Barometric Pressure ($\text{inHg}$ or $\text{hPa}$):** Weight of the air above. Rising pressure indicates clear, calm weather; falling pressure indicates approaching storms or rain.
3. **Wind Direction & Speed:** Wind is named after the direction it blows *from* (e.g. a North wind blows from the cold North toward the South).
4. **Precipitation:** Rain, snow, sleet, or hail measured in inches.
5. **Cloud Types:**
   - **Cirrus:** High, thin, feathery ice clouds; often signals fair weather or a warm front arriving in 24–48 hours.
   - **Cumulus:** Fluffy, white cotton balls with flat bases; indicates sunny fair weather.
   - **Stratus:** Low, gray, flat layer covering the whole sky like a blanket; produces steady light drizzle or fog.
   - **Cumulonimbus:** Towering anvil-shaped storm clouds; produces heavy downpours, thunder, and lightning.

---

## 📊 Sample 5-Day Weather Observation Log

| Day | Time | High Temp | Low Temp | Barometric Pressure | Wind Direction & Speed | Clouds Observed | Precipitation |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mon** | 2:00 PM | $72^\circ\text{F}$ | $52^\circ\text{F}$ | $30.12\text{ inHg}$ (High) | SW at $5\text{ mph}$ | Cirrus clouds high in sky | $0.0\text{ in}$ |
| **Tue** | 2:00 PM | $75^\circ\text{F}$ | $58^\circ\text{F}$ | $29.85\text{ inHg}$ (Falling) | S at $12\text{ mph}$ | Cumulus clouds building up | $0.0\text{ in}$ |
| **Wed** | 2:00 PM | $64^\circ\text{F}$ | $48^\circ\text{F}$ | $29.42\text{ inHg}$ (Low) | NW at $22\text{ mph}$ | Cumulonimbus storm clouds | $1.25\text{ in}$ (Thunderstorms) |
| **Thu** | 2:00 PM | $55^\circ\text{F}$ | $38^\circ\text{F}$ | $30.08\text{ inHg}$ (Rising) | NW at $10\text{ mph}$ | Stratus clearing to sunny | $0.10\text{ in}$ (Morning drizzle) |
| **Fri** | 2:00 PM | $58^\circ\text{F}$ | $36^\circ\text{F}$ | $30.25\text{ inHg}$ (High) | N at $4\text{ mph}$ | Clear blue sky | $0.0\text{ in}$ |

---

## ✍️ Questions & Exercises

1. **Weather Front Detective:**
   Look closely at **Tuesday into Wednesday**:
   - What happened to the barometric pressure between Tuesday and Wednesday?
   - What happened to the temperature and wind direction?
   - Did a **Cold Front** or a **Warm Front** pass through on Wednesday? Explain your evidence.

2. **Cloud Classification:**
   Match each sky condition to the correct cloud type:
   - A) Dark, towering cloud with thunder and sudden heavy downpour.
   - B) High, wispy horse-tail curls made of ice crystals.
   - C) Low gray sheet that blocks the sun and causes morning mist.

3. **Weekly Averages:**
   Calculate the **average daily high temperature** for the 5-day week:
   $$(72 + 75 + 64 + 55 + 58) \div 5 = \text{?}$$

4. **Wind & Air Pressure Principles:**
   Air always flows from areas of **High Pressure** toward areas of **Low Pressure**.
   - Why was the wind blowing fastest ($22\text{ mph}$) on Wednesday when the pressure dropped to $29.42\text{ inHg}$?

5. **Your 3-Day Backyard Weather Log:**
   Step outside for 3 days (or check your local weather app) at the same time each day:
   - Record: Date, Time, Temperature, Cloud Type, Wind (Calm/Breezy/Windy), and Precipitation.
   - Write a 2-sentence prediction for Day 4 based on whether your air pressure is rising or falling.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Front Detective:**
   - Pressure dropped sharply from $29.85$ to $29.42\text{ inHg}$.
   - Temperature dropped by $11^\circ\text{F}$ ($75^\circ \rightarrow 64^\circ\text{F}$) and continued dropping to $55^\circ\text{F}$ on Thursday.
   - Wind shifted dramatically from the warm South ($S$) to the cold North-West ($NW$).
   - This was a **Cold Front**! Cold dense air shoved under warm moist air, triggering rapid pressure drops, heavy thunderstorms, and ushering in cold, crisp air from the north.
2. **Cloud Matching:**
   - A $\rightarrow$ Cumulonimbus
   - B $\rightarrow$ Cirrus
   - C $\rightarrow$ Stratus
3. **Average Temperature Math:**
   $$72 + 75 + 64 + 55 + 58 = 324$$
   $$324 \div 5 = \mathbf{64.8^\circ\text{F}}$$
4. **Wind & Pressure:** Fast winds are caused by a steep "pressure gradient." When low pressure drops quickly during a storm, surrounding high-pressure air rushes in rapidly to fill the void, creating strong winds and gusts.
5. **Log Rubric:** Accurately completed 3-day log with temperatures, identified cloud types, and an evidence-based prediction for Day 4.

</details>

---

## 📋 Deliverable Checklist
- [ ] Cold front evidence identified from the data table.
- [ ] Cloud types matched to descriptions.
- [ ] Average temperature math calculation shown.
- [ ] 3-day student weather log recorded with Day 4 prediction.
`;

async function main() {
  for (const [relPath, content] of Object.entries(ASSIGNMENTS)) {
    const fullPath = path.resolve(repoRoot, relPath);
    await writeFile(fullPath, content.trim() + '\n', 'utf8');
    console.log(`✓ Enriched STEM: ${relPath} (${content.split(/\s+/).filter(Boolean).length} words)`);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
