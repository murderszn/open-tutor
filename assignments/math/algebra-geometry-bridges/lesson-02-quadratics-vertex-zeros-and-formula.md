# Lesson 2: Quadratics — Vertex, Zeros, and the Formula

**Route:** Algebra Route · **Time:** 40–50 minutes · **Reference:** [Three forms of a quadratic](../../../resources/algebra-geometry-bridges-to-trig-and-calc.md#three-forms-of-a-quadratic)

## Learning objectives

By the end of this lesson, you will be able to:
1. Read key graph features directly from standard, factored, and vertex forms of a quadratic.
2. Convert standard form $ax^2 + bx + c$ to vertex form $a(x - h)^2 + k$ by completing the square (for both $a = 1$ and $a \neq 1$).
3. Use the discriminant $\Delta = b^2 - 4ac$ to predict how many real solutions a quadratic equation has.
4. Solve any quadratic equation using the quadratic formula $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.

## Warm-Up (5 minutes)

Answer without expanding or graphing by hand in your [student notebook](student-notebook.md):

1. For $f(x) = 2(x - 3)^2 - 8$, state the vertex $(h, k)$ and compute the $y$-intercept $f(0)$.
2. For $g(x) = -(x + 1)(x - 5)$, state the $x$-intercepts and the $x$-coordinate halfway between them.
3. Expand $(x + 5)^2 - 25$ and notice what cancels.

## Core concept and worked examples (15 minutes)

A quadratic function is like a triangle with three different labels: the **same** curve can be written in three forms, and each form gives a different feature for free:

- **Standard form** $f(x) = ax^2 + bx + c$: reveals $y$-intercept $(0, c)$ and opening direction ($a > 0$ up, $a < 0$ down).
- **Factored form** $f(x) = a(x - r)(x - s)$: reveals $x$-intercepts (zeros) $r$ and $s$, plus axis of symmetry $x = \frac{r+s}{2}$.
- **Vertex form** $f(x) = a(x - h)^2 + k$: reveals the vertex $(h, k)$ and minimum/maximum output $k$.

```text
   Standard: ax² + bx + c
      |                  \
      | complete          \ factor (when rational)
      | the square         \  or quadratic formula
      v                     v
   Vertex: a(x - h)² + k    Factored: a(x - r)(x - s)
```

### Worked example A: Completing the square ($a \neq 1$)

Convert $f(x) = -2x^2 + 12x - 10$ to vertex form and factored form.
1. **To vertex form:** Factor $-2$ from the $x^2$ and $x$ terms:
   $$f(x) = -2(x^2 - 6x) - 10$$
   Half of $-6$ is $-3$, and $(-3)^2 = 9$. Add and subtract $9$ inside the parentheses:
   $$f(x) = -2(x^2 - 6x + 9 - 9) - 10 = -2(x - 3)^2 + 18 - 10 = -2(x - 3)^2 + 8$$
   Notice $-2(-9) = +18$! The vertex is $(3, 8)$; since $a = -2 < 0$, the maximum value is $8$ at $x = 3$.
2. **To factored form:** Factor $-2$ from all terms:
   $$f(x) = -2(x^2 - 6x + 5) = -2(x - 1)(x - 5)$$
   The zeros are $x = 1$ and $x = 5$, whose midpoint is $\frac{1 + 5}{2} = 3$, matching $h = 3$.

### Worked example B: Quadratic formula and discriminant

Solve $2x^2 + 5x + 1 = 0$ and classify its roots.
1. $a = 2, b = 5, c = 1$.
2. Discriminant: $\Delta = b^2 - 4ac = 5^2 - 4(2)(1) = 25 - 8 = 17 > 0$ (two distinct real roots).
3. Quadratic formula:
   $$x = \frac{-5 \pm \sqrt{17}}{2(2)} = \frac{-5 \pm \sqrt{17}}{4}$$

> **Why this bridges to Trigonometry and Calculus:**
> - **Circle equations (Lesson 4):** Completing the square on $x$ and $y$ simultaneously converts expanded circle equations into $(x - h)^2 + (y - k)^2 = r^2$.
> - **Calculus optimization & integration:** The vertex $(h, k)$ gives the exact same extremum that setting the derivative $f'(x) = 2ax + b = 0 \implies x = -\frac{b}{2a}$ finds. Completing the square also rewrites denominators like $x^2 + 4x + 13 = (x + 2)^2 + 9$ for inverse-tangent integrals.

## Practice set (20 minutes)

Work neatly in your [student notebook](student-notebook.md).

### Core practice

1. Given $f(x) = x^2 - 8x + 7$:
   - Write $f(x)$ in **factored form** and state the zeros.
   - Write $f(x)$ in **vertex form** by completing the square and state the vertex.
2. Convert $g(x) = 3x^2 + 12x + 5$ to vertex form. State the vertex and whether $g$ has a minimum or maximum value.
3. Solve $x^2 + 6x + 2 = 0$ by **completing the square** (leave answer in exact radical form).
4. Compute the discriminant $\Delta = b^2 - 4ac$ for each equation and state whether it has $2$, $1$, or $0$ real solutions:
   - (a) $2x^2 - 4x + 2 = 0$
   - (b) $x^2 + 3x + 5 = 0$
   - (c) $3x^2 - x - 4 = 0$
5. Solve $2x^2 - 6x + 1 = 0$ using the quadratic formula. Simplify your radical completely.
6. Write the equation of a parabola in vertex form if its vertex is $(2, 5)$ and it passes through $(4, -3)$.

### Bridge challenge

7. **Calculus optimization preview:** A gardener uses $40\text{ m}$ of fencing to enclose a rectangular plot against an existing stone wall (so fencing is needed on only three sides: two widths $w$ and one length $L$).
   - Express the area $A(w)$ as a quadratic function in standard form.
   - Complete the square to put $A(w)$ in vertex form, then find the maximum area and the dimensions $w$ and $L$ that achieve it.
8. **Geometry & formula structure:**
   - Explain how the axis of symmetry $x = -\frac{b}{2a}$ appears inside $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.
   - Find all values of $k$ such that $x^2 + kx + 9 = 0$ has **exactly one** real solution (meaning its parabola is tangent to the $x$-axis).

## Reflection / check (5 minutes)

In your [student notebook](student-notebook.md):
- Which quadratic form (standard, factored, or vertex) would you choose if you needed (a) the $y$-intercept, (b) the $x$-intercepts, or (c) the minimum value?
- When completing the square on $3x^2 + 12x + 5$, why do we add $12$ (not $4$) outside the parentheses when balancing $-4$ inside?

[Previous: Lesson 1](lesson-01-polynomials-and-factoring.md) · [Unit overview](README.md) · [Next: Lesson 3](lesson-03-exponents-radicals-and-growth.md)
