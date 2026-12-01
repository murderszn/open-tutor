# Lesson 3: Exponents, Radicals, and Growth Models

**Route:** Algebra Route · **Time:** 40–50 minutes · **Reference:** [Exponents, radicals, and growth vs. linear](../../../resources/algebra-geometry-bridges-to-trig-and-calc.md#exponents-radicals-and-growth-vs-linear)

## Learning objectives

By the end of this lesson, you will be able to:
1. Evaluate and simplify expressions with zero, negative, and rational (fractional) exponents.
2. Convert between radical notation $\sqrt[n]{a^m}$ and Calculus-ready power form $c x^p$.
3. Distinguish linear models (constant differences) from exponential models (constant ratios) using tables and equations.
4. Solve basic exponential equations by matching bases.

## Warm-Up (5 minutes)

Compute or compare in your [student notebook](student-notebook.md):

1. $5^0$
2. $2^{-3}$
3. $\sqrt[3]{64}$
4. Look at the two tables below for $x = 0, 1, 2, 3$:
   - Sequence A: $4, 7, 10, 13$
   - Sequence B: $4, 8, 16, 32$
   How does each sequence move from one term to the next?

## Core concept and worked examples (15 minutes)

Exponents count repeated multiplication, and extending the pattern backward gives zero, negative, and fractional powers:

```text
  2^3 = 8  --(÷2)-->  2^2 = 4  --(÷2)-->  2^1 = 2  --(÷2)-->  2^0 = 1  --(÷2)-->  2^-1 = 1/2
```

- **Zero & negative exponents ($a \neq 0$):** $a^0 = 1$ and $a^{-n} = \frac{1}{a^n}$ (moving a factor across a fraction bar flips the sign of its exponent).
- **Fractional exponents & radicals:**
  $$a^{m/n} = \sqrt[n]{a^m} = (\sqrt[n]{a})^m$$
  The numerator $m$ is the **power**; the denominator $n$ is the **root index**.

### Worked example A: Evaluating fractional and negative exponents

Evaluate $32^{-3/5}$.
1. Apply the negative exponent: $32^{-3/5} = \frac{1}{32^{3/5}}$.
2. Take the $5\text{th}$ root first (smaller numbers!), then cube: $\sqrt[5]{32} = 2$, so $2^3 = 8$.
3. Final value: $\frac{1}{8}$.

### Worked example B: Rewriting for Calculus ($c x^p$ form)

Write $\frac{4}{x^2 \sqrt{x}}$ in the form $c x^p$ (for $x > 0$).
1. Rewrite the radical as a fractional power: $\sqrt{x} = x^{1/2}$.
2. Combine powers in the denominator using the product rule: $x^2 \cdot x^{1/2} = x^{2 + 1/2} = x^{5/2}$.
3. Move $x^{5/2}$ to the numerator with a negative exponent:
   $$\frac{4}{x^{5/2}} = 4x^{-5/2}$$

### Worked example C: Constant differences vs. constant ratios

For equal steps $\Delta x = 1$:
- If consecutive $y$-values have a **constant difference** ($y_{k+1} - y_k = m$), the model is **linear**: $y = mx + b$.
- If consecutive $y$-values have a **constant ratio** ($y_{k+1} / y_k = r$), the model is **exponential**: $y = a \cdot r^x$.

> **Why this bridges to Trigonometry and Calculus:**
> - **Calculus Power Rule:** Taking the derivative of $\frac{1}{\sqrt{x}}$ or $\sqrt[3]{x^2}$ starts by rewriting them as $x^{-1/2}$ and $x^{2/3}$.
> - **Exponential rates of change:** Exponential functions are the only functions whose rate of change is proportional to their current size—the foundation of differential equations and continuous compounding $P e^{rt}$.

## Practice set (20 minutes)

Show every conversion and table check in your [student notebook](student-notebook.md).

### Core practice

1. Evaluate without a calculator:
   - (a) $27^{2/3}$
   - (b) $16^{-3/4}$
   - (c) $\left(\frac{4}{9}\right)^{-1/2}$
2. Simplify using positive exponents only (assume $x > 0, y > 0$):
   - (a) $\frac{12x^5 y^{-2}}{4x^2 y^3}$
   - (b) $\left(3x^{1/2} y^{-2}\right)^2$
3. Rewrite each expression in the form $c x^p$ (for $x > 0$):
   - (a) $\frac{7}{x^4}$
   - (b) $\frac{3}{\sqrt{x}}$
   - (c) $\sqrt[4]{x^3}$
   - (d) $\frac{5}{2\sqrt[3]{x^2}}$
4. Classify each table as **linear**, **exponential**, or **neither** using differences and ratios, and write the equation ($y = mx + b$ or $y = a \cdot r^x$) when linear or exponential:
   - **Table 1:** $(0, 5),\; (1, 11),\; (2, 17),\; (3, 23)$
   - **Table 2:** $(0, 120),\; (1, 96),\; (2, 76.8),\; (3, 61.44)$
   - **Table 3:** $(0, 1),\; (1, 4),\; (2, 9),\; (3, 16)$
5. Solve by rewriting both sides with base $2$: $4^{x - 1} = 32$.

### Bridge challenge

6. **Calculus Power Rule preparation:** Rewrite $f(x) = \frac{x^2 + 3\sqrt{x} - 4}{x}$ ($x > 0$) as a sum/difference of terms in $c x^p$ form by dividing term-by-term.
7. **Common pitfalls:**
   - Use $a = 3$ and $b = 4$ to prove that $\sqrt{a^2 + b^2} \neq a + b$.
   - Explain clearly why $5x^{-2}$ is **not** equal to $\frac{1}{25x^2}$ (and write what each one actually equals).
8. **Linear vs. exponential race:** Account A starts with $\$1{,}000$ and gains $\$150$ per year: $A(t) = 1000 + 150t$. Account B starts with $\$1{,}000$ and grows by $12\%$ per year: $B(t) = 1000(1.12)^t$. Compare $A(t)$ and $B(t)$ at $t = 0, 2, 4, 5, 10$ years (round $B(t)$ to the nearest dollar) and identify the year in the table when Account B first surpasses Account A.

## Reflection / check (5 minutes)

In your [student notebook](student-notebook.md):
- In $a^{m/n}$, which number tells you the root and which tells you the power? Which is usually easier to apply first when evaluating by hand?
- Summarize how you test a data table to tell linear growth apart from exponential growth.

[Previous: Lesson 2](lesson-02-quadratics-vertex-zeros-and-formula.md) · [Unit overview](README.md) · [Next: Lesson 4](lesson-04-circles-arcs-and-coordinate-equations.md)
