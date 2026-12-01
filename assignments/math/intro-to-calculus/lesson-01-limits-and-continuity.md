# Lesson 1: Limits and Continuity

**Time:** 45–50 minutes. **Goal:** Estimate limits numerically and graphically, resolve indeterminate $0/0$ holes algebraically, classify discontinuities using one-sided limits, and find horizontal asymptotes with limits at infinity. **Materials:** Paper, pencil, scientific calculator, and the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html).

[Unit overview](README.md) · [Student notebook](student-notebook.md) · [Reference: limits and continuity](../../../resources/intro-to-calculus.md#3-limits-and-continuity)

---

## Start here — 5 minutes

Suppose you walk half the distance to a wall on each step: $1\text{ m}$, then $\frac{1}{2}\text{ m}$, then $\frac{1}{4}\text{ m}$, and so on. Will any single finite step hit the wall, or does your position simply get *arbitrarily close* to the wall?

That distinction—"what happens **near** a target" versus "what happens **at** the target"—is the exact foundation of a **limit**.

---

## Learn — 15 minutes

### 1. Numerical, graphical, and algebraic limits

We write $\lim_{x \to c} f(x) = L$ when $f(x)$ gets arbitrarily close to $L$ as $x$ approaches $c$ from *both* sides ($x < c$ and $x > c$), regardless of whether $f(c)$ is defined.

- **Direct substitution first:** If $f(x)$ is well-behaved at $x = c$ (like polynomials or non-zero denominators), plug $x = c$ straight in:
  $$\lim_{x \to 3} (2x^2 - 5x + 1) = 2(3)^2 - 5(3) + 1 = 4$$
- **Indeterminate form $0/0$ (removable hole):** Look at $f(x) = \frac{x^2 - 1}{x - 1}$ near $x = 1$. Plugging in $x = 1$ gives $\frac{0}{0}$, so $f(1)$ is undefined. Yet factoring reveals a common factor:
  $$\lim_{x \to 1} \frac{x^2 - 1}{x - 1} = \lim_{x \to 1} \frac{(x - 1)(x + 1)}{x - 1} = \lim_{x \to 1} (x + 1) = 2$$
  The graph is the line $y = x + 1$ with an open **hole** at $(1, 2)$.

### 2. One-sided limits and types of discontinuities

- **Left-hand limit:** $\lim_{x \to c^-} f(x)$ uses $x < c$.
- **Right-hand limit:** $\lim_{x \to c^+} f(x)$ uses $x > c$.
- The two-sided limit $\lim_{x \to c} f(x)$ exists **only** if both one-sided limits exist and match at the same finite number.

A function is **continuous at $x = c$** when all three checks pass: (1) $f(c)$ is defined, (2) $\lim_{x \to c} f(x)$ exists, and (3) $\lim_{x \to c} f(x) = f(c)$. When one fails, you get one of three classic discontinuities:

| Discontinuity | Example | Behavior near $c$ |
|---|---|---|
| **Removable (hole)** | $f(x) = \frac{x^2-1}{x-1}$ at $x = 1$ | Left and right limits both equal $2$, but $f(1)$ is missing (or redefined elsewhere) |
| **Jump** | Piecewise step function at $x = 2$ | Left limit $\neq$ right limit (e.g., $3$ from left, $5$ from right); two-sided limit **DNE** |
| **Infinite** | $f(x) = \frac{1}{x}$ at $x = 0$ | $\lim_{x\to 0^-} \frac{1}{x} = -\infty$ and $\lim_{x\to 0^+} \frac{1}{x} = +\infty$; vertical asymptote |

### 3. Limits at infinity and horizontal asymptotes

To see end behavior as $x \to \infty$ or $x \to -\infty$, divide every term in a rational expression by the highest power of $x$ in the denominator:

$$\lim_{x \to \infty} \frac{3x^2 + 5}{2x^2 - x + 4} = \lim_{x \to \infty} \frac{3 + \frac{5}{x^2}}{2 - \frac{1}{x} + \frac{4}{x^2}} = \frac{3 + 0}{2 - 0 + 0} = \frac{3}{2}$$

Because the limit is $\frac{3}{2}$, the line $y = \frac{3}{2}$ is a **horizontal asymptote**.

---

## Try it with the lab — 10 minutes

Open the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html) and stay on **Tab 1: Limits & Secant → Tangent**:

1. Select the function **`(x² − 1)/(x − 1) [hole at x=1]`** and set `x₀ = 1.0`.
2. Notice the open circle at $(1, 2)$ on the SVG graph. Drag the `h` slider from `1.0` toward `0.01`, then from `-1.0` toward `-0.01`. Record the values of $f(1+h)$ in your [student notebook](student-notebook.md#1-limits-and-continuity).
3. Now select **`1/x [asymptote]`** and inspect $x_0 = 0.2$ versus $x_0 = -0.2$ (or watch $f(x_0+h)$ jump across $x = 0$). Explain in one sentence why $\lim_{x \to 0} \frac{1}{x}$ does not exist.

---

## Practice by route — 15 minutes

Write full steps in your [student notebook](student-notebook.md#1-limits-and-continuity).

### Explain route (complete 1–4)

1. Evaluate $\lim_{x \to 2} (x^3 - 4x + 7)$ using direct substitution.
2. Evaluate $\lim_{x \to 4} \frac{x^2 - 16}{x - 4}$ by factoring. What feature appears on the graph at $x = 4$?
3. Let $f(x) = \begin{cases} x + 2, & x < 1 \\ 5, & x \ge 1 \end{cases}$. Find $\lim_{x \to 1^-} f(x)$, $\lim_{x \to 1^+} f(x)$, and $\lim_{x \to 1} f(x)$. Name the discontinuity at $x = 1$.
4. Explain in your own words the difference between "$f(c) = 5$" and "$\lim_{x \to c} f(x) = 5$."

### Apply route (complete 1–4 above, plus 5–7)

5. Factor and evaluate $\lim_{x \to -2} \frac{x^2 - x - 6}{x^2 - 4}$.
6. Evaluate $\lim_{x \to 3^-} \frac{2}{x - 3}$ and $\lim_{x \to 3^+} \frac{2}{x - 3}$ (state $+\infty$ or $-\infty$). What type of discontinuity occurs at $x = 3$?
7. Find the horizontal asymptote of $g(x) = \frac{5x^2 - 3x + 1}{10x^2 + 4}$ by evaluating $\lim_{x \to \infty} g(x)$ and $\lim_{x \to -\infty} g(x)$.

---

## Exit check — 5 minutes

1. Does $\lim_{x \to 5} \frac{x^2 - 25}{x - 5}$ exist, even though plugging in $x = 5$ gives $0/0$? If so, what is its value?
2. If $\lim_{x \to 2^-} f(x) = 4$, $\lim_{x \to 2^+} f(x) = 4$, and $f(2) = 9$, is $f$ continuous at $x = 2$? Which continuity condition fails?
3. What is $\lim_{x \to \infty} \frac{7x + 1}{x^2 + 3}$?

[Next: Secant to tangent and derivatives](lesson-02-secant-to-tangent-and-derivatives.md)
