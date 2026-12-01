# Teacher Guide: Algebra & Geometry Bridges to Trigonometry and Calculus

This guide supports instructors, tutors, and self-directed learners using the [Algebra & Geometry Bridges unit](README.md) and its offline [reference guide](../../../resources/algebra-geometry-bridges-to-trig-and-calc.md).

## Pacing and route options

Plan **35–50 minutes per lesson** plus **20–25 minutes** for the [Week 2 review quiz](quizzes/week-02_quiz.md). Choose the schedule that matches the learner's immediate preparation needs:

| Track | Schedule | Lessons & Quiz |
|---|---|---|
| **Full Bridge (2 weeks)** | Week 1: Lessons 1 & 2 · Week 2: Lessons 3, 4 & Quiz (Parts A + B) | Recommended before starting Trigonometry, Precalculus, or Calculus |
| **Algebra Route only (1.5 weeks)** | Lessons 1, 2, 3 + Quiz Part A (Items 1–6) | Best when algebraic manipulation, quadratics, or exponent laws are the main bottleneck |
| **Geometry Route only (1–2 sessions)** | Lesson 4 (+ quick review of completing the square from Lesson 2) + Quiz Part B (Items 7–10) | Best when transitioning from coordinate/Euclidean geometry into unit-circle Trigonometry |

*Tip:* If a Geometry Route learner stumbles on completing the square in Lesson 4, run Worked Example A from [Lesson 2](lesson-02-quadratics-vertex-zeros-and-formula.md) as a 10-minute warm-up first.

## Common misconceptions and fixes

| Lesson | Frequent misconception | Quick diagnostic check | How to re-teach |
|---|---|---|---|
| **1. Factoring** | Applying the zero-product property before setting the equation to $0$ (e.g., $x(x-4)=12 \implies x=12$). | Ask: "Pick two numbers whose product is $12$. Does either have to be $12$?" ($3 \times 4 = 12$!) | Emphasize that **zero** is special: only $A \cdot B = 0$ forces a factor to be zero. Move all terms to one side first. |
| **1. Factoring** | Treating $a^2 + b^2$ as $(a + b)^2$, or canceling across sums like $\frac{x^2 - 9}{x - 3} = x - 3$? | Have the learner plug in $x = 3$ into both the original and simplified expressions. | Point out that $0/0$ is undefined; canceling $(x-3)$ leaves a **hole** at $(3, 6)$, not a filled point. |
| **2. Quadratics** | Sign error in vertex form $(x - h)^2$: reading $(x + 4)^2 - 11$ as vertex $(+4, -11)$. | Ask: "What value of $x$ makes the squared term equal $0$?" | $x = -4$ makes $(x + 4)^2 = 0$, so $h = -4$. Compare against $a(x - h)^2 + k$. |
| **2. Quadratics** | Forgetting to multiply by $a$ when balancing completing the square (e.g., $2(x^2 - 6x + 9) - 9$ instead of $-18$). | Check by expanding the vertex form back to standard form. | Always do a 10-second mental expansion check of the constant term. |
| **3. Exponents** | Distributing exponents or roots over addition: $\sqrt{a^2 + b^2} = a + b$ or $(x + 2)^2 = x^2 + 4$. | Plug in $a = 3, b = 4$ (a $3$-$4$-$5$ right triangle): $\sqrt{9+16} = 5 \neq 7$. | Keep a sticky-note reminder: powers and roots distribute over **multiplication and division**, never addition or subtraction. |
| **3. Exponents** | Attaching a negative exponent to a numerical coefficient: rewriting $4x^{-3}$ as $\frac{1}{4x^3}$. | Ask: "What is directly to the left of the exponent $-3$?" | Without parentheses, $-3$ applies only to $x$: $4x^{-3} = \frac{4}{x^3}$, while $(4x)^{-3} = \frac{1}{64x^3}$. |
| **4. Circles** | Reading $(x + 3)^2 + (y - 4)^2 = 25$ as center $(3, -4)$ and radius $25$. | Ask what $(x, y)$ makes both squared distances zero, and remind them the right side is $r^2$. | Center is $(-3, 4)$ and $r = \sqrt{25} = 5$. Verify one point like $(-3, 9)$ is distance $5$ away. |
| **4. Circles** | Confusing radians with degrees in $s = r\theta$ (computing $s = 9 \cdot 40 = 360$). | Ask whether an arc of $40^\circ$ on a $9\text{ cm}$ circle can be longer than the entire circumference $18\pi \approx 56.5\text{ cm}$! | Sanity-check every arc length against full circumference $2\pi r$ and always convert degrees to radians first. |

## Differentiation

### Extra scaffolding (when foundational fluency is still building)

- **Lesson 1:** Start with area-model (box/grid) multiplication and reverse-box factoring before moving to symbolic AC grouping.
- **Lesson 2:** Stick to monic quadratics ($a = 1$, even $b$) for the first three completing-the-square examples before introducing $a \neq 1$.
- **Lesson 3:** Use a side-by-side "Calculator / Mental Check" column when evaluating $a^{m/n}$ (e.g., compute $\sqrt[n]{a}$ first, then raise to $m$).
- **Lesson 4:** Use a physical string cut to radius length $r$ to wrap around a drawn circle and physically see why just over $6$ radii ($2\pi \approx 6.28$) fit around the circumference.

### Extension prompts (for learners ready for immediate Trig & Calculus)

- **Lesson 1:** Connect factoring to rational limits by estimating $\frac{x^2 - 9}{x - 3}$ at $x = 2.9, 2.99, 3.01$, and solving $2\cos^2\theta + \cos\theta - 1 = 0$ for $\theta \in [0, 2\pi)$.
- **Lesson 2:** Derive the quadratic formula by completing the square on $ax^2 + bx + c = 0$ symbol-by-symbol.
- **Lesson 3:** Show why $y = a \cdot r^x$ has constant **percentage** growth $\frac{y_{k+1} - y_k}{y_k} = r - 1$, and preview continuous compounding $A(t) = P e^{rt}$.
- **Lesson 4:** Plot $(r\cos\theta, r\sin\theta)$ for $\theta = 0, \frac{\pi}{6}, \frac{\pi}{4}, \frac{\pi}{3}, \frac{\pi}{2}$ on Desmos or graph paper and derive the sector area formula $A = \frac{1}{2}r^2\theta$ from $\frac{\theta}{2\pi} \cdot \pi r^2$.

## Rubric and grading guidance

Use the four-criterion rubric in [the unit overview](README.md#rubric):
- Grade **only** the criteria for the learner's selected route (9 points for Algebra Route, 6 points for Geometry Route, 12 points for both).
- Focus on **process evidence** in the [student notebook](student-notebook.md) and [Week 2 review quiz](quizzes/week-02_quiz.md): a minor arithmetic slip with valid method scores **2** rather than **0** or **1**.
- When a learner scores **1** on any criterion, pair them with the matching section in the [reference guide](../../../resources/algebra-geometry-bridges-to-trig-and-calc.md), work one parallel problem together, and allow a quick revision pass before recording the final score.
- Keep full worked solutions in the [answer key](answer-key.md) separate from the learner until each practice set or quiz is complete.
