# Lesson 5: Riemann Sums and Definite Integrals

**Time:** 45–50 minutes. **Goal:** Connect distance traveled under changing velocity to area under a curve, compute Left, Right, and Midpoint Riemann sums, and interpret signed area notation $\int_a^b f(x)\,dx$ and definite integral properties. **Materials:** Paper, pencil, calculator, and the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html).

[Unit overview](README.md) · [Student notebook](student-notebook.md) · [Reference: Riemann sums & integrals](../../../resources/intro-to-calculus.md#7-riemann-sums-and-definite-integrals)

---

## Start here — 5 minutes

If you jog at a constant speed of $3\text{ m/s}$ for $10\text{ s}$, you cover $3 \times 10 = 30\text{ m}$—the area of a $10 \times 3$ rectangle under the horizontal line $v(t) = 3$.

What if you accelerate smoothly so $v(t) = t^2$? You can no longer multiply one height by the total time. Instead, we slice time into narrow intervals, treat speed as roughly constant on each slice, and add up the areas of thin rectangles.

---

## Learn — 15 minutes

### 1. Partitioning an interval and building Riemann sums

To approximate the area under $y = f(x)$ on $[a, b]$ using $n$ equal-width rectangles:

1. Find the rectangle width:
   $$\Delta x = \frac{b - a}{n}$$
2. List the grid points: $x_0 = a,\; x_1 = a + \Delta x,\; x_2 = a + 2\Delta x,\; \dots,\; x_n = b$.
3. Pick a sample point $x_i^*$ inside each subinterval $[x_{i-1}, x_i]$ and sum the rectangle areas:
   - **Left Riemann sum ($L_n$):** height $= f(x_{i-1})$ (uses left endpoints $x_0, x_1, \dots, x_{n-1}$).
   - **Right Riemann sum ($R_n$):** height $= f(x_i)$ (uses right endpoints $x_1, x_2, \dots, x_n$).
   - **Midpoint Riemann sum ($M_n$):** height $= f\left(\frac{x_{i-1}+x_i}{2}\right)$ (uses subinterval midpoints).

$$S_n = \sum_{i=1}^n f(x_i^*)\,\Delta x = \Delta x\Big[f(x_1^*) + f(x_2^*) + \dots + f(x_n^*)\Big]$$

**Overestimates vs. underestimates:** When $f$ is **increasing** on $[a, b]$, left rectangles sit beneath the curve (**$L_n$ underestimates**) and right rectangles stick above it (**$R_n$ overestimates**). When $f$ is **decreasing**, the roles reverse!

### 2. The definite integral and signed area

Letting the number of rectangles $n \to \infty$ (so $\Delta x \to 0$) produces the exact **definite integral**:

$$\int_a^b f(x)\,dx = \lim_{n \to \infty} \sum_{i=1}^n f(x_i^*)\,\Delta x$$

- **Notation:** $\int$ is the integral sign (an elongated S for *sum*), $a$ and $b$ are the **limits of integration**, $f(x)$ is the **integrand**, and $dx$ indicates the variable of integration (representing an infinitesimal width $\Delta x$).
- **Signed area:** If $f(x)$ dips below the $x$-axis ($f(x) < 0$), rectangles have negative height, so that region counts as **negative area**:
  $$\int_a^b f(x)\,dx = (\text{Area above } x\text{-axis}) - (\text{Area below } x\text{-axis})$$

### 3. Essential properties of definite integrals

- **Zero-width interval:** $\int_a^a f(x)\,dx = 0$
- **Reversing limits:** $\int_b^a f(x)\,dx = -\int_a^b f(x)\,dx$
- **Linearity:** $\int_a^b [c\,f(x) \pm g(x)]\,dx = c\int_a^b f(x)\,dx \pm \int_a^b g(x)\,dx$
- **Interval additivity:** $\int_a^c f(x)\,dx + \int_c^b f(x)\,dx = \int_a^b f(x)\,dx$

---

## Try it with the lab — 10 minutes

Open **Tab 3: Riemann Sums & Definite Integral (FTC)** in the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html):

1. Select **`x²`**, set bounds **`a = 0`** and **`b = 2`**, and set rectangle count **`n = 4`**.
2. Toggle between **Left**, **Right**, and **Midpoint**. Record $L_4$, $R_4$, and $M_4$ in your [student notebook](student-notebook.md#5-riemann-sums-and-definite-integrals), along with the **Approximation Error** for each.
3. Slowly drag `n` from `4` up to `60`. Watch how all three methods close in on the exact FTC value $\frac{8}{3} \approx 2.6667$.
4. Switch to **`0.5x + 1`** or **`4 − x²`** and set `a = -2, b = 3` (if available) or observe how negative values of $4 - x^2$ above $x = 2$ reduce the signed integral!

---

## Practice by route — 15 minutes

Record full tables and reasoning in your [student notebook](student-notebook.md#5-riemann-sums-and-definite-integrals).

### Explain route (complete 1–4)

1. Approximate $\int_0^4 (2x + 1)\,dx$ using $n = 4$ rectangles with:
   - (a) Left Riemann sum $L_4$
   - (b) Right Riemann sum $R_4$
   - (c) Midpoint Riemann sum $M_4$
   *(Verify your work geometrically—since $y = 2x + 1$ is a trapezoid on $[0, 4]$, find the exact area too!)*
2. A runner's velocity is recorded every $2$ seconds:

| $t$ (s) | $0$ | $2$ | $4$ | $6$ |
|---|---:|---:|---:|---:|
| $v(t)$ (m/s) | $1.5$ | $3.0$ | $4.0$ | $3.5$ |

Estimate total distance traveled on $[0, 6]$ using $L_3$ and $R_3$ (with $\Delta t = 2\text{ s}$).
3. Use geometry (triangles/rectangles, no formulas needed yet) to evaluate $\int_{-2}^{4} (x - 1)\,dx$ as signed area.
4. Explain why $R_n$ is *always* smaller than $L_n$ for a strictly decreasing function on $[a, b]$.

### Apply route (complete 1–4 above, plus 5–7)

5. Approximate $\int_1^3 \frac{1}{x}\,dx$ using $M_4$ (Midpoint sum with $n = 4$). Give your answer as a fraction or to 4 decimal places.
6. Given $\int_0^5 f(x)\,dx = 12$, $\int_2^5 f(x)\,dx = 7$, and $\int_0^2 g(x)\,dx = -3$, use integral properties to evaluate:
   - (a) $\int_0^2 f(x)\,dx$
   - (b) $\int_0^2 [4f(x) - 2g(x)]\,dx$
   - (c) $\int_5^0 f(x)\,dx$
7. Let $f(x)$ be continuous and decreasing on $[1, 5]$. Order $L_{10}$, $R_{10}$, and $\int_1^5 f(x)\,dx$ from smallest to largest, and explain how the Midpoint error behaves relative to $L_{10}$ and $R_{10}$ when $f$ is concave up or linear.

---

## Exit check — 5 minutes

1. If you split $[2, 8]$ into $n = 12$ equal subintervals, what is $\Delta x$?
2. If $\int_0^4 f(x)\,dx = -5$, what does that tell you about the regions above vs. below the $x$-axis on $[0, 4]$?
3. If $\int_1^3 f(x)\,dx = 6$ and $\int_3^7 f(x)\,dx = -2$, what is $\int_1^7 f(x)\,dx$?

[Previous: Curve sketching and optimization](lesson-04-curve-sketching-and-optimization.md) · [Next: Fundamental Theorem of Calculus](lesson-06-fundamental-theorem-of-calculus.md)
