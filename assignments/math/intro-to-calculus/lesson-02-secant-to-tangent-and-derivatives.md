# Lesson 2: Secant to Tangent and Derivatives

**Time:** 45–50 minutes. **Goal:** Connect average rate of change (secant slope) to instantaneous rate of change (tangent slope) using the difference quotient $\lim_{h \to 0}\frac{f(x+h)-f(x)}{h}$, interpret derivatives as slope and velocity, and test when a function is differentiable. **Materials:** Paper, pencil, calculator, and the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html).

[Unit overview](README.md) · [Student notebook](student-notebook.md) · [Reference: derivatives](../../../resources/intro-to-calculus.md#4-secant-lines-tangent-lines-and-the-derivative)

---

## Start here — 5 minutes

A car travels $120\text{ km}$ in $2\text{ hours}$. Its **average velocity** is $\frac{120}{2} = 60\text{ km/h}$. Yet the speedometer did not stay glued to $60\text{ km/h}$ the whole trip—at a stoplight it read $0$, and on the highway it read $95$. How can you measure speed at a *single instant* when $\Delta t = 0$ would make $\frac{\Delta s}{\Delta t} = \frac{0}{0}$?

---

## Learn — 15 minutes

### 1. Average rate of change (secant line)

Between two points $(x_0, f(x_0))$ and $(x_0 + h, f(x_0 + h))$, the **average rate of change** is the slope of the **secant line** slicing across the curve:

$$m_{\text{sec}} = \frac{f(x_0 + h) - f(x_0)}{(x_0 + h) - x_0} = \frac{f(x_0 + h) - f(x_0)}{h}$$

This fraction is called the **difference quotient**.

### 2. Instantaneous rate of change (tangent line & derivative)

To capture the exact steepness at $x_0$, shrink the horizontal step $h$ closer and closer to $0$ without letting $h = 0$. The secant line pivots into the **tangent line**, and its slope is the **derivative** $f'(x_0)$:

$$f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}$$

**Worked example (algebraic difference quotient):** Find $f'(x)$ for $f(x) = x^2 - 3x$.

1. Compute $f(x + h) = (x + h)^2 - 3(x + h) = x^2 + 2xh + h^2 - 3x - 3h$.
2. Subtract $f(x)$:
   $$f(x+h) - f(x) = (x^2 + 2xh + h^2 - 3x - 3h) - (x^2 - 3x) = 2xh + h^2 - 3h$$
3. Factor out $h$ and cancel ($h \neq 0$):
   $$\frac{f(x+h) - f(x)}{h} = \frac{h(2x + h - 3)}{h} = 2x + h - 3$$
4. Take the limit as $h \to 0$:
   $$f'(x) = \lim_{h \to 0} (2x + h - 3) = 2x - 3$$

So at $x = 2$, the tangent slope is $f'(2) = 2(2) - 3 = 1$.

### 3. Slope, velocity, and differentiability

- **Interpretations:** On a graph of $y = f(x)$, $f'(x_0)$ is the **tangent slope**. If $s(t)$ gives position in meters at time $t$ seconds, then $s'(t) = v(t)$ is **instantaneous velocity** in $\text{m/s}$.
- **Differentiability requires continuity (plus smoothness):** If $f'(c)$ exists, $f$ must be continuous at $c$. However, a continuous curve still fails to be differentiable at $x = c$ if it has:
  - A **sharp corner or cusp** (like $f(x) = |x|$ at $x = 0$, where left slope $= -1$ and right slope $= +1$), or
  - A **vertical tangent** (like $f(x) = x^{1/3}$ at $x = 0$, where slopes shoot to $+\infty$).

---

## Try it with the lab — 10 minutes

Open **Tab 1: Limits & Secant → Tangent** in the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html):

1. Choose **`x²`** and set `x₀ = 2.0`.
2. Start at `h = 1.0`, then press **"Animate h → 0"** (or drag `h` down through `0.5`, `0.1`, `0.01` and test `-0.01`).
3. Watch the dashed secant line rotate onto the solid cobalt tangent line, and copy the numerical limit table into your [student notebook](student-notebook.md#2-secant-to-tangent-and-derivatives). What number does the difference quotient converge to?
4. Switch to **`0.25x³ − 1.5x`** and move `x₀` to `1.4` (roughly $\sqrt{2} \approx 1.414$). Observe what happens to the tangent line near a valley!

---

## Practice by route — 15 minutes

Record full steps in your [student notebook](student-notebook.md#2-secant-to-tangent-and-derivatives).

### Explain route (complete 1–4)

1. For $f(x) = x^2$, compute the average rate of change on $[1, 3]$ and on $[1, 1.5]$.
2. Use the difference quotient $\lim_{h \to 0} \frac{f(x+h)-f(x)}{h}$ to find $f'(x)$ for $f(x) = 3x^2 + 1$, then evaluate $f'(2)$.
3. A ball's height in meters after $t$ seconds is $s(t) = 20t - 5t^2$. Use the difference quotient (or test small $h$) to find its average velocity on $[1, 2]$ and its instantaneous velocity at $t = 1\text{ s}$. Include units.
4. Is $f(x) = |x - 4|$ continuous at $x = 4$? Is it differentiable at $x = 4$? Explain using left-hand and right-hand slopes.

### Apply route (complete 1–4 above, plus 5–7)

5. Use the algebraic difference quotient $\lim_{h \to 0}\frac{f(x+h)-f(x)}{h}$ to find $f'(x)$ for $f(x) = \frac{1}{x}$ (hint: combine fractions in the numerator using common denominator $x(x+h)$).
6. Use the difference quotient to find $f'(x)$ for $f(x) = \sqrt{x}$ (for $x > 0$) by multiplying numerator and denominator by the conjugate $\sqrt{x+h} + \sqrt{x}$.
7. Sketch or describe three distinct reasons why a function $f$ can fail to be differentiable at $x = c$, giving one concrete example of each.

---

## Exit check — 5 minutes

1. Geometrically, what line has slope $\frac{f(x_0+h)-f(x_0)}{h}$, and what line has slope $\lim_{h\to 0}\frac{f(x_0+h)-f(x_0)}{h}$?
2. If $C(t)$ is the total cost (in dollars) to manufacture $t$ bicycles, what are the units and meaning of $C'(50) = 185$?
3. True or false: "Every continuous function is differentiable everywhere." Give a counterexample if false.

[Previous: Limits and continuity](lesson-01-limits-and-continuity.md) · [Next: Derivative rules](lesson-03-derivative-rules-power-product-chain.md)
