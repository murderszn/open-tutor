# 💻 Grade 7 — Algorithm & Flowchart Design

**Subject:** STEM & Computer Science · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Computer Science Principles & Algorithms](../../../../resources/computer-parts-custom-pc.md)

---

## 🎯 Learning Goal
Design, trace, and evaluate algorithms using standard ANSI flowcharts, pseudocode, and mathematical analysis of linear search versus binary search time complexity.

---

## 📚 Computer Science Concepts

- **Pseudocode:** A plain-language, structured representation of computer code that uses standard programming constructs (`FOR`, `WHILE`, `IF / ELSE`, `RETURN`).
- **Flowchart Standard Symbols:**
  - *Oval / Capsule:* Terminator (Start / End).
  - *Rectangle:* Process / Computation (e.g. `x = x + 1`).
  - *Diamond:* Decision / Branching (True / False question).
  - *Parallelogram:* Input / Output (e.g. `Read temperature`, `Display message`).
- **Search Complexity:**
  - **Linear Search ($O(N)$):** Checks every item one by one from index $0$ to $N-1$.
  - **Binary Search ($O(log_2 N)$):** In a *sorted* list, inspects the midpoint and divides the remaining search space in half each step.

---

## ✍️ Questions & Algorithm Challenges

1. **Binary Search Trace:**
   You have this sorted array of 15 numbers:
   `[2, 5, 8, 12, 16, 23, 38, 45, 56, 67, 78, 82, 89, 95, 99]`
   You are searching for the target value **$78$**.
   - Step 1: What is the middle element and its index? Is $78$ greater than or less than this element?
   - Step 2: What is the new sub-array searched? What is the new middle element?
   - Step 3: How many total comparisons did binary search require to find $78$?
   - How many comparisons would linear search have required?

2. **Thermostat Flowchart Design:**
   Draw or construct a text-based flowchart for a smart home thermostat maintaining a target temperature of $70^circ	ext{F}$ with a $2^circ$ deadband (hysteresis) to prevent short-cycling:
   - If current temp $T < 68^circ	ext{F}$, turn Furnace ON.
   - If current temp $T > 72^circ	ext{F}$, turn AC ON.
   - If $68^circ	ext{F} le T le 72^circ	ext{F}$, turn Furnace and AC OFF.
   - Use correct symbols (Terminator, Sensor Input, Decision diamonds, Process boxes).

3. **Pseudocode Algorithm Writing:**
   Write clean pseudocode for finding both the **maximum** number and the **average** of an array of numbers called `scores` containing $N$ integers. Use a loop.

4. **Time Complexity Comparison:**
   Fill in the table comparing maximum steps needed in the worst-case scenario:
   | List Size ($N$) | Linear Search ($N$ steps) | Binary Search ($lceillog_2 Nceil$ steps) |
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
   - Step 1: Middle index = $7$, element is **$45$**. Target $78 > 45$, so eliminate lower half (indices 0–7). New range is indices 8–14: `[56, 67, 78, 82, 89, 95, 99]`.
   - Step 2: Middle index = $8 + lfloor(14-8)/2floor = 11$, element is **$82$**. Target $78 < 82$, so eliminate upper half. New range is indices 8–10: `[56, 67, 78]`.
   - Step 3: Middle index = $8 + lfloor(10-8)/2floor = 9$, element is **$67$**. Target $78 > 67$. New range is index 10: `[78]`.
   - Step 4: Element at index 10 is **$78$** $ightarrow$ Match found!
   - Total comparisons: **4 comparisons**.
   - Linear search comparison: $78$ is at index 10 (the 11th item), so linear search requires **11 comparisons**.
2. **Thermostat Logic:**
   - Start $ightarrow$ Read $T$ from sensor $ightarrow$ Decision: Is $T < 68$?
     - YES $ightarrow$ Process: Turn Heater ON, AC OFF $ightarrow$ Wait 60s $ightarrow$ Loop back.
     - NO $ightarrow$ Decision: Is $T > 72$?
       - YES $ightarrow$ Process: Turn AC ON, Heater OFF $ightarrow$ Wait 60s $ightarrow$ Loop back.
       - NO $ightarrow$ Process: Turn Heater OFF, AC OFF $ightarrow$ Wait 60s $ightarrow$ Loop back.
3. **Pseudocode:**
   ```text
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
   ```
4. **Complexity Table:**
   | List Size ($N$) | Linear Search | Binary Search |
   | :--- | :--- | :--- |
   | 16 items | 16 steps | **4 steps** |
   | 1,024 items | 1,024 steps | **10 steps** |
   | 1,000,000 items | 1,000,000 steps | **20 steps** |
   - Binary search relies on halving the remaining search space based on whether the target is higher or lower than the midpoint. If the list is unsorted, a number could be anywhere, so halving might discard the target.
5. **Errors:**
   - Syntax error: A grammar or spelling mistake in the code (e.g. forgetting a closing parenthesis `print("hello"` or typing `whille`). The interpreter halts immediately.
   - Logic error: Code is syntactically valid and runs, but the math or logic is flawed (e.g. writing `average = totalSum * N` instead of division).

</details>

---

## 📋 Deliverable Checklist
- [ ] Complete binary search step-by-step trace showing indices and values.
- [ ] Flowchart diagram or structured representation for thermostat.
- [ ] Clean pseudocode with loop and variables for max and average.
- [ ] Completed search complexity table.
