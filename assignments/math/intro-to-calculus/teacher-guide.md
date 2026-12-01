# Senior Intro to Calculus: Teacher Guide

An instructor and mentor guide for the [six-lesson calculus module](README.md). Designed for one-on-one tutoring or small senior cohorts; keep learner notebooks, scores, and schedules private. All core explanations and formulas are consolidated in the [offline calculus reference guide](../../../resources/intro-to-calculus.md).

---

## Pacing and route selection

Schedule **six 45–55 minute sessions** across three weeks (two lessons per week), reserving **20–25 minutes** at the end of Week 3 for the [Week 3 review quiz](quizzes/week-03_quiz.md).

Choose the route after checking the [readiness warm-up](README.md#readiness-warm-up-1015-minutes):

- **Explain route:** Best when the learner handles linear slopes, basic quadratic factoring, and function evaluation comfortably, yet needs extra support with multi-step rational algebra or trigonometric identities. Focuses on graphical/numerical intuition, factoring $0/0$ limits, quadratic difference quotients, Power/Sum/trig/exponential derivatives, First Derivative sign charts, Riemann sum tables, and FTC Part 2 on polynomials.
- **Apply route:** Best when the learner smoothly manipulates rational expressions, expands $f(x+h)$, composes $f(g(x))$, and solves quadratic/trig equations. Adds one-sided & infinity limits, rational/radical difference quotients, Product/Quotient/Chain Rules, Second Derivative concavity analysis, constrained optimization modeling, FTC Part 1, and net change vs. total distance traveled.

> **Readiness rule:** If the warm-up reveals a gap in factoring, negative/fractional exponents, or radian unit-circle values, spend 15 minutes reviewing [Algebra and trigonometry readiness](../../../resources/intro-to-calculus.md#2-algebra-and-trigonometry-readiness) before starting Lesson 1.

### Optional 90-minute overview

For a single-sitting conceptual preview of the unit:

| Minutes | Topic | Focus & Lab Tab |
|---:|---|---|
| 15 | Limits & $0/0$ holes | Lab Tab 1: `(x² - 1)/(x - 1)` hole vs. `1/x` asymptote |
| 20 | Secant → tangent | Lab Tab 1: animate `h → 0` on `x²`, derive $2x$ |
| 15 | Derivative rules | Power rule, $\sin x$, $\cos x$, $e^x$, and tangent line |
| 15 | Extrema & optimization | Lab Tab 2: Curve stack + Open-Top Box peak at $x = 2$ |
| 15 | Riemann sums & FTC | Lab Tab 3: compare $L_4, R_4, M_4$ vs. exact $F(b)-F(a)$ |
| 10 | Synthesis & quiz preview | Lab Tab 4: work 2–3 Challenge items together |

---

## Using the interactive lab effectively

Open [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html) offline in any modern browser. Ask the learner to **predict before moving sliders**:

1. **Tab 1 (Limits & Secant → Tangent):** Before pressing **Animate h → 0**, ask whether the secant slope at $x_0 = 2$ on $x^2$ with $h = 1$ will be *larger* or *smaller* than the tangent slope. Have them verify with negative $h$ as well to reinforce two-sided convergence.
2. **Tab 2 (Derivative & Optimization):** In **Curve & Derivative Stack**, cover the bottom $f'(x)$ graph conceptually first—ask where the top curve goes flat ($f'=0$), rises ($f'>0$), and falls ($f'<0$), then trace the vertical probe across both graphs. In **Open-Top Box Optimization**, ask why $x=6$ makes $V(6)=0$ even though $V'(6)=0$ too!
3. **Tab 3 (Riemann Sums & FTC):** Start at $n = 4$ so every rectangle is easy to verify by hand, then push $n \to 60$ to illustrate $\lim_{n\to\infty}$. Point out the **Approximation Error** card showing why Midpoint beats Left and Right on smooth curves.
4. **Tab 4 (Calculus Challenge):** Treat it as low-stakes formative practice before the paper-and-pencil [Week 3 review quiz](quizzes/week-03_quiz.md).

---

## Common misconceptions to listen for

| Misconception | What to say / re-teach |
|---|---|
| *"$\frac{0}{0}$ means the limit does not exist."* | "$0/0$ is an invitation to factor or simplify. Plugging in $x=1$ checks the *dot*; the limit checks the *neighborhood* around $x=1$." |
| *"$\lim_{x\to c} f(x)$ must equal $f(c)$."* | Show a hole with a displaced dot: "A limit looks left and right along the road; $f(c)$ is whether a manhole cover is in place." |
| *"$(fg)' = f'g'$ and $(f/g)' = f'/g'$."* | Test with $f(x)=x$ and $g(x)=x$: $(x^2)' = 2x$, whereas $f'g' = 1\cdot 1 = 1 \neq 2x$. |
| *"Forgetting the inner derivative in Chain Rule."* | Always circle the inner expression first: "Differentiate the outer shell, freeze the inside, then multiply by the inside's derivative." |
| *"Calculator left in degree mode."* | Have the learner check $\sin(\pi/2)$: if it does not return $1$, switch immediately to **RAD**. |
| *"Confusing $\int \sin x\,dx$ sign or dropping $+C$."* | Require a 5-second check: differentiate the antiderivative back to verify it matches the integrand. |
| *"Treating net displacement as total distance."* | Draw $v(t)$ crossing the $t$-axis: area below the axis represents backward travel, so net change subtracts it while total distance adds $|v(t)|$. |

---

## Assessment and feedback

- Check work against the [teacher answer key](answer-key.md) after each lesson's Exit Check rather than waiting until Week 3.
- Grade the completed [student notebook](student-notebook.md) and [Week 3 review quiz](quizzes/week-03_quiz.md) using the [4-criterion rubric](README.md#rubric) (only score the learner's selected route).
- If a learner misses a core concept (such as setting $f'(x) = 0$ without checking a sign change, or misreading signed area), revisit the matching lab tab together and allow revision before recording final rubric scores.
