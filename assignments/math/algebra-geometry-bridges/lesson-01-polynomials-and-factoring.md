# Lesson 1: Polynomials and Factoring

**Route:** Algebra Route · **Time:** 35–45 minutes · **Reference:** [Polynomial factoring patterns](../../../resources/algebra-geometry-bridges-to-trig-and-calc.md#polynomial-factoring-patterns)

## Learning objectives

By the end of this lesson, you will be able to:
1. Extract the greatest common factor (GCF) before applying other factoring methods.
2. Recognize and factor difference of squares, perfect-square trinomials, and general quadratics $ax^2 + bx + c$.
3. Solve polynomial equations using the zero-product property.
4. Cancel common factors in rational expressions while preserving excluded domain values (the Calculus "hole" skill).

## Warm-Up (5 minutes)

Expand each product mentally or on scratch paper in your [student notebook](student-notebook.md). Notice the pattern created by each multiplication—factoring runs these arrows in reverse.

1. $3x(2x - 5)$
2. $(x - 4)(x + 4)$
3. $(2x + 3)^2$
4. Evaluate $3(2 - 2)(2 + 5)$ without expanding.

## Core concept and worked examples (15 minutes)

Factoring turns a **sum** of terms into a **product** of factors. Always follow this decision order:

```text
  Start: Polynomial expression
           |
           v
  1. Factor out the GCF first!
           |
           v
  2. Count the remaining terms:
     +-- 2 terms --> Difference of squares?  a² - b² = (a - b)(a + b)
     |               (Note: a² + b² does NOT factor over the reals)
     |
     +-- 3 terms --> Perfect square?  a² ± 2ab + b² = (a ± b)²
                 --> General trinomial ax² + bx + c:
                     use sum/product (a = 1) or AC grouping (a ≠ 1)
```

### Worked example A: GCF + special pattern

Factor $5x^3 - 45x$ completely.
1. **GCF first:** Both terms share $5x$, so $5x^3 - 45x = 5x(x^2 - 9)$.
2. **Check the inside factor:** $x^2 - 9 = x^2 - 3^2$ is a difference of squares.
3. **Final factored form:** $5x(x - 3)(x + 3)$.

### Worked example B: General trinomial ($a \neq 1$) with AC grouping

Factor $4x^2 + 11x - 3$.
1. Compute $ac = 4(-3) = -12$ and $b = 11$.
2. Find two integers that multiply to $-12$ and add to $11$: $12$ and $-1$.
3. Split the middle term and factor by grouping:
   $$4x^2 + 12x - x - 3 = 4x(x + 3) - 1(x + 3) = (4x - 1)(x + 3)$$

### Worked example C: Zero-product property

Solve $2x^2 - 5x = 3$.
1. **Set equal to $0$ first:** $2x^2 - 5x - 3 = 0$.
2. **Factor ($ac = -6$, pair $-6$ and $1$):**
   $$2x^2 - 6x + x - 3 = 2x(x - 3) + 1(x - 3) = (2x + 1)(x - 3) = 0$$
3. **Set each factor to zero:** $2x + 1 = 0 \implies x = -\frac{1}{2}$, or $x - 3 = 0 \implies x = 3$.

> **Why this bridges to Trigonometry and Calculus:**
> - **Calculus limits:** When direct substitution gives $\frac{0}{0}$ (like $\frac{x^2 - 4}{x - 2}$ at $x = 2$), factoring the numerator into $(x - 2)(x + 2)$ reveals and cancels the common factor, locating the removable hole at $(2, 4)$.
> - **Trigonometric equations:** Equations such as $2\sin^2\theta - 5\sin\theta - 3 = 0$ factor identically to $2u^2 - 5u - 3 = 0$.

## Practice set (15–20 minutes)

Show every factoring and checking step in your [student notebook](student-notebook.md).

### Core practice

1. Factor out the GCF, then factor completely: $12x^3 - 18x^2 + 6x$.
2. Factor using difference of squares: $25x^2 - 64$.
3. Factor the perfect-square trinomial: $4x^2 + 20x + 25$.
4. Factor the trinomial: $x^2 - 7x - 18$.
5. Factor using AC grouping: $6x^2 - 13x + 6$.
6. Solve using the zero-product property: $x^2 - 5x = 24$.
7. Solve using the zero-product property: $3x^2 + 10x = 8$.

### Bridge challenge

8. **Calculus rational hole:** Simplify $f(x) = \frac{x^2 - 9}{x^2 - x - 6}$ by factoring numerator and denominator. State all excluded $x$-values, write the simplified formula, and find the coordinates $(x, y)$ of the hole.
9. **Trigonometry substitution:** Let $u = \sin\theta$. Factor $2\sin^2\theta - \sin\theta - 1 = 0$ and list the two possible values of $\sin\theta$.
10. **Error analysis:** A learner sees $x(x - 4) = 12$ and writes "$x = 12$ or $x - 4 = 12$." Explain in one or two sentences why this fails, then solve $x(x - 4) = 12$ correctly.

## Reflection / check (5 minutes)

In your [student notebook](student-notebook.md):
- Summarize in one sentence why pulling out the GCF should always be step 1.
- Explain why canceling $(x - 3)$ in problem 8 does **not** make $x = 3$ part of the domain of $f(x)$.
- Check your work against the [answer key](answer-key.md) only after completing all items, or review with your teacher.

[Unit overview](README.md) · [Next: Lesson 2](lesson-02-quadratics-vertex-zeros-and-formula.md)
