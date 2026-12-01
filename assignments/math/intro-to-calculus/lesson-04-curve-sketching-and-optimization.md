# Lesson 4: Curve Sketching and Optimization

**Time:** 50 minutes. **Goal:** Locate critical points where $f'(x) = 0$ or is undefined, classify local extrema with the First Derivative Test, analyze concavity and inflection points using $f''(x)$, and solve real-world constrained optimization problems. **Materials:** Paper, pencil, calculator, and the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html).

[Unit overview](README.md) · [Student notebook](student-notebook.md) · [Reference: curve sketching & optimization](../../../resources/intro-to-calculus.md#6-curve-sketching-and-optimization)

---

## Start here — 5 minutes

You have a $12\text{ cm} \times 12\text{ cm}$ square sheet of cardboard. You cut an identical $x \times x$ square from each of the four corners and fold up the sides to make an open-top box.
- If $x$ is tiny ($x = 0.2$), the base is wide, yet the box is paper-thin—small volume.
- If $x$ is huge ($x = 5.8$), the box is tall, yet the base shrinks to a tiny sliver—also small volume.

Somewhere in between, the box hits **maximum volume**. Where—and why is the slope $V'(x)$ equal to zero right at the peak?

---

## Learn — 20 minutes

### 1. Critical points and the First Derivative Test

Because $f'(x)$ measures slope:
- Where **$f'(x) > 0$**, $f$ is **increasing**.
- Where **$f'(x) < 0$**, $f$ is **decreasing**.
- A **critical point** is an interior point $c$ in the domain of $f$ where **$f'(c) = 0$** (horizontal tangent) or **$f'(c)$ is undefined** (such as a corner or vertical tangent).

To classify a critical point $c$, test the sign of $f'(x)$ just left and just right of $c$ (**First Derivative Test**):
- $f'$ changes **$+ \to -$** (rising then falling) $\implies$ **local maximum** at $c$.
- $f'$ changes **$- \to +$** (falling then rising) $\implies$ **local minimum** at $c$.
- $f'$ does not change sign $\implies$ **neither** maximum nor minimum (for instance, $f(x) = x^3$ at $x = 0$).

### 2. Second derivative, concavity, and inflection points

Differentiating $f'(x)$ gives the **second derivative** $f''(x)$, which measures how the *slope itself* is changing:
- **$f''(x) > 0$** $\implies$ **concave up** (curve bends upward like a cup; tangent lines lie *below* the curve).
- **$f''(x) < 0$** $\implies$ **concave down** (curve bends downward like an arch; tangent lines lie *above* the curve).
- **Inflection point:** A point on the curve where concavity switches from up to down or down to up (candidates occur where $f''(x) = 0$ or $f''(x)$ is undefined, *provided* $f''$ actually changes sign).
- **Second Derivative Test:** At a critical point where $f'(c) = 0$, if $f''(c) > 0$ (concave up), $f(c)$ is a **local minimum**; if $f''(c) < 0$ (concave down), $f(c)$ is a **local maximum**.

### 3. Five-step optimization example (Open-top box)

From the $12 \times 12$ square with $x \times x$ corner cuts, folding up the flaps leaves base $(12 - 2x)$ by $(12 - 2x)$ and height $x$:
1. **Objective:** $V(x) = x(12 - 2x)^2 = x(144 - 48x + 4x^2) = 4x^3 - 48x^2 + 144x$.
2. **Feasible domain:** Side lengths must be positive, so $0 < x < 6$.
3. **Differentiate & critical points:**
   $$V'(x) = 12x^2 - 96x + 144 = 12(x^2 - 8x + 12) = 12(x - 2)(x - 6)$$
   Setting $V'(x) = 0$ gives $x = 2$ and $x = 6$. Only **$x = 2$** lies inside $(0, 6)$.
4. **Verify maximum:** $V''(x) = 24x - 96$, so $V''(2) = 48 - 96 = -48 < 0$ (concave down $\implies$ **maximum**).
5. **Answer with units:** Cut **$2\text{ cm}$** squares to get an $8\text{ cm} \times 8\text{ cm} \times 2\text{ cm}$ box with maximum volume **$V(2) = 2(8)^2 = 128\text{ cm}^3$**.

---

## Try it with the lab — 10 minutes

Open **Tab 2: Derivative & Optimization** in the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html):

1. In **Curve & Derivative Stack**, select **`x³ − 3x² + 2`**. Drag the `x` probe across $[-1, 3]$ and record where $f'(x) = 0$ and where $f'(x)$ is positive vs. negative in your [student notebook](student-notebook.md#4-curve-sketching-and-optimization).
2. Switch the mode toggle to **Open-Top Box Optimization**. Slide corner cut `x` from `0.5` to `5.0`, watch the 2D sheet and the $V(x)$ / $V'(x)$ graph simultaneously, and verify that peak volume $128$ occurs precisely where $V'(2) = 0$.

---

## Practice by route — 15 minutes

Show sign charts, derivative checks, and units in your [student notebook](student-notebook.md#4-curve-sketching-and-optimization).

### Explain route (complete 1–3)

1. For $f(x) = x^2 - 6x + 5$:
   - Find $f'(x)$ and the critical point.
   - Make a sign chart for $f'(x)$ to show where $f$ is decreasing vs. increasing, and classify the critical point.
2. For $g(x) = x^3 - 3x + 2$:
   - Find both critical points where $g'(x) = 0$.
   - Use a sign chart for $g'(x)$ to identify the local maximum and local minimum (give both coordinates $(x, g(x))$).
3. **Fencing optimization (guided):** A gardener has $40\text{ m}$ of fencing to build a rectangular plot of width $x$ and length $y$ (all 4 sides fenced). Since $2x + 2y = 40$, we have $y = 20 - x$. Maximize the area $A(x) = x(20 - x)$ on $0 < x < 20$, and verify your answer.

### Apply route (complete 1–3 above, plus 4–6)

4. For $g(x) = x^3 - 3x + 2$ (from Question 2), find $g''(x)$, determine where $g$ is concave up and concave down, and locate any inflection point.
5. **Critical point where $f'$ is undefined:** Find all critical points of $h(x) = 3x^{2/3} - 2x$ on $[-1, 4]$, and classify any local extrema using a sign chart for $h'(x)$.
6. **Three-sided fencing optimization:** A rectangular corral with $200\text{ m}$ of fencing borders a straight river (no fence along the river) and is split down the middle by one extra fence perpendicular to the river, creating two side-by-side pens. Find the overall outer dimensions that maximize total enclosed area, and verify using $A''$.

---

## Exit check — 5 minutes

1. If $f'(3) = 0$ and $f'(x)$ changes from negative to positive at $x = 3$, does $f$ have a local maximum, local minimum, or inflection point at $x = 3$?
2. If $f'(2) = 0$ and $f''(2) = -10$, what does the Second Derivative Test tell you about $x = 2$?
3. Why must you check the feasible domain (such as $0 < x < 6$) in an optimization problem?

[Previous: Derivative rules](lesson-03-derivative-rules-power-product-chain.md) · [Next: Riemann sums and definite integrals](lesson-05-riemann-sums-and-definite-integrals.md)
