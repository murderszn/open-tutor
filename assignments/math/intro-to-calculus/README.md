# Senior Intro to Calculus: Limits, Derivatives, and Integrals

Discover how calculus solves the two classic problems of continuous change: finding an **instantaneous rate of change** (the tangent slope) and measuring **exact net accumulation** (the area under a curve), then unifying them through the **Fundamental Theorem of Calculus**. This six-lesson senior introduction requires solid algebra and basic trigonometry; no prior calculus experience is needed.

## Choose your route

Select either the **Explain** or **Apply** route based on your current comfort with algebraic manipulation and trigonometry. Both routes build geometric intuition with the interactive lab before advancing to symbolic rules.

| Route | Expected starting skills | Required work |
|---|---|---|
| **Explain** | Linear slope ($m = \frac{\Delta y}{\Delta x}$), basic factoring, function notation $f(x)$, unit-circle $\sin x$ and $\cos x$ in radians | Conceptual explanations with graphs and tables, direct/factored limits, difference quotient for quadratics, Power/Sum/trig/exponential derivatives, First Derivative sign charts, Left/Right/Midpoint Riemann sums, and FTC Part 2 on polynomials |
| **Apply** | Explain skills plus rational expressions, multi-term expansion $f(x+h)$, function composition $f(g(x))$, and solving quadratic/trig equations | All Explain work plus one-sided & infinity limits, algebraic difference-quotient derivations, Product, Quotient, and Chain Rules, Second Derivative concavity tests, constrained optimization problems, FTC Part 1, and net change vs. total distance traveled |

Do the readiness warm-up below before Lesson 1. If a specific algebra or trig step feels rusty, review [Algebra and trigonometry readiness](../../../resources/intro-to-calculus.md#2-algebra-and-trigonometry-readiness) in place.

---

## Readiness warm-up (10–15 minutes)

Try these five quick checks in your [student notebook](student-notebook.md#0-readiness-warm-up) before starting Lesson 1 (calculator optional; angles in radians):

1. **Slope:** Find the slope of the line through $(1, 3)$ and $(4, 15)$, and write the line's equation in point-slope form.
2. **Factoring $0/0$ setups:** Factor $x^2 - 9$ and $x^2 - 5x + 6$. Simplify $\frac{x^2 - 9}{x - 3}$ for $x \neq 3$.
3. **Expanding $f(x+h)$:** For $f(x) = x^2 + 2x$, expand and simplify $f(x+h) - f(x)$.
4. **Exponents & radicals:** Rewrite $\frac{1}{x^3}$ and $\sqrt{x}$ using rational or negative exponents ($x^p$).
5. **Radians check:** Evaluate $\sin(0)$, $\cos(0)$, $\sin(\pi/2)$, and $\cos(\pi)$.

*(Answers and brief refreshers are in the [teacher answer key](answer-key.md#readiness-warm-up).)*

---

## Lesson sequence

Plan six sessions of 45–55 minutes across three weeks (two sessions per week), plus 20–25 minutes at the end of Week 3 for the [Week 3 review quiz](quizzes/week-03_quiz.md).

| Week | Lesson | Main evidence |
|---|---|---|
| 1 | [1. Limits and continuity](lesson-01-limits-and-continuity.md) | Estimate limits numerically/graphically, factor $0/0$ holes, classify discontinuities, and find horizontal asymptotes |
| 1 | [2. Secant to tangent and derivatives](lesson-02-secant-to-tangent-and-derivatives.md) | Shrink secant step $h \to 0$ in the difference quotient, interpret velocity/slope, and test differentiability |
| 2 | [3. Derivative rules: power, product, quotient, chain](lesson-03-derivative-rules-power-product-chain.md) | Apply differentiation rules (including $\sin x$, $\cos x$, $e^x$) and write tangent line equations |
| 2 | [4. Curve sketching and optimization](lesson-04-curve-sketching-and-optimization.md) | Locate critical points, classify extrema and concavity, and solve constrained optimization models |
| 3 | [5. Riemann sums and definite integrals](lesson-05-riemann-sums-and-definite-integrals.md) | Compute Left, Right, and Midpoint Riemann sums and interpret signed area $\int_a^b f(x)\,dx$ |
| 3 | [6. Fundamental Theorem of Calculus](lesson-06-fundamental-theorem-of-calculus.md) | Find antiderivatives, apply FTC Parts 1 & 2, and separate net change from total distance traveled |

---

## Interactive lab and offline materials

- **Interactive HTML/SVG Lab:** Open the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html) in any modern browser. It runs **100% offline** with four interactive workspaces:
  1. **Limits & Secant → Tangent** — inspect removable holes and asymptotes, drag $x_0$ and $h$, animate $h \to 0$, and watch the numerical difference quotient table converge.
  2. **Derivative & Optimization** — explore synchronized $f(x)$ / $f'(x)$ graphs and the classic open-top box volume optimization ($V(x) = x(12-2x)^2$).
  3. **Riemann Sums & Definite Integral (FTC)** — compare Left, Right, and Midpoint rectangles ($n = 2$ to $60$) against exact FTC values $F(b)-F(a)$ and approximation error.
  4. **Calculus Challenge** — 8 self-checking visual and symbolic problems with hints and explanations.
- **No extra hardware needed:** Graph paper, pencil, and a scientific calculator (in **radian mode**) cover every written exercise.

---

## Deliverables

Record all work privately in your [student notebook](student-notebook.md):

1. Readiness warm-up checks and Lesson 1 limit/continuity classification table.
2. Secant-to-tangent numerical table and difference-quotient derivative work (Lesson 2).
3. Derivative rule drills and tangent line equation derivations (Lesson 3).
4. First/second derivative sign chart and full optimization solution with diagram and units (Lesson 4).
5. Left, Right, and Midpoint Riemann sum tables with exact FTC comparison (Lesson 5–6).
6. Completed [Week 3 review quiz](quizzes/week-03_quiz.md) and post-quiz correction notes.

---

## Rubric

Score each criterion 0–3: **3** accurate and clearly justified independently, **2** mostly accurate with minor arithmetic slip or one prompt, **1** partial setup requiring guidance, **0** not yet demonstrated. Grade only the selected route's required tasks, then review misconceptions and revise.

| Criterion | Evidence for 3 points |
|---|---|
| **Limits and continuity** | Correctly reads one-sided/two-sided limits, resolves $0/0$ holes algebraically, and identifies continuity failures accurately |
| **Derivatives and rules** | Connects secant slope to $\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}$, differentiates accurately using route rules, and writes valid tangent lines |
| **Analysis and optimization** | Finds critical points, justifies extrema/concavity via sign changes or $f''$, and solves a constrained optimization problem with units |
| **Integrals and FTC** | Computes Riemann sums accurately, explains signed area, and applies antiderivatives and FTC (plus total distance for Apply) cleanly |

Total: 12 possible points.

---

## Directory and planning links

- `lesson-01-*.md` through `lesson-06-*.md` — full lesson guides with worked examples, lab explorations, route practice, and exit checks.
- [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html) — offline interactive visual lab.
- [Offline calculus reference guide](../../../resources/intro-to-calculus.md) — consolidated formulas, rules, and pitfalls.
- [Student notebook](student-notebook.md) and [Week 3 review quiz](quizzes/week-03_quiz.md) — reusable blank learner templates.
- [Teacher guide](teacher-guide.md) — pacing, route guidance, misconception diagnostics, and lab walkthroughs.
- [Teacher answer key](answer-key.md) — complete worked solutions for the readiness warm-up, all six lessons, and every quiz item.
- [Resource pack](resource-pack.md) — focused search queries, video links, and vetted open textbooks.
