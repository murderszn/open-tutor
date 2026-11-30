import fs from 'node:fs';
import path from 'node:path';

const mathAssignments = [
  {
    filePath: 'curriculum/grade-4/math/assignments/data-story-mini-lab.md',
    content: `# Data Story Mini Lab (Grade 4)

## Overview & Mathematical Goals
In this mini-lab, you will become a data scientist investigating weekly book checkout patterns in the school library. You will analyze numerical data, compute summary values (minimum, maximum, range), create a clear bar representation, and write a data story explaining what the numbers prove.

**Key Concepts**:
- **Data Point**: A single recorded measurement or count.
- **Minimum**: The lowest value in a dataset.
- **Maximum**: The highest value in a dataset.
- **Range**: The spread of the data, calculated as: $\\text{Range} = \\text{Maximum} - \\text{Minimum}$.

---

## Dataset: 4th Grade Weekly Library Book Checkouts
The school librarian tracked the number of books checked out by Mrs. Taylor's 4th-grade class each day over two weeks (10 school days):

| School Day | Books Checked Out | Day Type |
|---|---|---|
| Day 1 (Mon) | 14 | Regular Day |
| Day 2 (Tue) | 22 | Library Visit Day |
| Day 3 (Wed) | 8 | Assembly Schedule |
| Day 4 (Thu) | 19 | Regular Day |
| Day 5 (Fri) | 26 | Free Reading Friday |
| Day 6 (Mon) | 12 | Regular Day |
| Day 7 (Tue) | 25 | Library Visit Day |
| Day 8 (Wed) | 10 | Midweek Study |
| Day 9 (Thu) | 17 | Regular Day |
| Day 10 (Fri) | 27 | Book Fair Preview |

---

## Part 1: Data Calculation & Analysis Questions
Answer the following questions using the checkout data above:

1. **Order the Dataset**: List all 10 values in order from least to greatest.
2. **Find the Extremes**:
   - What is the **minimum** number of books checked out on any day?
   - What is the **maximum** number of books checked out on any day?
3. **Calculate the Range**: Show your subtraction equation to determine the range across all 10 days.
4. **Compare Day Categories**:
   - Calculate the total books checked out on the two Library Visit Days (Day 2 and Day 7).
   - Calculate the total books checked out on the two Regular Mondays (Day 1 and Day 6).
   - How many more books were checked out on Library Visit Days than on Mondays?
5. **Analyze Averages (Benchmark)**:
   - Calculate the total number of books checked out across all 10 days.
   - If there were 10 days, what was the average (mean) checkouts per day?

---

## Part 2: Visual Representation (Bar Graph Sketch)
Create a horizontal or vertical bar graph on grid paper or using ASCII characters.
- Label the horizontal axis with Days 1 through 10.
- Label the vertical axis with increments of 5 books (0, 5, 10, 15, 20, 25, 30).
- Draw bars accurately representing each day's count.

---

## Part 3: Written Data Story
Write a 4-6 sentence narrative paragraph explaining the patterns in the data:
- Which days showed peak activity and why do you think that occurred?
- What was the quietest checkout day?
- What recommendation would you give the librarian for which day to schedule student book helpers?

---

## Self-Check Answer Key & Exemplars

### Part 1 Answers
1. **Ordered Values**: 8, 10, 12, 14, 17, 19, 22, 25, 26, 27
2. **Extremes**:
   - Minimum: **8 books** (Day 3)
   - Maximum: **27 books** (Day 10)
3. **Range**:
   - $\\text{Range} = 27 - 8 = \\mathbf{19\\text{ books}}$.
4. **Day Categories**:
   - Library Visit Days: $22 + 25 = \\mathbf{47\\text{ books}}$.
   - Mondays: $14 + 12 = \\mathbf{26\\text{ books}}$.
   - Difference: $47 - 26 = \\mathbf{21\\text{ more books}}$.
5. **Total and Mean**:
   - Sum: $14 + 22 + 8 + 19 + 26 + 12 + 25 + 10 + 17 + 27 = \\mathbf{180\\text{ books}}$.
   - Average per day: $180 \\div 10 = \\mathbf{18\\text{ books/day}}$.

### Part 3 Exemplar Data Story
> "Over the two-week observation period, 4th-grade student book checkouts totaled 180 books, with a daily average of 18 books per day. Checkouts peaked on Fridays (26 and 27 books) and scheduled Tuesday Library Visit days (22 and 25 books). In contrast, Wednesdays saw the lowest volume, dropping to a low of 8 books during the school assembly. The data demonstrates that scheduled library visits and weekend prep days drive student reading enthusiasm. Therefore, the librarian should schedule student helpers primarily on Tuesdays and Fridays when checkout volume is more than double the midweek rate."

---

## Deliverables Checklist
- [ ] Completed Part 1 questions with step-by-step arithmetic shown.
- [ ] Completed Part 2 bar graph with axes labels and consistent scale.
- [ ] Completed Part 3 written data story with at least 4 descriptive sentences citing specific numbers.
`
  },
  {
    filePath: 'curriculum/grade-7/math/assignments/data-story-mini-lab.md',
    content: `# Data Story Mini Lab: Statistical Measures & Outliers (Grade 7)

## Overview & Mathematical Goals
In this investigation, you will explore statistical distributions, measures of center (mean, median), measures of variation (range, interquartile range / IQR), and the impact of extreme outliers. You will evaluate municipal bike-share station usage during an autumn commuting study.

**Core Standards**: CCSS.MATH.CONTENT.7.SP.B.3, 7.SP.B.4

---

## Dataset: Daily Bike-Share Rentals at Station #42
A city transit department recorded the number of bicycles checked out at Station #42 (Downtown Plaza) over 12 consecutive weekdays:

$$\\text{Rentals}: 45,\\; 52,\\; 48,\\; 56,\\; 50,\\; 118,\\; 47,\\; 53,\\; 49,\\; 51,\\; 54,\\; 46$$

*Context Note: Day 6 (118 checkouts) coincided with the annual City Marathon and transit detour.*

---

## Part 1: Five-Number Summary & Measures of Center
Calculate the following metrics for the full 12-day dataset:

1. **Sort the Data**: Arrange all 12 values in ascending order.
2. **Mean**: Compute the arithmetic mean of all 12 days (round to one decimal place).
3. **Median ($Q_2$)**: Identify the median rental count.
4. **Quartiles**:
   - Find the First Quartile ($Q_1$, median of the lower half).
   - Find the Third Quartile ($Q_3$, median of the upper half).
5. **Interquartile Range (IQR)**: Calculate $\\text{IQR} = Q_3 - Q_1$.
6. **Outlier Test**: A data point is a mathematical outlier if it is greater than $Q_3 + (1.5 \\times \\text{IQR})$. Test whether 118 meets this mathematical definition.

---

## Part 2: Sensitivity Analysis (Removing the Outlier)
Recalculate the statistics **excluding** the marathon outlier (118):
7. New sample size: $n = 11$.
8. Compute the new **mean** without 118.
9. Compute the new **median** without 118.
10. Which measure of center shifted more when the outlier was removed: the mean or the median? Explain why mathematically.

---

## Part 3: Executive Transit Brief
Draft an 80-120 word briefing to the City Transit Manager:
- State typical daily demand and suggest how many bikes Station #42 should routinely stock.
- Explain whether transit planners should base routine re-stocking on the mean or the median, referencing the outlier experiment.

---

## Self-Check Answer Key & Step-by-Step Solutions

### Part 1 Solutions
1. **Sorted Data**:
   $$45,\\; 46,\\; 47,\\; 48,\\; 49,\\; 50,\\; |\\; 51,\\; 52,\\; 53,\\; 54,\\; 56,\\; 118$$
2. **Mean**:
   $$\\text{Sum} = 45+46+47+48+49+50+51+52+53+54+56+118 = 669$$
   $$\\text{Mean} = \\frac{669}{12} = \\mathbf{55.75\\text{ rentals}}$$
3. **Median ($Q_2$)**:
   $$\\text{Average of 6th and 7th values} = \\frac{50 + 51}{2} = \\mathbf{50.5\\text{ rentals}}$$
4. **Quartiles**:
   - Lower half: $45, 46, 47, 48, 49, 50 \\implies Q_1 = \\frac{47 + 48}{2} = \\mathbf{47.5}$
   - Upper half: $51, 52, 53, 54, 56, 118 \\implies Q_3 = \\frac{53 + 54}{2} = \\mathbf{53.5}$
5. **IQR**:
   $$\\text{IQR} = 53.5 - 47.5 = \\mathbf{6.0}$$
6. **Outlier Threshold**:
   $$\\text{Threshold} = Q_3 + (1.5 \\times \\text{IQR}) = 53.5 + (1.5 \\times 6) = 53.5 + 9.0 = \\mathbf{62.5}$$
   Since $118 > 62.5$, **118 is a confirmed statistical outlier**.

### Part 2 Solutions
7. $n = 11$. Sum without 118: $669 - 118 = 551$.
8. **New Mean**:
   $$\\frac{551}{11} = \\mathbf{50.09\\text{ rentals}}$$
9. **New Median**: Middle value of the 11 sorted values ($6^{\\text{th}}$ item) = **50.0 rentals**.
10. **Comparison**:
    - The mean dropped by $55.75 - 50.09 = 5.66$ rentals (a $\\sim 10\\%$ change).
    - The median changed by only $50.5 - 50.0 = 0.5$ rentals (a $<1\\%$ change).
    - **Explanation**: The mean includes every value in its summation numerator, so extreme magnitudes pull it sharply in the direction of the outlier. The median is resistant (non-parametric) because it depends solely on rank order.

---

## Deliverables Checklist
- [ ] Complete Five-Number summary calculations with steps.
- [ ] Outlier formal 1.5x IQR verification work.
- [ ] Sensitivity comparison between mean and median.
- [ ] Transit briefing paragraph.
`
  },
  {
    filePath: 'curriculum/grade-4/math/assignments/data-graphs-and-comparisons.md',
    content: `# Data Graphs & Comparisons: The School Garden Harvest (Grade 4)

## Overview & Mathematical Goals
In this assignment, you will examine categorical and numerical data gathered from the Community Elementary School Garden. You will interpret bar charts and pictographs, write comparative mathematical statements using addition, subtraction, and multiplication comparison equations, and build your own comparative double-bar graph.

**Core Standards**: CCSS.MATH.CONTENT.4.MD.B.4, 4.OA.A.1, 4.OA.A.2

---

## Reference Data: Fall Vegetable Harvest Yields
The garden club weighed their harvest over two consecutive harvest months (September and October):

| Vegetable Type | September Yield (lbs) | October Yield (lbs) |
|---|---|---|
| Carrots | 15 | 30 |
| Cherry Tomatoes | 36 | 12 |
| Green Beans | 24 | 28 |
| Sweet Peppers | 9 | 27 |
| Zucchini | 42 | 18 |

---

## Part 1: Single-Step & Comparative Analysis
Use the harvest table to answer each problem:

1. **Total Weight**:
   - What was the total weight in pounds of all vegetables harvested in September?
   - What was the total weight in pounds of all vegetables harvested in October?
   - How many pounds did the two months produce combined?
2. **Multiplicative Comparison Statements**:
   - In October, the club harvested 30 lbs of carrots and in September they harvested 15 lbs. Write a multiplication equation showing that October's carrots were $n$ times September's carrots.
   - For sweet peppers, compare October (27 lbs) to September (9 lbs) using the phrase: *"The October pepper harvest was _____ times as large as September's."*
3. **Difference Comparisons**:
   - For cherry tomatoes, by how many pounds did production decrease from September to October?
   - Which single vegetable showed the greatest increase in yield from September to October? Show the difference equation.

---

## Part 2: Representing Data with a Scaled Pictograph
Create a scaled pictograph representing **October Harvest Yields**:
- Define a key where **1 symbol represents 6 pounds of produce**:
  - Let $\\blacksquare = 6\\text{ lbs}$, and $\\boxminus = 3\\text{ lbs}$ (half symbol).
- Write down how many symbols are required for each of the 5 vegetables in October:
  - Carrots (30 lbs) = _____ symbols
  - Cherry Tomatoes (12 lbs) = _____ symbols
  - Green Beans (28 lbs) = Note: explain how to represent values not divisible by 3 or 6!
  - Sweet Peppers (27 lbs) = _____ symbols
  - Zucchini (18 lbs) = _____ symbols

---

## Part 3: Problem Solving & Forecasting
4. The garden club sells vegetables at the Saturday market:
   - Carrots sell for $\\$2$ per pound.
   - Sweet peppers sell for $\\$3$ per pound.
   - How much money did the club make from selling all the September carrots and sweet peppers? Show both steps:
     - Step A: Carrot revenue
     - Step B: Sweet pepper revenue
     - Step C: Combined total

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1. **Totals**:
   - September: $15 + 36 + 24 + 9 + 42 = \\mathbf{126\\text{ lbs}}$.
   - October: $30 + 12 + 28 + 27 + 18 = \\mathbf{115\\text{ lbs}}$.
   - Combined: $126 + 115 = \\mathbf{241\\text{ lbs}}$.
2. **Multiplicative Comparisons**:
   - Carrots: $15 \\times 2 = 30$ (October was **2 times** September).
   - Sweet Peppers: $9 \\times 3 = 27$ (*"The October pepper harvest was **3 times** as large as September's"*).
3. **Differences**:
   - Tomatoes: $36 - 12 = \\mathbf{24\\text{ lbs decrease}}$.
   - Greatest Increase: Sweet peppers increased by $27 - 9 = 18\\text{ lbs}$; Carrots increased by $30 - 15 = 15\\text{ lbs}$. **Sweet peppers** had the greatest increase ($+18\\text{ lbs}$).

### Part 2 Pictograph Key
- Carrots (30 lbs): $30 \\div 6 = \\mathbf{5\\text{ full symbols}}$ ($\\blacksquare\\blacksquare\\blacksquare\\blacksquare\\blacksquare$)
- Tomatoes (12 lbs): $12 \\div 6 = \\mathbf{2\\text{ full symbols}}$ ($\\blacksquare\\blacksquare$)
- Sweet Peppers (27 lbs): $24\\text{ lbs} (4) + 3\\text{ lbs} (0.5) = \\mathbf{4\\frac{1}{2}\\text{ symbols}}$ ($\\blacksquare\\blacksquare\\blacksquare\\blacksquare\\boxminus$)
- Zucchini (18 lbs): $18 \\div 6 = \\mathbf{3\\text{ full symbols}}$ ($\\blacksquare\\blacksquare\\blacksquare$)
- Green beans (28 lbs): $24\\text{ lbs} (4) + 4\\text{ lbs} = 4\\frac{2}{3}\\text{ symbols}$ (requires drawing approximately $\\frac{2}{3}$ of a box or noting the remainder).

### Part 3 Revenue Solution
- Step A: $15\\text{ lbs carrots} \\times \\$2/\\text{lb} = \\$30$
- Step B: $9\\text{ lbs peppers} \\times \\$3/\\text{lb} = \\$27$
- Step C: Total revenue $= \\$30 + \\$27 = \\mathbf{\\$57.00}$.

---

## Deliverables Checklist
- [ ] Part 1 calculations and multiplicative equations.
- [ ] Part 2 scaled symbol breakdown.
- [ ] Part 3 multi-step revenue word problem solution.
`
  },
  {
    filePath: 'curriculum/grade-4/math/assignments/fractions-and-equivalent-models.md',
    content: `# Fractions & Equivalent Models: The Artisan Bakery (Grade 4)

## Overview & Mathematical Goals
In this assignment, you will model fractions of a whole and fractions of a set using visual bar strips, area grids, and number lines. You will prove equivalence by generating common multipliers and dividers, compare fractions with unlike denominators, and solve multi-step recipe challenges.

**Core Standards**: CCSS.MATH.CONTENT.4.NF.A.1, 4.NF.A.2, 4.NF.B.3

**Golden Rule of Equivalent Fractions**:
Multiplying or dividing both the numerator (top) and denominator (bottom) by the same non-zero whole number creates an equivalent fraction representing the exact same quantity:
$$\\frac{a}{b} = \\frac{a \\times n}{b \\times n}$$

---

## Part 1: Visual Modeling & Equivalent Pairs
Examine the following target fractions and complete the steps:

1. **Equivalent Generation**:
   - Take $\\frac{2}{3}$. Multiply both numerator and denominator by 2, by 3, and by 4 to generate three equivalent fractions:
     $$\\frac{2}{3} = \\frac{\\text{?}}{6} = \\frac{\\text{?}}{9} = \\frac{\\text{?}}{12}$$
   - Take $\\frac{12}{16}$. Divide both numerator and denominator by common factors to simplify:
     $$\\frac{12}{16} = \\frac{12 \\div 2}{16 \\div 2} = \\frac{\\text{?}}{\\text{?}}, \\quad \\frac{12}{16} = \\frac{12 \\div 4}{16 \\div 4} = \\frac{\\text{?}}{\\text{?}}$$
2. **Visual Area Model Description**:
   - Imagine a rectangle cut into 4 equal vertical columns with 3 shaded (representing $\\frac{3}{4}$).
   - If you draw a horizontal line across the middle, how many total pieces are there now? How many are shaded? What equivalent fraction does this show?

---

## Part 2: Comparing Fractions with Unlike Denominators
Compare the following pairs of fractions. Show your work by finding a **common denominator** or using a benchmark fraction like $\\frac{1}{2}$:

3. Compare $\\frac{3}{4}$ and $\\frac{5}{8}$:
   - Convert $\\frac{3}{4}$ to eighths: $\\frac{3 \\times 2}{4 \\times 2} = \\frac{\\text{?}}{8}$.
   - Write the comparison using $<$, $>$, or $=$.
4. Compare $\\frac{2}{5}$ and $\\frac{3}{10}$:
   - Convert $\\frac{2}{5}$ to tenths.
   - Write the comparison statement.
5. Compare $\\frac{5}{6}$ and $\\frac{7}{12}$:
   - Show conversion and comparison.
6. **Order from Least to Greatest**:
   Place these four fractions in order from smallest to largest:
   $$\\frac{1}{2},\\; \\frac{3}{8},\\; \\frac{3}{4},\\; \\frac{1}{4}$$

---

## Part 3: The Artisan Bread Baker Word Problem
7. Master Baker Marcus is baking sourdough loaves:
   - Loaf A used $\\frac{3}{4}$ kilogram of flour.
   - Loaf B used $\\frac{5}{6}$ kilogram of flour.
   - **Question A**: Find a common denominator for $\\frac{3}{4}$ and $\\frac{5}{6}$ (hint: multiples of 4 and 6).
   - **Question B**: Convert both fractions to that common denominator.
   - **Question C**: Which loaf used more flour, and by what fraction of a kilogram?
   - **Question D**: How much flour did Marcus use altogether for both loaves? (Write as an improper fraction and as a mixed number).

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1. **Generations**:
   - $\\frac{2}{3} = \\frac{4}{6} = \\frac{6}{9} = \\frac{8}{12}$.
   - $\\frac{12}{16} = \\frac{6}{8} = \\frac{3}{4}$.
2. **Area Model**:
   - Horizontal slice doubles the rows: $4 \\times 2 = \\mathbf{8\\text{ total pieces}}$.
   - Shaded pieces: $3 \\times 2 = \\mathbf{6\\text{ shaded pieces}}$.
   - Shows $\\mathbf{\\frac{3}{4} = \\frac{6}{8}}$.

### Part 2 Comparisons
3. $\\frac{3}{4} = \\frac{6}{8}$. Since $6 > 5$, **$\\frac{3}{4} > \\frac{5}{8}$**.
4. $\\frac{2}{5} = \\frac{4}{10}$. Since $4 > 3$, **$\\frac{2}{5} > \\frac{3}{10}$**.
5. $\\frac{5}{6} = \\frac{10}{12}$. Since $10 > 7$, **$\\frac{5}{6} > \\frac{7}{12}$**.
6. **Ordered in Eighths**:
   - $\\frac{1}{4} = \\frac{2}{8}$
   - $\\frac{3}{8} = \\frac{3}{8}$
   - $\\frac{1}{2} = \\frac{4}{8}$
   - $\\frac{3}{4} = \\frac{6}{8}$
   - **Final Order**: $\\mathbf{\\frac{1}{4} < \\frac{3}{8} < \\frac{1}{2} < \\frac{3}{4}}$.

### Part 3 Baker Solutions
7.
   - **A**: Least common multiple of 4 and 6 is **12**.
   - **B**: $\\frac{3 \\times 3}{4 \\times 3} = \\mathbf{\\frac{9}{12}\\text{ kg}}$ (Loaf A); $\\frac{5 \\times 2}{6 \\times 2} = \\mathbf{\\frac{10}{12}\\text{ kg}}$ (Loaf B).
   - **C**: Loaf B used more flour by $\\frac{10}{12} - \\frac{9}{12} = \\mathbf{\\frac{1}{12}\\text{ kg}}$.
   - **D**: Total flour $= \\frac{9}{12} + \\frac{10}{12} = \\mathbf{\\frac{19}{12}\\text{ kg}} = \\mathbf{1\\frac{7}{12}\\text{ kg}}$.

---

## Deliverables Checklist
- [ ] Part 1 equivalent fraction calculations.
- [ ] Part 2 comparison proofs with common denominators.
- [ ] Part 3 four-part Marcus the Baker word problem.
`
  },
  {
    filePath: 'curriculum/grade-4/math/assignments/measurement-and-line-plots.md',
    content: `# Measurement & Line Plots: Seedling Growth Tracker (Grade 4)

## Overview & Mathematical Goals
In this assignment, you will collect and interpret fractional measurement data to the nearest eighth and fourth of an inch. You will construct a scaled line plot, analyze clusters and outliers, and perform fraction addition and subtraction to solve scientific measurement challenges.

**Core Standards**: CCSS.MATH.CONTENT.4.MD.B.4, 4.NF.B.3

---

## Scientific Context: Biology Sprout Experiment
During a 3-week germination study, a 4th-grade science team measured the heights of 16 bean seedlings. All measurements were recorded to the nearest $\\frac{1}{8}$ inch:

$$\\text{Seedling Heights (inches)}:$$
$$1\\frac{1}{4},\\; 1\\frac{1}{2},\\; 1\\frac{3}{4},\\; 1\\frac{1}{4},\\; 2,\\; 1\\frac{5}{8},\\; 1\\frac{3}{4},\\; 1\\frac{1}{2},\\; 1\\frac{1}{8},\\; 1\\frac{3}{4},\\; 1\\frac{1}{4},\\; 2\\frac{1}{4},\\; 1\\frac{1}{2},\\; 1\\frac{3}{4},\\; 1\\frac{5}{8},\\; 1\\frac{1}{4}$$

---

## Part 1: Frequency Table with Common Denominators
To plot and count fractions accurately, convert all fractions to **eighths**:
- $1\\frac{1}{8} = 1\\frac{1}{8}$
- $1\\frac{1}{4} = 1\\frac{2}{8}$
- $1\\frac{1}{2} = 1\\frac{4}{8}$
- $1\\frac{5}{8} = 1\\frac{5}{8}$
- $1\\frac{3}{4} = 1\\frac{6}{8}$
- $2 = 2\\frac{0}{8}$
- $2\\frac{1}{4} = 2\\frac{2}{8}$

1. Count the frequency (tally) for each unique height and fill in the table:

| Height (inches) | Height in Eighths | Tally Count | Total Plants |
|---|---|---|---|
| $1\\frac{1}{8}$ | $1\\frac{1}{8}$ | | |
| $1\\frac{1}{4}$ | $1\\frac{2}{8}$ | | |
| $1\\frac{1}{2}$ | $1\\frac{4}{8}$ | | |
| $1\\frac{5}{8}$ | $1\\frac{5}{8}$ | | |
| $1\\frac{3}{4}$ | $1\\frac{6}{8}$ | | |
| $2$ | $2\\frac{0}{8}$ | | |
| $2\\frac{1}{4}$ | $2\\frac{2}{8}$ | | |

---

## Part 2: Constructing the Line Plot
2. On your page, draw a horizontal number line starting at $1$ and ending at $2\\frac{1}{2}$ with tick marks every $\\frac{1}{8}$ inch.
3. Place an "X" above the mark for every plant recorded at that height.
4. **Analysis Questions**:
   - What height occurred most frequently (the **mode**)?
   - What is the difference in height between the tallest seedling and the shortest seedling?
   - How many plants grew taller than $1\\frac{1}{2}$ inches?

---

## Part 3: Cumulative Measurement Challenge
5. **Combined Height**: If you placed all the plants that measure exactly $1\\frac{1}{4}$ inches end-to-end, what would their combined length be?
   - Show your repeated addition or multiplication equation: $4 \\times 1\\frac{1}{4}$.
6. **Watering Experiment**: The botanist noted that seedlings measuring under $1\\frac{1}{2}$ inches did not receive adequate sunlight. What fraction of the total 16 plants did not receive adequate sunlight? Simplify your answer.

---

## Self-Check Answer Key & Solutions

### Part 1 Frequency Counts
- $1\\frac{1}{8}$ in: **1 plant**
- $1\\frac{1}{4}$ ($1\\frac{2}{8}$) in: **4 plants**
- $1\\frac{1}{2}$ ($1\\frac{4}{8}$) in: **3 plants**
- $1\\frac{5}{8}$ in: **2 plants**
- $1\\frac{3}{4}$ ($1\\frac{6}{8}$) in: **4 plants**
- $2$ in: **1 plant**
- $2\\frac{1}{4}$ ($2\\frac{2}{8}$) in: **1 plant**
- **Total Verification**: $1 + 4 + 3 + 2 + 4 + 1 + 1 = \\mathbf{16\\text{ plants}}$.

### Part 2 Analysis Solutions
- **Most frequent height (Mode)**: A tie between **$1\\frac{1}{4}$ inches** (4 plants) and **$1\\frac{3}{4}$ inches** (4 plants).
- **Height Difference**: Tallest ($2\\frac{1}{4} = 2\\frac{2}{8}$) minus Shortest ($1\\frac{1}{8}$):
  $$2\\frac{2}{8} - 1\\frac{1}{8} = \\mathbf{1\\frac{1}{8}\\text{ inches difference}}$$.
- **Taller than $1\\frac{1}{2}$ ($1\\frac{4}{8}$)**: Count $1\\frac{5}{8}$ (2) + $1\\frac{3}{4}$ (4) + $2$ (1) + $2\\frac{1}{4}$ (1) = **8 plants**.

### Part 3 Cumulative Solutions
5. $4 \\times 1\\frac{1}{4} = (4 \\times 1) + \\left(4 \\times \\frac{1}{4}\\right) = 4 + 1 = \\mathbf{5\\text{ inches}}$.
6. Plants under $1\\frac{1}{2}$: $1\\frac{1}{8}$ (1) + $1\\frac{1}{4}$ (4) = 5 plants.
   Fraction $= \\mathbf{\\frac{5}{16}}$.

---

## Deliverables Checklist
- [ ] Completed frequency table in eighths.
- [ ] Accurate line plot with labels and Xs.
- [ ] Part 2 data questions and Part 3 cumulative math problems.
`
  },
  {
    filePath: 'curriculum/grade-4/math/assignments/may-market-ratios.md',
    content: `# May Market Ratios & Proportional Reasoning (Grade 4)

## Overview & Mathematical Goals
At the annual May Spring Market, student entrepreneurs run stalls selling lemonade, baked goods, seedling pots, and craft bookmarks. In this assignment, you will explore early ratios and unit pricing using rate tables, multiplicative patterns, and budget problem solving.

**Core Standards**: CCSS.MATH.CONTENT.4.OA.A.2, 4.OA.A.3, 4.NBT.B.5

---

## Scenario: The Lemonade & Treat Stand
Four friends set up a stand with standard pricing packages:
- **Lemonade Pitchers**: 1 pitcher yields 6 cups.
- **Recipe Ratio**: Every 1 cup of lemon juice requires 3 cups of water and $\\frac{1}{2}$ cup of honey.
- **Snack Bundle**: 3 homemade granola bars cost $\\$4.50$.
- **Seedling Packs**: 2 tomato seedling pots cost $\\$5.00$.

---

## Part 1: Rate Tables & Multiplicative Thinking
Complete the value tables below by finding the constant pattern:

### Table A: Lemonade Yields (Cups per Pitcher)
| Pitchers Prepared | Total Cups Poured |
|---|---|
| 1 | 6 |
| 2 | 12 |
| 4 | ? |
| 7 | ? |
| 10 | ? |

### Table B: Recipe Ingredient Scaling
To make 5 full batches of lemonade:
1. If 1 batch uses 1 cup of lemon juice, how much lemon juice is needed for 5 batches?
2. If 1 batch uses 3 cups of water, how much water is needed for 5 batches?
3. If 1 batch uses $\\frac{1}{2}$ cup of honey, how much honey is needed for 5 batches? (Express as an improper fraction and a mixed number).

---

## Part 2: Unit Rates & Money Problems
4. **Unit Price of Granola Bars**:
   - If 3 granola bars cost $\\$4.50$, what is the cost of **1 granola bar**? Show your division equation: $\\$4.50 \\div 3$.
   - How much would 8 granola bars cost?
5. **Unit Price of Seedlings**:
   - If 2 pots cost $\\$5.00$, what is the price per pot?
   - A customer has $\\$20.00$. How many seedling pots can they buy?
6. **The Combo Discount**:
   - The stand offers a "Spring Special": 2 cups of lemonade and 1 granola bar for $\\$3.50$.
   - If purchased individually, 1 cup of lemonade is $\\$1.25$ and 1 granola bar is $\\$1.50$.
   - How much does a customer save by buying the Spring Special instead of paying individual prices?

---

## Part 3: Profit Calculation Challenge
7. The students spent $\\$18.00$ on lemons, $\\$6.00$ on honey, and $\\$4.00$ on paper cups to launch the stand.
   - Total startup costs = ?
   - During the afternoon, they sold 32 cups of lemonade at $\\$1.25$ each.
   - What were their total sales revenues?
   - Calculate their net profit: $\\text{Profit} = \\text{Total Revenue} - \\text{Total Startup Costs}$.

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
- **Table A**:
  - 4 pitchers: $4 \\times 6 = \\mathbf{24\\text{ cups}}$
  - 7 pitchers: $7 \\times 6 = \\mathbf{42\\text{ cups}}$
  - 10 pitchers: $10 \\times 6 = \\mathbf{60\\text{ cups}}$
- **Table B (5 Batches)**:
  1. Lemon juice: $5 \\times 1 = \\mathbf{5\\text{ cups}}$
  2. Water: $5 \\times 3 = \\mathbf{15\\text{ cups}}$
  3. Honey: $5 \\times \\frac{1}{2} = \\mathbf{\\frac{5}{2}\\text{ cups} = 2\\frac{1}{2}\\text{ cups}}$

### Part 2 Unit Rates
4. Granola Bars:
   - Unit price: $\\$4.50 \\div 3 = \\mathbf{\\$1.50\\text{ each}}$.
   - 8 bars: $8 \\times \\$1.50 = \\mathbf{\\$12.00}$.
5. Seedling Pots:
   - Price per pot: $\\$5.00 \\div 2 = \\mathbf{\\$2.50\\text{ each}}$.
   - With $\\$20.00$: $\\$20.00 \\div \\$2.50 = \\mathbf{8\\text{ pots}}$.
6. Special Discount:
   - Individual pricing: $(2 \\times \\$1.25) + \\$1.50 = \\$2.50 + \\$1.50 = \\$4.00$.
   - Combo price: $\\$3.50$.
   - Customer savings: $\\$4.00 - \\$3.50 = \\mathbf{\\$0.50\\text{ savings}}$.

### Part 3 Profit Solutions
7.
   - Startup expenses: $\\$18.00 + \\$6.00 + \\$4.00 = \\mathbf{\\$28.00}$.
   - Lemonade sales revenue: $32 \\times \\$1.25 = \\mathbf{\\$40.00}$.
   - Net profit: $\\$40.00 - \\$28.00 = \\mathbf{\\$12.00\\text{ profit}}$.

---

## Deliverables Checklist
- [ ] Part 1 completed tables and recipe conversions.
- [ ] Part 2 unit rates and savings calculations.
- [ ] Part 3 multi-step financial profit breakdown.
`
  },
  {
    filePath: 'curriculum/grade-4/math/assignments/perimeter-area-city-plan.md',
    content: `# Perimeter & Area City Planning Studio (Grade 4)

## Overview & Mathematical Goals
Architects and urban planners use geometry every day to lay out parks, community centers, housing blocks, and playgrounds. In this project, you will design a municipal park zone while mastering the differences between perimeter (the distance *around* an enclosed boundary) and area (the measure of square units *inside* a region).

**Key Formulas**:
- Rectangle Perimeter: $P = 2 \\times (\\text{length} + \\text{width})$ or $P = 2l + 2w$
- Rectangle Area: $A = \\text{length} \\times \\text{width} = l \\times w$

---

## Part 1: Perimeter vs. Area Warm-Up
Solve the perimeter and area for each planned park facility:

1. **The Community Soccer Field**:
   - Length $= 50\\text{ meters}$, Width $= 30\\text{ meters}$.
   - Calculate the **Perimeter** (fence needed around it).
   - Calculate the **Area** (turf grass needed to cover it).
2. **The Square Splash Pad**:
   - A square water play area with a side length of $12\\text{ meters}$.
   - What is its Perimeter?
   - What is its Area?
3. **The Dog Agility Run**:
   - A long, narrow fenced run that is $4\\text{ meters}$ wide and has an area of $84\\text{ square meters}$.
   - What is its length? (Hint: $A = l \\times w \\implies 84 = l \\times 4$).
   - What is its total perimeter?

---

## Part 2: Fixed Perimeter vs. Fixed Area Investigations
Planners must often work within budget constraints. Answer these two critical engineering questions:

4. **Fixed Perimeter Challenge (Fencing Budget)**:
   You have exactly $36\\text{ meters}$ of decorative fencing for a rectangular flower garden.
   - Design Rectangle A: Length $= 10\\text{ m}$, Width $= 8\\text{ m}$. Verify its perimeter and compute its area.
   - Design Rectangle B: Length $= 14\\text{ m}$, Width $= 4\\text{ m}$. Verify its perimeter and compute its area.
   - Design Rectangle C: A square where all 4 sides are equal ($9\\text{ m}$ each). Verify its perimeter and compute its area.
   - **Conclusion**: Which rectangle gives the largest planting area with the same $36\\text{ meters}$ of fence?
5. **Fixed Area Challenge (Paving Budget)**:
   You need to build a paved patio that has an area of exactly $24\\text{ square meters}$.
   - List 3 different rectangles with whole-number dimensions that have an area of $24\\text{ m}^2$ (e.g., $1 \\times 24$).
   - Compute the perimeter of each design.
   - Which design requires the **least** amount of perimeter edging stone?

---

## Part 3: Composite (L-Shaped) Playground Plan
A new community playground has an L-shaped layout:
- Top horizontal width $= 16\\text{ meters}$
- Left vertical height $= 14\\text{ meters}$
- Bottom horizontal width $= 10\\text{ meters}$
- Lower vertical right wall $= 8\\text{ meters}$
- An inner corner connects the remaining sides.

6. Find the missing side lengths.
7. Split the L-shape into two simpler rectangles to find the **total combined area**.
8. Calculate the **total perimeter** by summing all 6 outer edges.

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1. **Soccer Field**:
   - $P = 2 \\times (50 + 30) = 2 \\times 80 = \\mathbf{160\\text{ meters}}$.
   - $A = 50 \\times 30 = \\mathbf{1,500\\text{ square meters (m}^2\\text{)}}$.
2. **Splash Pad**:
   - $P = 4 \\times 12 = \\mathbf{48\\text{ meters}}$.
   - $A = 12 \\times 12 = \\mathbf{144\\text{ m}^2}$.
3. **Dog Run**:
   - Length: $84 \\div 4 = \\mathbf{21\\text{ meters}}$.
   - Perimeter: $2 \\times (21 + 4) = 2 \\times 25 = \\mathbf{50\\text{ meters}}$.

### Part 2 Solutions
4. **Fixed Perimeter ($36\\text{ m}$)**:
   - Rectangle A ($10 \\times 8$): $P = 2(18) = 36\\text{ m}$; $\\text{Area} = 10 \\times 8 = \\mathbf{80\\text{ m}^2}$.
   - Rectangle B ($14 \\times 4$): $P = 2(18) = 36\\text{ m}$; $\\text{Area} = 14 \\times 4 = \\mathbf{56\\text{ m}^2}$.
   - Rectangle C ($9 \\times 9$ square): $P = 4(9) = 36\\text{ m}$; $\\text{Area} = 9 \\times 9 = \\mathbf{81\\text{ m}^2}$.
   - **Conclusion**: The **square** ($9 \\times 9$) produces the greatest area for a fixed perimeter.
5. **Fixed Area ($24\\text{ m}^2$)**:
   - $1 \\times 24 \\implies P = 2(25) = 50\\text{ m}$
   - $2 \\times 12 \\implies P = 2(14) = 28\\text{ m}$
   - $4 \\times 6 \\implies P = 2(10) = 20\\text{ m}$
   - The dimensions closest to a square ($4\\text{ m} \\times 6\\text{ m}$) require the least edging (**20 meters**).

### Part 3 Composite Area Solution
6. Missing sides:
   - Top overhang $= 16 - 10 = 6\\text{ meters}$.
   - Left step $= 14 - 8 = 6\\text{ meters}$.
7. Decomposing into two rectangles:
   - Rectangle 1 (left column): $10\\text{ m wide} \\times 14\\text{ m high} = 140\\text{ m}^2$ (or bottom $10 \\times 8 = 80$ and top $16 \\times 6 = 96$).
   - Using slice: Top piece ($16 \\times 6 = 96\\text{ m}^2$) + Bottom piece ($10 \\times 8 = 80\\text{ m}^2$).
   - Total Area $= 96 + 80 = \\mathbf{176\\text{ square meters}}$.
8. Total Perimeter:
   - $16 + 6 + 6 + 8 + 10 + 14 = \\mathbf{60\\text{ meters}}$.

---

## Deliverables Checklist
- [ ] Part 1 standard perimeter and area calculations.
- [ ] Part 2 optimization tables for fixed perimeter and fixed area.
- [ ] Part 3 composite L-shape decomposition diagram and calculations.
`
  },
  {
    filePath: 'curriculum/grade-7/math/assignments/expressions-and-equations-checkpoint.md',
    content: `# Expressions & Equations Checkpoint (Grade 7)

## Overview & Mathematical Goals
In this comprehensive checkpoint, you will simplify linear algebraic expressions using the distributive property and combining like terms, solve two-step and multi-step equations involving rational numbers, and construct equations from real-world contexts.

**Core Standards**: CCSS.MATH.CONTENT.7.EE.A.1, 7.EE.A.2, 7.EE.B.4.A

---

## Part 1: Simplifying Linear Expressions
Simplify each algebraic expression by expanding brackets and combining like terms:

1. **Distributive Property**:
   $$4(3x - 5) + 2(2x + 7)$$
2. **Negative Signs & Rational Coefficients**:
   $$-3(2y - 4) - 5(y - 1)$$
3. **Fractional & Decimal Coefficients**:
   $$\\frac{1}{2}(6a - 8) + \\frac{2}{3}(9a + 12)$$
4. **Factoring Expressions**:
   Factor out the greatest common factor (GCF) from:
   $$18x - 42$$

---

## Part 2: Solving Two-Step & Multi-Step Equations
Solve for the unknown variable. Show every inverse operation step:

5. **Integer Two-Step Equation**:
   $$5x - 17 = 38$$
6. **Fractional Coefficient Equation**:
   $$\\frac{3}{4}m + 8 = 29$$
7. **Parentheses & Variables on Both Sides**:
   $$3(2p - 4) = 4p + 16$$
8. **Negative Rational Coefficients**:
   $$-2.5k + 6.4 = -11.1$$

---

## Part 3: Real-World Modeling Problem
9. **The Robotics Tournament Travel Fund**:
   The North Middle School robotics club needs $\\$1,450$ to register and travel to the state championship tournament.
   - The school district contributed a flat grant of $\\$400$.
   - The club members are selling custom school spirit hoodies for $\\$35$ each.
   - The supplier charges the club $\\$15$ to manufacture each hoodie.
   - **Part A**: What is the net profit the club earns on each hoodie sold?
   - **Part B**: Write an equation with variable $h$ (number of hoodies sold) representing the total money raised reaching their goal of $\\$1,450$.
   - **Part C**: Solve the equation to determine the minimum number of hoodies the club must sell to cover their trip costs.

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1. $4(3x - 5) + 2(2x + 7) = 12x - 20 + 4x + 14 = (12x + 4x) + (-20 + 14) = \\mathbf{16x - 6}$.
2. $-3(2y - 4) - 5(y - 1) = -6y + 12 - 5y + 5 = \\mathbf{-11y + 17}$.
3. $\\frac{1}{2}(6a - 8) + \\frac{2}{3}(9a + 12) = (3a - 4) + (6a + 8) = \\mathbf{9a + 4}$.
4. GCF of 18 and 42 is 6:
   $$18x - 42 = \\mathbf{6(3x - 7)}$$.

### Part 2 Solutions
5.
   $$5x - 17 = 38 \\implies 5x = 38 + 17 = 55 \\implies x = \\frac{55}{5} \\implies \\mathbf{x = 11}$$
6.
   $$\\frac{3}{4}m + 8 = 29 \\implies \\frac{3}{4}m = 21 \\implies m = 21 \\times \\frac{4}{3} = \\frac{84}{3} \\implies \\mathbf{m = 28}$$
7.
   $$6p - 12 = 4p + 16 \\implies 6p - 4p = 16 + 12 \\implies 2p = 28 \\implies \\mathbf{p = 14}$$
8.
   $$-2.5k + 6.4 = -11.1 \\implies -2.5k = -11.1 - 6.4 = -17.5 \\implies k = \\frac{-17.5}{-2.5} \\implies \\mathbf{k = 7}$$

### Part 3 Solutions
9.
   - **Part A**: Net profit per hoodie $= \\$35 - \\$15 = \\mathbf{\\$20.00\\text{ profit}}$.
   - **Part B**: Equation:
     $$20h + 400 = 1450$$
   - **Part C**:
     $$20h = 1450 - 400 = 1050 \\implies h = \\frac{1050}{20} = 52.5$$
     Since the club cannot sell half a hoodie, they must sell at least **53 hoodies** to meet or exceed their $\\$1,450$ target. Check: $53 \\times 20 + 400 = 1,060 + 400 = \\$1,460$ (target achieved).

---

## Deliverables Checklist
- [ ] Part 1 algebraic simplification steps.
- [ ] Part 2 equation solutions with each inverse operation written out.
- [ ] Part 3 robotics trip contextual modeling equation and solution with rounding explanation.
`
  },
  {
    filePath: 'curriculum/grade-7/math/assignments/geometry-scale-drawing-studio.md',
    content: `# Geometry & Scale Drawing Studio: Architectural Blueprints (Grade 7)

## Overview & Mathematical Goals
Engineers and architects produce 2D scaled blueprints to represent full-scale buildings and structures. In this studio lab, you will calculate scale factors, compute actual measurements from blueprint drawings, examine how area scales quadratically ($k^2$), and re-scale an architectural floor plan.

**Core Standards**: CCSS.MATH.CONTENT.7.G.A.1, 7.RP.A.2

**Fundamental Scale Law**:
- If length scales by a linear factor of $k$, then:
  $$\\text{Actual Length} = \\text{Blueprint Length} \\times k$$
- The area scales by $k^2$:
  $$\\text{Actual Area} = \\text{Blueprint Area} \\times k^2$$

---

## Part 1: Blueprint Scale Computations
A blueprint for a youth community center uses the scale:
$$\\mathbf{1\\text{ inch} = 8\\text{ feet}}$$ (or $1\\text{ in} : 96\\text{ in}$).

Calculate the actual full-size dimensions for the rooms shown on the drawing:

1. **Main Recreation Hall**:
   - Blueprint dimensions: $5.5\\text{ inches}$ by $4.25\\text{ inches}$.
   - Find the actual length in feet.
   - Find the actual width in feet.
   - Calculate the actual floor area in square feet.
2. **Audio/Video Studio**:
   - Blueprint dimensions: $2.5\\text{ inches}$ by $1.75\\text{ inches}$.
   - Find the actual length and width in feet.
3. **Emergency Exit Corridor**:
   - Actual corridor length is $64\\text{ feet}$. How long must this corridor appear on the blueprint in inches?

---

## Part 2: The Quadratic Area Scaling Discovery
Many students assume that if length doubles, area also doubles. Prove this misconception wrong:

4. Consider a square conference room:
   - On the blueprint, it is $2\\text{ inches}$ by $2\\text{ inches}$.
   - What is its blueprint area in square inches?
   - What are its actual dimensions in feet using the scale $1\\text{ in} = 8\\text{ ft}$?
   - What is the actual area in square feet?
   - How many times greater is the actual area than the blueprint area? Is it 8 times greater or $8^2$ (64) times greater? Explain why.

---

## Part 3: Blueprint Re-Scaling Challenge
5. The city planning board requests that the blueprint be enlarged for display at a public exhibition. The new poster scale must be:
   $$\\mathbf{\\frac{1}{2}\\text{ inch} = 1\\text{ foot}}$$ (which equals $1\\text{ in} = 2\\text{ ft}$).
   - How large will the Main Recreation Hall ($44\\text{ ft} \\times 34\\text{ ft}$) appear on this new poster in inches?
   - Is this poster drawing larger or smaller than the original blueprint? By what scaling ratio?

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1. **Recreation Hall**:
   - Actual length $= 5.5\\text{ in} \\times 8\\text{ ft/in} = \\mathbf{44\\text{ feet}}$.
   - Actual width $= 4.25\\text{ in} \\times 8\\text{ ft/in} = \\mathbf{34\\text{ feet}}$.
   - Actual area $= 44 \\times 34 = \\mathbf{1,496\\text{ sq ft}}$.
2. **Studio**:
   - Actual length $= 2.5 \\times 8 = \\mathbf{20\\text{ feet}}$.
   - Actual width $= 1.75 \\times 8 = \\mathbf{14\\text{ feet}}$.
   - Actual area $= 20 \\times 14 = 280\\text{ sq ft}$.
3. **Corridor**:
   - Blueprint length $= 64\\text{ ft} \\div 8\\text{ ft/in} = \\mathbf{8.0\\text{ inches}}$.

### Part 2 Area Scaling
4.
   - Blueprint area $= 2\\text{ in} \\times 2\\text{ in} = \\mathbf{4\\text{ sq inches}}$.
   - Actual dimensions: $2 \\times 8 = 16\\text{ ft}$ by $16\\text{ ft}$.
   - Actual area $= 16 \\times 16 = \\mathbf{256\\text{ sq ft}}$.
   - Ratio: $\\frac{256}{4} = 64$.
   - **Explanation**: Length is multiplied by 8 and width is multiplied by 8. Therefore, Area is multiplied by $8 \\times 8 = 8^2 = 64$. Area always scales with the square of the linear scale factor ($k^2$).

### Part 3 Re-Scaling
5.
   - Poster scale: $1\\text{ ft} = 0.5\\text{ inches}$.
   - New Length: $44\\text{ ft} \\times 0.5\\text{ in/ft} = \\mathbf{22\\text{ inches}}$.
   - New Width: $34\\text{ ft} \\times 0.5\\text{ in/ft} = \\mathbf{17\\text{ inches}}$.
   - Comparison: Original was $5.5\\text{ in} \\times 4.25\\text{ in}$. The new poster is $22 \\div 5.5 = 4$ times larger in every linear dimension.

---

## Deliverables Checklist
- [ ] Part 1 actual dimension calculations.
- [ ] Part 2 area scaling explanation and proof.
- [ ] Part 3 new poster dimensions and scaling factor comparison.
`
  },
  {
    filePath: 'curriculum/grade-7/math/assignments/inequalities-budget-challenge.md',
    content: `# Inequalities & Budget Challenge: School Dance DJ & Concessions (Grade 7)

## Overview & Mathematical Goals
In this challenge, you will formulate and solve one-variable linear inequalities to solve real-world financial planning problems. You will graph inequality solutions on a number line, interpret minimum and maximum boundary conditions, and remember the sign-reversal rule when multiplying or dividing by negative numbers.

**Core Standards**: CCSS.MATH.CONTENT.7.EE.B.4.B

**The Golden Inequality Rule**:
When multiplying or dividing both sides of an inequality by a **negative number**, the inequality symbol must reverse:
$$-2x < 10 \\implies x > -5$$

---

## Scenario: Planning the 7th-Grade Spring Festival
The student council has been allocated a strict maximum budget of **$\\$1,200.00$** to host the annual Spring Festival dance.

### Vendor Costs & Quotes:
- **Sound & DJ System**: Flat fee of $\\$350.00$.
- **Lighting & Photo Booth**: Flat fee of $\\$220.00$.
- **Refreshments (Pizza & Juice)**: Estimated at $\\$4.25$ per attendee.
- **Festival Wristband Entry Fee**: Tickets are sold for $\\$8.00$ each to help offset costs.

---

## Part 1: Solving Core Inequalities
Solve each inequality algebraically and write the solution set:

1. **Two-Step Positive**:
   $$4x + 15 \\le 67$$
2. **Negative Variable Division**:
   $$-5y + 12 < -18$$
3. **Fractional Rational Inequality**:
   $$\\frac{m - 6}{3} \\ge -4$$
4. **Distributive Inequality**:
   $$-2(3k - 4) > 26$$

---

## Part 2: The Festival Budget Problem
5. **Formulating the Expense Inequality**:
   - Let $n$ represent the number of students attending the festival.
   - Write an inequality showing that the total fixed costs plus the per-student refreshments cannot exceed the $\\$1,200$ budget ceiling:
     $$(\\text{DJ}) + (\\text{Lighting}) + 4.25n \\le 1,200$$
   - Solve the inequality to find the maximum whole number of students who can attend under this budget.
6. **Ticket Sales Revenue Target**:
   - The council wants to earn at least $\\$500$ in surplus profit after repaying the $\\$570$ fixed DJ and lighting costs.
   - If tickets sell for $\\$8.00$ each and refreshments cost $\\$4.25$ per student, the net profit per ticket is:
     $$\\$8.00 - \\$4.25 = \\$3.75$$
   - Write an inequality: $3.75n - 570 \\ge 500$.
   - Solve for $n$ to find the minimum number of tickets that must be sold.

---

## Part 3: Number Line Visualization
7. For your answer to Question 5 ($n \\le 148$):
   - State whether the circle at 148 should be open or closed.
   - Indicate which direction the arrow points.
   - Explain why in this practical situation, the number line cannot extend infinitely to the left (what is the lower bound?).

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1.
   $$4x \\le 67 - 15 = 52 \\implies x \\le \\frac{52}{4} \\implies \\mathbf{x \\le 13}$$
2.
   $$-5y < -18 - 12 = -30 \\implies y > \\frac{-30}{-5} \\implies \\mathbf{y > 6}$$ *(Note sign reversal)*
3.
   $$m - 6 \\ge -12 \\implies m \\ge -12 + 6 \\implies \\mathbf{m \\ge -6}$$
4.
   $$-6k + 8 > 26 \\implies -6k > 18 \\implies k < \\frac{18}{-6} \\implies \\mathbf{k < -3}$$ *(Note sign reversal)*

### Part 2 Solutions
5. **Budget Ceiling**:
   $$350 + 220 + 4.25n \\le 1200$$
   $$570 + 4.25n \\le 1200 \\implies 4.25n \\le 630$$
   $$n \\le \\frac{630}{4.25} \\approx 148.235$$
   Since the number of students must be a whole number and cannot exceed the budget, the maximum is **148 students**.
   Check: $570 + (4.25 \\times 148) = 570 + 629 = \\$1,199.00 \\le \\$1,200$ (within budget).
6. **Profit Target**:
   $$3.75n - 570 \\ge 500 \\implies 3.75n \\ge 1070$$
   $$n \\ge \\frac{1070}{3.75} \\approx 285.33$$
   To guarantee at least $\\$500$ profit, the council must sell at least **286 tickets**.
   Check: $(286 \\times 3.75) - 570 = 1072.50 - 570 = \\$502.50 \\ge \\$500$.

### Part 3 Visualization
7.
   - The circle at 148 is **closed (solid)** because the inequality uses "$\\le$" (less than or equal to).
   - The arrow points to the **left** (toward smaller numbers).
   - **Realistic Lower Bound**: You cannot have a negative number of attendees, so the solution is restricted to whole numbers $0 \\le n \\le 148$.

---

## Deliverables Checklist
- [ ] Part 1 algebra inequality solutions with reversed signs marked.
- [ ] Part 2 attendance and ticket revenue inequalities with step-by-step arithmetic.
- [ ] Part 3 boundary explanation and number line conditions.
`
  },
  {
    filePath: 'curriculum/grade-7/math/assignments/proportional-relationships-shop.md',
    content: `# Proportional Relationships: The Custom Apparel Print Shop (Grade 7)

## Overview & Mathematical Goals
In this assignment, you will analyze proportional relationships represented in tables, equations, and graphs. You will determine the constant of proportionality (unit rate, $k = \\frac{y}{x}$), explain the meaning of coordinate points $(0, 0)$ and $(1, k)$, and make financial business decisions.

**Core Standards**: CCSS.MATH.CONTENT.7.RP.A.2.A, 7.RP.A.2.B, 7.RP.A.2.C, 7.RP.A.2.D

**Key Definitions**:
- Two quantities $x$ and $y$ are in a **proportional relationship** if the ratio $\\frac{y}{x}$ is always constant:
  $$\\frac{y}{x} = k \\quad \\text{or} \\quad y = kx$$
- On a Cartesian graph, a proportional relationship is always a **straight line passing through the origin $(0, 0)$**.

---

## Scenario: Screen Printing T-Shirts for School Teams
The Falcon Screen Printing Shop provides custom shirts for school clubs. The pricing tiers for bulk orders are displayed below:

| Order Quantity ($x$ shirts) | Total Cost ($y$ dollars) | Ratio $\\frac{y}{x}$ |
|---|---|---|
| 15 | $\\$180.00$ | ? |
| 25 | $\\$300.00$ | ? |
| 40 | $\\$480.00$ | ? |
| 60 | $\\$720.00$ | ? |

---

## Part 1: Proportional Analysis & Equation
1. Calculate the ratio $\\frac{y}{x}$ for each row in the Falcon Screen Printing table.
2. Is this relationship proportional? Explain why or why not.
3. Identify the **constant of proportionality ($k$)** and state what it represents in the context of buying shirts.
4. Write a linear equation relating total cost ($y$) to number of shirts ($x$): $y = \\underline{\\hspace{1cm}} x$.
5. Use your equation to calculate the cost of an order of **135 shirts** for the entire 7th grade class.

---

## Part 2: Interpreting Coordinate Graphs
Consider the graph of the equation $y = kx$:
6. What does the coordinate point **$(0, 0)$** mean in this business context?
7. What does the point **$(1, k)$** represent on this graph?
8. If a competitor, "Eagle Apparel", advertises prices following the equation:
   $$y = 10.50x + 25$$
   - Is Eagle Apparel's pricing model proportional? Explain using the definition of a proportional graph.
   - For an order of 30 shirts, which shop is cheaper: Falcon or Eagle? Show the cost calculations for both.

---

## Part 3: Discount Thresholds & Sales Tax
9. The state levies a $6.5\\%$ sales tax on apparel purchases.
   - If Falcon Screen Printing prints an order totaling $\\$480.00$, calculate the sales tax amount.
   - What is the final invoice amount including tax?

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1. **Ratio Computations**:
   - $\\frac{180}{15} = \\mathbf{12.00}$
   - $\\frac{300}{25} = \\mathbf{12.00}$
   - $\\frac{480}{40} = \\mathbf{12.00}$
   - $\\frac{720}{60} = \\mathbf{12.00}$
2. **Proportionality**: Yes, because the ratio $\\frac{y}{x}$ is constant ($12.00$) for every single data pair.
3. **Constant of Proportionality ($k$)**: $k = \\mathbf{12}$. It represents the **unit price of $\\$12.00$ per shirt**.
4. **Equation**:
   $$\\mathbf{y = 12x}$$
5. **Cost for 135 Shirts**:
   $$y = 12 \\times 135 = \\mathbf{\\$1,620.00}$$

### Part 2 Graph & Competitor Comparison
6. **Point $(0, 0)$**: Buying zero shirts costs zero dollars (there is no setup or entry fee).
7. **Point $(1, k) = (1, 12)$**: Purchasing exactly 1 shirt costs $\\$12.00$ (the unit rate).
8. **Competitor Comparison**:
   - Eagle Apparel's equation ($y = 10.50x + 25$) is **not proportional** because when $x = 0$, $y = 25$ (it has a $\\$25$ fixed fee and does not pass through $(0, 0)$).
   - Order of 30 shirts:
     - Falcon: $y = 12 \\times 30 = \\mathbf{\\$360.00}$.
     - Eagle: $y = (10.50 \\times 30) + 25 = 315 + 25 = \\mathbf{\\$340.00}$.
     - Eagle Apparel is cheaper by $\\$20.00$ for 30 shirts.

### Part 3 Tax Solution
9.
   - Tax amount: $\\$480.00 \\times 0.065 = \\mathbf{\\$31.20}$.
   - Total invoice: $\\$480.00 + \\$31.20 = \\mathbf{\\$511.20}$.

---

## Deliverables Checklist
- [ ] Part 1 ratio calculations and $y = kx$ equation.
- [ ] Part 2 graph point explanations and competitor comparison.
- [ ] Part 3 sales tax multi-step calculation.
`
  },
  {
    filePath: 'curriculum/grade-7/math/assignments/probability-game-lab.md',
    content: `# Probability Game Lab: Carnival Game Design (Grade 7)

## Overview & Mathematical Goals
Carnival and board games rely on theoretical probability and expected value to ensure exciting gameplay while guaranteeing that game organizers do not lose money over time. In this lab, you will calculate theoretical probabilities of simple and compound events, conduct experimental simulations, analyze sample spaces using tree diagrams and tables, and evaluate whether a carnival game is mathematically "fair."

**Core Standards**: CCSS.MATH.CONTENT.7.SP.C.5, 7.SP.C.6, 7.SP.C.7, 7.SP.C.8

**Fundamental Probability Formula**:
$$P(\\text{Event}) = \\frac{\\text{Number of Favorable Outcomes}}{\\text{Total Number of Possible Equal Outcomes}}$$

---

## Game Setup: "The Triple Spinner & Dice Sprint"
At the school carnival, a player pays **$\\$2.00 to play** a game consisting of two stages:
1. **Stage 1 (Spinner)**: A spinner has 4 equal sections colored **Red, Blue, Green, Yellow**.
2. **Stage 2 (Standard 6-Sided Die)**: Roll a fair 6-sided die with faces $1, 2, 3, 4, 5, 6$.

### Prize Rules:
- **Grand Prize (Stuffed Mascot, worth $\\$10.00$)**: Spin Green AND roll a 6.
- **Minor Prize (School Pennant, worth $\\$3.00$)**: Spin any color AND roll an odd prime number ($3$ or $5$).
- **No Prize**: All other combinations.

---

## Part 1: Sample Space & Compound Probability
1. **Determine Sample Space Size**:
   - How many outcomes are on the spinner?
   - How many outcomes are on the die?
   - Use the Fundamental Counting Principle to find the total number of compound outcomes: $N = \\text{Spinner Outcomes} \\times \\text{Die Outcomes}$.
2. **List Outcomes in a Grid**:
   - Construct a $4 \\times 6$ table listing all possible pairs (e.g., $(R, 1), (R, 2) \\dots (Y, 6)$).
3. **Calculate Grand Prize Theoretical Probability**:
   - How many combinations win the Grand Prize?
   - Write $P(\\text{Grand Prize})$ as a fraction, a decimal (rounded to 3 places), and a percentage.
4. **Calculate Minor Prize Theoretical Probability**:
   - Which die rolls count as odd prime numbers?
   - How many total combinations in the sample space win the Minor Prize?
   - Write $P(\\text{Minor Prize})$ as a simplified fraction and percentage.

---

## Part 2: Experimental Simulation (50 Trials)
A student runs a computer simulation of 50 plays of the carnival game with these recorded outcomes:
- Grand Prize won: **2 times**
- Minor Prize won: **18 times**
- No Prize: **30 times**

5. Calculate the **experimental probability** of winning the Minor Prize from these 50 trials: $\\frac{18}{50}$.
6. Compare the experimental probability with your theoretical probability from Question 4. Are they close? Explain what would happen to the experimental probability if you ran 5,000 trials instead of 50 (Law of Large Numbers).

---

## Part 3: Expected Value & Carnival Profitability
7. Calculate the financial balance sheet for the carnival booth over 100 typical plays:
   - **Revenue**: 100 players pay $\\$2.00$ each $= \\text{?}$
   - **Grand Prize Costs**: Expected wins $= 100 \\times P(\\text{Grand Prize}) \\approx 4.17$ wins (assume 4 prizes awarded at $\\$10.00$ each).
   - **Minor Prize Costs**: Expected wins $= 100 \\times P(\\text{Minor Prize}) \\approx 33.3$ wins (assume 33 prizes awarded at $\\$3.00$ each).
   - Calculate total expected prize payouts.
   - Calculate the carnival booth's expected net profit.
   - Is the game fair to the player, or is the edge in favor of the carnival? Explain.

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1.
   - Spinner outcomes $= 4$.
   - Die outcomes $= 6$.
   - Total sample space $= 4 \\times 6 = \\mathbf{24\\text{ possible outcomes}}$.
2. **Sample Space Grid (24 pairs)**:
   - $(R,1), (R,2), (R,3), (R,4), (R,5), (R,6)$
   - $(B,1), (B,2), (B,3), (B,4), (B,5), (B,6)$
   - $(G,1), (G,2), (G,3), (G,4), (G,5), (G,6)$
   - $(Y,1), (Y,2), (Y,3), (Y,4), (Y,5), (Y,6)$
3. **Grand Prize**:
   - Favorable outcome: only $(G, 6)$ (1 outcome).
   - $P(\\text{Grand Prize}) = \\mathbf{\\frac{1}{24}} \\approx \\mathbf{0.042} = \\mathbf{4.17\\%}$.
4. **Minor Prize**:
   - Odd primes on a die: **3 and 5** (2 numbers).
   - Favorable outcomes: 4 colors $\\times 2$ numbers $= \\mathbf{8\\text{ outcomes}}$:
     $(R,3), (R,5), (B,3), (B,5), (G,3), (G,5), (Y,3), (Y,5)$.
   - $P(\\text{Minor Prize}) = \\frac{8}{24} = \\mathbf{\\frac{1}{3}} \\approx \\mathbf{33.33\\%}$.

### Part 2 Simulation Solutions
5. Experimental probability:
   $$\\frac{18}{50} = \\frac{36}{100} = \\mathbf{36.0\\%}$$
6. Comparison:
   - Theoretical $= 33.3\\%$; Experimental $= 36.0\\%$.
   - The values are close (difference of only $2.7\\%$). By the **Law of Large Numbers**, as the number of trials increases toward 5,000, the experimental relative frequency will converge even closer to the exact theoretical probability of $33.3\\%$.

### Part 3 Profitability Solutions
7.
   - **Revenue**: $100 \\times \\$2.00 = \\mathbf{\\$200.00}$.
   - **Grand Prize Payouts**: $4 \\times \\$10.00 = \\mathbf{\\$40.00}$.
   - **Minor Prize Payouts**: $33 \\times \\$3.00 = \\mathbf{\\$99.00}$.
   - **Total Payouts**: $\\$40.00 + \\$99.00 = \\mathbf{\\$139.00}$.
   - **Net Profit**: $\\$200.00 - \\$139.00 = \\mathbf{+\\$61.00\\text{ profit for carnival}}$.
   - **Fairness Assessment**: The game is not mathematically "fair" (expected value is negative for the player: $-\\$0.61$ per play). The house has a built-in mathematical edge of $\\approx 30.5\\%$, ensuring the carnival raises money for the school.

---

## Deliverables Checklist
- [ ] Part 1 sample space 24-outcome grid and theoretical probabilities.
- [ ] Part 2 experimental vs. theoretical probability analysis with Law of Large Numbers.
- [ ] Part 3 carnival booth 100-trial balance sheet and expected value conclusion.
`
  }
];

for (const item of mathAssignments) {
  const fullPath = path.resolve(item.filePath);
  fs.writeFileSync(fullPath, item.content.trim() + '\n', 'utf-8');
  const wordCount = item.content.trim().split(/\s+/).length;
  console.log(`✓ Enriched Math: ${item.filePath} (${wordCount} words)`);
}
