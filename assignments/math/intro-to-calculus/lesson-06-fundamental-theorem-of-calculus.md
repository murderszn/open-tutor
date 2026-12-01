# Lesson 6: Antiderivatives and the Fundamental Theorem of Calculus

**Time:** 50 minutes. **Goal:** Find antiderivatives and indefinite integrals, evaluate definite integrals via FTC Part 2, differentiate accumulation integrals via FTC Part 1, and distinguish net displacement from total distance traveled. **Materials:** Paper, pencil, calculator in radian mode, and the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html).

[Unit overview](README.md) · [Student notebook](student-notebook.md) · [Reference: Fundamental Theorem of Calculus](../../../resources/intro-to-calculus.md#8-antiderivatives-and-the-fundamental-theorem-of-calculus)

---

## Start here — 5 minutes

In Lesson 5, estimating the area under $y = x^2$ on $[0, 2]$ took summing dozens of rectangles. Yet if you track the accumulated area $A(x) = \int_0^x t^2\,dt$ as the right wall $x$ slides outward, how fast is the area growing? Just the height of the curve $x^2$ times the tiny width!

That means $A'(x) = x^2$—so the **area function** $A(x)$ is an **antiderivative** of $x^2$! Derivatives and integrals are inverse operations.

---

## Learn — 20 minutes

### 1. Antiderivatives and indefinite integrals

A function $F(x)$ is an **antiderivative** of $f(x)$ if $F'(x) = f(x)$. Because any constant differentiates to $0$, adding $+C$ captures *every* antiderivative:

$$\int f(x)\,dx = F(x) + C$$

Core formulas (always differentiate your result to verify!):
- **Reverse Power Rule ($n \neq -1$):** $\int x^n\,dx = \frac{x^{n+1}}{n+1} + C$
- **Constant:** $\int k\,dx = kx + C$
- **Trig & Exponential:** $\int \cos x\,dx = \sin x + C$, $\quad \int \sin x\,dx = -\cos x + C$, $\quad \int e^x\,dx = e^x + C$.

### 2. Fundamental Theorem of Calculus (FTC)

Suppose $f$ is continuous on $[a, b]$:

- **FTC Part 2 (Exact definite integrals):** If $F$ is any antiderivative of $f$ ($F' = f$), then
  $$\int_a^b f(x)\,dx = F(b) - F(a) = \Big[F(x)\Big]_a^b$$
  *Worked example:* $\int_0^2 x^2\,dx = \left[\frac{x^3}{3}\right]_0^2 = \frac{2^3}{3} - \frac{0^3}{3} = \frac{8}{3} \approx 2.6667$.

- **FTC Part 1 (Derivative of an accumulation function):**
  $$\frac{d}{dx}\left[\int_a^x f(t)\,dt\right] = f(x)$$
  If the upper limit is a function $g(x)$, apply the Chain Rule:
  $$\frac{d}{dx}\left[\int_a^{g(x)} f(t)\,dt\right] = f(g(x)) \cdot g'(x)$$

### 3. Net change vs. total distance traveled

For velocity $v(t) = s'(t)$ on $[a, b]$:
- **Net change (displacement):** $\Delta s = \int_a^b v(t)\,dt = s(b) - s(a)$. Negative velocity cancels positive velocity.
- **Total distance traveled:** $\int_a^b |v(t)|\,dt$. Find where $v(t) = 0$ to split $[a, b]$ into intervals where $v(t)$ has constant sign, integrate each piece, and sum their absolute values!

---

## Try it with the lab — 10 minutes

1. Open **Tab 3** in the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html) and test **`4 − x²`** on **`a = 0, b = 2`**. Read the displayed antiderivative $F(x) = 4x - \frac{x^3}{3}$ and verify $F(2) - F(0)$ by hand.
2. Now open **Tab 4: Calculus Challenge** and complete all **8 interactive problems** (covering limits, tangent slope, derivative rules, critical points, and FTC integrals) to check your readiness for the [Week 3 review quiz](quizzes/week-03_quiz.md)!

---

## Practice by route — 15 minutes

Write complete antiderivative steps and evaluations in your [student notebook](student-notebook.md#6-fundamental-theorem-of-calculus).

### Explain route (complete 1–4)

1. Find the general antiderivative (indefinite integral, include $+C$):
   - (a) $\int (6x^2 - 4x + 5)\,dx$
   - (b) $\int (3\cos x + 2e^x)\,dx$
2. Evaluate each definite integral using FTC Part 2:
   - (a) $\int_1^3 (2x + 3)\,dx$
   - (b) $\int_0^2 (3x^2 - 1)\,dx$
3. Compare your Lesson 5 Riemann sums ($L_4, R_4, M_4$) for $\int_0^2 x^2\,dx$ against the exact FTC value $\frac{8}{3}$. Which estimate was closest?
4. A faucet pours water into an initially empty tank at rate $r(t) = 4t + 2$ liters/minute for $0 \le t \le 5$. How much water enters the tank during the 5 minutes?

### Apply route (complete 1–4 above, plus 5–8)

5. Evaluate using FTC Part 2:
   - (a) $\int_0^{\pi/2} (2\sin x + \cos x)\,dx$
   - (b) $\int_1^4 \left(\sqrt{x} - \frac{2}{x^2}\right)\,dx$ *(rewrite powers first!)*
6. Use FTC Part 1 to differentiate:
   - (a) $A(x) = \int_3^x (t^4 - 5\cos t)\,dt$
   - (b) $B(x) = \int_1^{x^3} \frac{1}{t^2 + 1}\,dt$
7. **Net change vs. total distance:** A particle has velocity $v(t) = 2t - 4\text{ m/s}$ for $0 \le t \le 5$.
   - (a) Find the net displacement on $[0, 5]$.
   - (b) Find the total distance traveled on $[0, 5]$ (split at $t = 2$).
8. Find the particular antiderivative $F(x)$ satisfying $F'(x) = 3x^2 + e^x$ and $F(0) = 5$.

---

## Exit check — 5 minutes

1. Why do we write $+C$ on an indefinite integral $\int f(x)\,dx$, yet $+C$ disappears in $\int_a^b f(x)\,dx = F(b) - F(a)$?
2. What is $\frac{d}{dx}\left[\int_0^x \cos(t^2)\,dt\right]$?
3. When can net displacement $\int_a^b v(t)\,dt$ equal $0$ even though total distance traveled is positive?

[Previous: Riemann sums and definite integrals](lesson-05-riemann-sums-and-definite-integrals.md) · [Next: Week 3 Review Quiz](quizzes/week-03_quiz.md)
