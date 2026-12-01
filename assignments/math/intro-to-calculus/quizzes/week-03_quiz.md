# Senior Intro to Calculus: Week 3 Review Quiz

**Time:** 20–25 minutes. Use paper, pencil, and a scientific calculator in **radian mode** (no symbolic derivative/integral solvers). Complete **Part A (Core — Explain & Apply)** first; learners on the **Apply** route also complete **Part B (Apply Extension)**.

[Unit overview](../README.md) · [Student notebook](../student-notebook.md)

---

## Part A: Core questions (Explain and Apply routes)

1. **Limits and discontinuity:** Evaluate
   $$\lim_{x \to 3} \frac{x^2 - 9}{x - 3}$$
   State what type of discontinuity the function $f(x) = \frac{x^2 - 9}{x - 3}$ has at $x = 3$, and explain why the limit still exists even though $f(3)$ is undefined.

2. **One-sided limits and continuity:** Suppose a piecewise function is defined by
   $$g(x) = \begin{cases} 2x + 1, & x < 2 \\ 7, & x = 2 \\ x^2 + 1, & x > 2 \end{cases}$$
   Find $\lim_{x\to 2^-} g(x)$, $\lim_{x\to 2^+} g(x)$, and $\lim_{x\to 2} g(x)$. Is $g$ continuous at $x = 2$? Justify using the three-part continuity checklist.

3. **Secant vs. tangent slope:** For $f(x) = x^2 + 1$:
   - (a) Find the average rate of change (secant slope) on the interval $[1, 3]$.
   - (b) Use the difference quotient $\lim_{h \to 0} \frac{f(1+h) - f(1)}{h}$ to find the instantaneous rate of change $f'(1)$.

4. **Derivative rules & tangent line:** Let $h(x) = 2x^3 - 6x + 5\cos x$.
   - (a) Find $h'(x)$.
   - (b) Find the slope of the tangent line at $x = 0$, and write the equation of the tangent line at $(0, h(0))$.

5. **Critical points & First Derivative Test:** Consider $p(x) = x^3 - 3x^2 - 9x + 4$.
   - (a) Find all critical points of $p(x)$.
   - (b) Build a sign chart for $p'(x)$ to classify each critical point as a local maximum, local minimum, or neither.

6. **Riemann sum approximation:** Approximate $\int_0^3 (x^2 + 1)\,dx$ using a **Right Riemann sum** with $n = 3$ equal subintervals ($R_3$). Sketch or list the three rectangle heights and state whether $R_3$ overestimates or underestimates the exact integral on $[0, 3]$.

7. **Fundamental Theorem of Calculus (Part 2):** Evaluate the exact definite integral:
   $$\int_1^4 (3x^2 - 2x + 1)\,dx$$

8. **Signed area reasoning:** Evaluate $\int_0^{2\pi} \sin x\,dx$ without a calculator, and explain geometrically why your result makes sense.

---

## Part B: Apply route extension

9. **Limits at infinity & Product/Quotient/Chain Rules:**
   - (a) Evaluate $\lim_{x \to \infty} \frac{4x^2 - 5x + 1}{2x^2 + 7}$ and state the horizontal asymptote.
   - (b) Differentiate $f(x) = x^2 e^{3x}$.
   - (c) Differentiate $q(x) = \frac{\sin(2x)}{x + 1}$.

10. **Second derivative & concavity:** For $p(x) = x^3 - 3x^2 - 9x + 4$ (from Question 5), find $p''(x)$, locate the inflection point, and determine the intervals where $p$ is concave up and concave down.

11. **Optimization modeling:** A farmer has $120\text{ m}$ of fencing to enclose a rectangular pasture along a straight stone wall (no fence is needed along the stone wall). Find the dimensions of the rectangle that maximize the enclosed area, and verify that your critical point gives a maximum.

12. **FTC Part 1 and total distance traveled:**
    - (a) Find $\frac{d}{dx}\left[\int_2^{x^2} \sqrt{t^3 + 1}\,dt\right]$.
    - (b) A particle moves along a line with velocity $v(t) = t^2 - 4$ (in $\text{m/s}$) for $0 \le t \le 3$. Find both its **net displacement** and its **total distance traveled** on $[0, 3]$.
