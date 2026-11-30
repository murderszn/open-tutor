# 💻 Grade 4 — Step-by-Step Algorithm Card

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
   A robot starts at coordinate $(1, 1)$ facing North on a $5 	imes 5$ grid. It executes this algorithm:
   ```text
   1. Move Forward 3 steps
   2. Turn Right 90 degrees
   3. Move Forward 2 steps
   4. Turn Right 90 degrees
   5. Move Forward 1 step
   ```
   - What $(x, y)$ coordinate does the robot end on?
   - What direction is the robot currently facing?

2. **Debugging Challenge (Find the 2 Bugs):**
   A programmer wrote this algorithm to make breakfast cereal, but it causes a mess:
   ```text
   Step 1: Pour milk into bowl.
   Step 2: Place bowl on table.
   Step 3: Pour cereal from box.
   Step 4: Eat with a fork.
   ```
   - Identify the **two logical bugs** in this sequence.
   - Rewrite the 4 steps in the correct, clean order with the right utensil.

3. **Writing a Loop Algorithm:**
   Instead of writing "Walk 1 step" ten times, programmers use a loop.
   Write an algorithm for drawing a **Square** on screen using a "Repeat 4 times" block. (Hint: Specify steps forward and turn angle in degrees).

4. **Conditional Logic (If / Else):**
   Write a 4-step algorithm for a smart traffic light at a pedestrian crosswalk using at least one `IF / THEN / ELSE` statement.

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
   - Moves North 3 steps $ightarrow (1, 4)$.
   - Turns Right $ightarrow$ facing East.
   - Moves East 2 steps $ightarrow (3, 4)$.
   - Turns Right $ightarrow$ facing South.
   - Moves South 1 step $ightarrow mathbf{(3, 3)}$.
   - Final direction: **Facing South**.
2. **Debugging:**
   - Bug 1: Pouring milk in Step 1 before placing the bowl on the table causes milk to spill onto the floor. Also, pouring cereal *after* milk often causes milk splash.
   - Bug 2: Step 4 says "Eat with a fork"—cereal and milk require a spoon.
   - Corrected sequence: 1) Place clean bowl on table. 2) Pour cereal into bowl. 3) Pour milk over cereal. 4) Eat with a spoon.
3. **Square Algorithm:**
   ```text
   Repeat 4 times:
     Move forward 100 pixels
     Turn right 90 degrees
   ```
4. **Traffic Light Conditional:**
   ```text
   Step 1: Keep traffic light GREEN for cars.
   Step 2: IF pedestrian button is pressed THEN
             Turn light YELLOW for 4 seconds,
             Turn light RED for cars,
             Turn WALK sign ON for 20 seconds
           ELSE
             Continue showing GREEN for cars.
   ```
5. **Algorithm Card Rubric:** Includes clear input, sequential numbered steps, at least one conditional or loop, and clear stopping point.

</details>

---

## 📋 Deliverable Checklist
- [ ] Grid coordinate and direction answered for Problem 1.
- [ ] Both bugs identified and rewritten sequence for Problem 2.
- [ ] Loop algorithm for square written in Problem 3.
- [ ] Traffic light conditional logic written in Problem 4.
- [ ] Completed Algorithm Card created for Problem 5.
