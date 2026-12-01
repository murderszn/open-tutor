# Senior Intro to Calculus — Limits, Derivatives, and Integrals

A self-contained, offline reference guide to the core ideas of differential and integral calculus: limits and continuity, secant-to-tangent slopes, derivative rules, curve sketching and optimization, Riemann sums, definite integrals, and the Fundamental Theorem of Calculus.

[Six-lesson unit](../assignments/math/intro-to-calculus/README.md) · [Interactive Calculus Lab](../assignments/math/intro-to-calculus/resources/calculus-tangent-area-lab/index.html) · [Teacher guide](../assignments/math/intro-to-calculus/teacher-guide.md) · [Resource pack](../assignments/math/intro-to-calculus/resource-pack.md)

---

## 1. The Two Big Questions of Calculus

Algebra and trigonometry excel at static snapshots: the slope of a straight line, the area of a rectangle, or the height of a curve at a single instant. **Calculus** extends those tools to things that change continuously.

1. **The Tangent Problem (Differential Calculus):** How fast is a quantity changing at *one exact instant*? Geometrically, what is the slope of a curve at a single point?
2. **The Area Problem (Integral Calculus):** How much total change accumulates over an interval when the rate itself keeps changing? Geometrically, what is the exact signed area between a curve and the horizontal axis?

The surprise at the heart of calculus—captured by the **Fundamental Theorem of Calculus**—is that these two problems are exact opposites of each other, like multiplication and division.

---

## 2. Algebra and Trigonometry Readiness

Before working with limits and derivatives, make sure these core skills feel comfortable:

- **Slope and lines:** Slope between two points $(x_1, y_1)$ and $(x_2, y_2)$ is $m = \frac{y_2 - y_1}{x_2 - x_1}$. Point-slope form for a line through $(x_0, y_0)$ with slope $m$ is $y - y_0 = m(x - x_0)$.
- **Factoring & simplifying rational expressions:**
  - Difference of squares: $a^2 - b^2 = (a - b)(a + b)$
  - Quadratic factoring: $x^2 + bx + c = (x + p)(x + q)$ where $p+q=b$ and $pq=c$
  - Difference of cubes: $a^3 - b^3 = (a - b)(a^2 + ab + b^2)$
- **Function notation & expanding:** Evaluating $f(x+h)$ means replacing every $x$ in $f(x)$ with $(x+h)$. For example, if $f(x) = x^2 - 3x$, then $f(x+h) = (x+h)^2 - 3(x+h) = x^2 + 2xh + h^2 - 3x - 3h$.
- **Exponents & radicals:** $x^{-n} = \frac{1}{x^n}$, $\sqrt{x} = x^{1/2}$, $\sqrt[n]{x^m} = x^{m/n}$, and $e^0 = 1$.
- **Special trigonometric values (in radians):** Calculus *always* measures angles in **radians** so derivative formulas stay clean.

| $\theta$ (radians) | $0$ | $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ | $\pi$ |
|---|---:|---:|---:|---:|---:|---:|
| $\sin\theta$ | $0$ | $\frac{1}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{\sqrt{3}}{2}$ | $1$ | $0$ |
| $\cos\theta$ | $1$ | $\frac{\sqrt{3}}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{1}{2}$ | $0$ | $-1$ |

---

## 3. Limits and Continuity

### What a limit means

The expression

$$\lim_{x \to c} f(x) = L$$

reads: *"As $x$ gets arbitrarily close to $c$ (from both sides, without needing to equal $c$), $f(x)$ gets arbitrarily close to $L$."*

A limit depends only on the behavior of $f(x)$ **near** $c$, never on the value $f(c)$ itself.

### One-sided limits

- **Left-hand limit:** $\lim_{x \to c^-} f(x)$ approaches $c$ using values $x < c$.
- **Right-hand limit:** $\lim_{x \to c^+} f(x)$ approaches $c$ using values $x > c$.
- **Two-sided existence rule:** $\lim_{x \to c} f(x) = L$ exists if and only if both one-sided limits exist and are equal:

$$\lim_{x \to c^-} f(x) = \lim_{x \to c^+} f(x) = L$$

If the left-hand and right-hand limits disagree, $\lim_{x \to c} f(x)$ **does not exist (DNE)**.

### Algebraic techniques for limits

1. **Direct substitution (first check):** If $f(x)$ is a polynomial or a rational/trig/exponential expression defined at $c$, try plugging in $x = c$.
2. **Indeterminate form $0/0$ (removable hole):** If substitution gives $\frac{0}{0}$, *do not stop*—there is a hidden common factor. Factor and cancel, expand and simplify, or rationalize, then substitute again.
   - *Example:* $\lim_{x \to 1} \frac{x^2 - 1}{x - 1} = \lim_{x \to 1} \frac{(x-1)(x+1)}{x-1} = \lim_{x \to 1} (x+1) = 2$ (for $x \neq 1$).
3. **Nonzero over zero ($k/0$ with $k \neq 0$):** Signals a **vertical asymptote** (unbounded behavior). Check signs from the left and right to decide between $+\infty$, $-\infty$, or DNE.
4. **Limits at infinity ($\lim_{x \to \pm\infty} f(x)$):** Reveal **horizontal asymptotes**. Divide numerator and denominator by the highest power of $x$ in the denominator, remembering that $\frac{c}{x^p} \to 0$ as $x \to \pm\infty$ for $p > 0$.

### Continuity checklist

A function $f$ is **continuous at $x = c$** if all three conditions hold:

1. $f(c)$ is defined (there is a solid point at $x = c$).
2. $\lim_{x \to c} f(x)$ exists (left and right limits match at a finite value).
3. $\lim_{x \to c} f(x) = f(c)$ (the limit matches the actual dot).

| Type of discontinuity | What goes wrong | Visual clue |
|---|---|---|
| **Removable (hole)** | $\lim_{x\to c} f(x)$ exists, but $f(c)$ is undefined or moved | Open circle on a smooth curve |
| **Jump** | $\lim_{x\to c^-} f(x) \neq \lim_{x\to c^+} f(x)$ | Curve steps abruptly to a new height |
| **Infinite** | $f(x) \to \pm\infty$ from at least one side | Vertical asymptote at $x = c$ |

---

## 4. Secant Lines, Tangent Lines, and the Derivative

### Average vs. instantaneous rate of change

- **Average rate of change** on $[x_0, x_0 + h]$ is the slope of the **secant line** connecting $(x_0, f(x_0))$ and $(x_0+h, f(x_0+h))$:

$$m_{\text{sec}} = \frac{f(x_0 + h) - f(x_0)}{h}$$

- **Instantaneous rate of change** at $x = x_0$ is the slope of the **tangent line**, found by letting $h \to 0$:

$$f'(x_0) = \lim_{h \to 0} \frac{f(x_0 + h) - f(x_0)}{h}$$

More generally, the **derivative function** $f'(x)$ (also written $\frac{dy}{dx}$ or $\frac{d}{dx}[f(x)]$) gives the tangent slope at any $x$ where the limit exists:

$$f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$$

### Interpreting the derivative

- **Geometry:** $f'(x_0)$ is the slope of the tangent line to $y = f(x)$ at $x = x_0$.
- **Motion:** If $s(t)$ is position at time $t$, then $v(t) = s'(t)$ is **instantaneous velocity** (signed speed with direction), and $a(t) = v'(t) = s''(t)$ is **acceleration**.
- **Units:** The units of $\frac{dy}{dx}$ are always **(units of $y$) per (unit of $x$)**.

### Differentiability vs. continuity

- **Every differentiable function is continuous.** If $f'(c)$ exists, $f$ cannot have a break at $c$.
- **Continuity alone does not guarantee differentiability.** A continuous curve is *not* differentiable at $c$ if it has:
  1. A **sharp corner or cusp** (e.g., $f(x) = |x|$ at $x = 0$, where left slope is $-1$ and right slope is $+1$), or
  2. A **vertical tangent** (e.g., $f(x) = x^{1/3}$ at $x = 0$, where slope approaches $+\infty$).

---

## 5. Derivative Rules Quick Reference

Once you understand the limit definition, these algebraic rules let you differentiate quickly and accurately:

| Rule | Formula | Example |
|---|---|---|
| **Constant** | $\frac{d}{dx}[c] = 0$ | $\frac{d}{dx}[7] = 0$ |
| **Power** | $\frac{d}{dx}[x^n] = n x^{n-1}$ | $\frac{d}{dx}[x^4] = 4x^3$, $\frac{d}{dx}[\sqrt{x}] = \frac{1}{2}x^{-1/2}$ |
| **Constant multiple** | $\frac{d}{dx}[c \cdot f(x)] = c \cdot f'(x)$ | $\frac{d}{dx}[5x^3] = 15x^2$ |
| **Sum / Difference** | $\frac{d}{dx}[f(x) \pm g(x)] = f'(x) \pm g'(x)$ | $\frac{d}{dx}[x^2 + 6x - 2] = 2x + 6$ |
| **Product** | $\frac{d}{dx}[f \cdot g] = f'g + fg'$ | $\frac{d}{dx}[x^2 \sin x] = 2x\sin x + x^2\cos x$ |
| **Quotient** | $\frac{d}{dx}\left[\frac{f}{g}\right] = \frac{f'g - fg'}{g^2}$ | $\frac{d}{dx}\left[\frac{x}{x+1}\right] = \frac{1(x+1) - x(1)}{(x+1)^2} = \frac{1}{(x+1)^2}$ |
| **Chain** | $\frac{d}{dx}[f(g(x))] = f'(g(x)) \cdot g'(x)$ | $\frac{d}{dx}[(3x+1)^5] = 5(3x+1)^4 \cdot 3 = 15(3x+1)^4$ |
| **Sine** | $\frac{d}{dx}[\sin x] = \cos x$ | $\frac{d}{dx}[\sin(2x)] = 2\cos(2x)$ |
| **Cosine** | $\frac{d}{dx}[\cos x] = -\sin x$ | $\frac{d}{dx}[\cos(x^2)] = -2x\sin(x^2)$ |
| **Natural exponential** | $\frac{d}{dx}[e^x] = e^x$ | $\frac{d}{dx}[e^{-3x}] = -3e^{-3x}$ |

### Tangent line equation at $x = x_0$

1. Find $y_0 = f(x_0)$.
2. Compute $f'(x)$ and evaluate the slope $m = f'(x_0)$.
3. Write $y - y_0 = m(x - x_0)$, or $y = f(x_0) + f'(x_0)(x - x_0)$.

---

## 6. Curve Sketching and Optimization

The first and second derivatives describe the exact shape of a graph:

- **$f'(x) > 0$** on an interval $\implies$ $f$ is **increasing** (rising left to right).
- **$f'(x) < 0$** on an interval $\implies$ $f$ is **decreasing** (falling left to right).
- **Critical point:** An interior domain point $c$ where $f'(c) = 0$ or $f'(c)$ is undefined. Every local maximum or local minimum in the interior occurs at a critical point (though not every critical point is an extremum, e.g., $x^3$ at $x=0$).
- **First Derivative Test (at critical point $c$):**
  - $f'$ changes $+ \to -$ $\implies$ **local maximum**.
  - $f'$ changes $- \to +$ $\implies$ **local minimum**.
  - $f'$ keeps the same sign $\implies$ **neither** max nor min.
- **Concavity and the Second Derivative $f''(x)$:**
  - $f''(x) > 0$ $\implies$ **concave up** (slopes $f'$ are increasing; bowl holds water).
  - $f''(x) < 0$ $\implies$ **concave down** (slopes $f'$ are decreasing; arch spills water).
  - **Inflection point:** A point on the curve where concavity changes sign ($+ \leftrightarrow -$).
- **Second Derivative Test:** If $f'(c) = 0$ and $f''(c) > 0$, then $f$ has a **local minimum** at $c$. If $f'(c) = 0$ and $f''(c) < 0$, then $f$ has a **local maximum** at $c$. (If $f''(c) = 0$, the test is inconclusive; use the First Derivative Test.)

### Five-step optimization workflow

1. **Draw and label** a diagram with variables for all changing quantities.
2. **Write the objective function** (the quantity to maximize or minimize, e.g., Area $A$ or Volume $V$).
3. **Use the constraint equation** to eliminate extra variables until the objective depends on **one variable**, and record its **feasible domain** (such as $0 < x < 6$).
4. **Differentiate** and find all critical points in the domain.
5. **Verify** the maximum or minimum (using the First/Second Derivative Test or checking endpoints) and answer the question with units.

---

## 7. Riemann Sums and Definite Integrals

### From velocity to area

If an object moves at constant velocity $v$ for time $\Delta t$, distance is $v \cdot \Delta t$—literally the area of a rectangle of height $v$ and width $\Delta t$. When velocity $v(t)$ varies, we slice the interval $[a, b]$ into $n$ subintervals of equal width

$$\Delta x = \frac{b - a}{n}$$

with grid points $x_i = a + i\,\Delta x$ for $i = 0, 1, \dots, n$, and add the areas of $n$ thin rectangles:

$$S_n = \sum_{i=1}^n f(x_i^*)\,\Delta x$$

- **Left Riemann sum ($L_n$):** sample at left endpoints $x_i^* = x_{i-1}$.
- **Right Riemann sum ($R_n$):** sample at right endpoints $x_i^* = x_i$.
- **Midpoint Riemann sum ($M_n$):** sample at midpoints $x_i^* = \frac{x_{i-1}+x_i}{2}$.

### The definite integral

Taking the limit as $n \to \infty$ (so $\Delta x \to 0$) turns the Riemann sum into the **definite integral**:

$$\int_a^b f(x)\,dx = \lim_{n\to\infty} \sum_{i=1}^n f(x_i^*)\,\Delta x$$

- **Signed area:** Regions where $f(x) \ge 0$ contribute **positive** area; regions where $f(x) < 0$ contribute **negative** area. So $\int_a^b f(x)\,dx = (\text{Area above axis}) - (\text{Area below axis})$.
- **Key properties:**
  - $\int_a^a f(x)\,dx = 0$
  - $\int_b^a f(x)\,dx = -\int_a^b f(x)\,dx$
  - $\int_a^b [c\,f(x) \pm g(x)]\,dx = c\int_a^b f(x)\,dx \pm \int_a^b g(x)\,dx$
  - $\int_a^c f(x)\,dx + \int_c^b f(x)\,dx = \int_a^b f(x)\,dx$

---

## 8. Antiderivatives and the Fundamental Theorem of Calculus

### Antiderivatives and indefinite integrals

A function $F(x)$ is an **antiderivative** of $f(x)$ if $F'(x) = f(x)$. Because constants differentiate to zero, the general family of antiderivatives (the **indefinite integral**) includes an arbitrary constant $+C$:

$$\int f(x)\,dx = F(x) + C$$

| Function $f(x)$ | Antiderivative $\int f(x)\,dx$ | Notes |
|---|---|---|
| $k$ (constant) | $kx + C$ | |
| $x^n$ ($n \neq -1$) | $\frac{x^{n+1}}{n+1} + C$ | Reverse power rule: add $1$ to power, divide by new power |
| $\cos x$ | $\sin x + C$ | Check: $(\sin x)' = \cos x$ |
| $\sin x$ | $-\cos x + C$ | Watch the minus sign: $(-\cos x)' = \sin x$ |
| $e^x$ | $e^x + C$ | |

### The Fundamental Theorem of Calculus (FTC)

Suppose $f$ is continuous on $[a, b]$:

- **FTC Part 1 (Differentiating an accumulation function):** If $A(x) = \int_a^x f(t)\,dt$, then

$$A'(x) = \frac{d}{dx}\left[\int_a^x f(t)\,dt\right] = f(x)$$

*(If the upper bound is $g(x)$, combine with the Chain Rule: $\frac{d}{dx}\int_a^{g(x)} f(t)\,dt = f(g(x))\cdot g'(x)$.)*

- **FTC Part 2 (Evaluating a definite integral):** If $F$ is *any* antiderivative of $f$ ($F' = f$), then

$$\int_a^b f(x)\,dx = F(b) - F(a) = \Big[F(x)\Big]_a^b$$

Notice how $+C$ cancels out: $(F(b)+C) - (F(a)+C) = F(b) - F(a)$.

### Net change vs. total distance traveled

- **Net change (displacement):** $\Delta s = s(b) - s(a) = \int_a^b v(t)\,dt$. Forward and backward motion can cancel out.
- **Total distance traveled:** $\int_a^b |v(t)|\,dt$. Split the integral wherever $v(t)$ changes sign (where $v(t) = 0$) and add the absolute values of each piece.

---

## 9. Common Pitfalls to Watch For

1. **Treating $0/0$ as "undefined, done":** In a limit, $0/0$ means *keep simplifying*—there is usually a removable hole with a finite limit.
2. **Confusing $f(c)$ with $\lim_{x\to c} f(x)$:** A hole or moved dot changes $f(c)$ without changing the limit.
3. **Forgetting the Chain Rule:** $\frac{d}{dx}[(2x+1)^3]$ is $3(2x+1)^2 \cdot 2$, not $3(2x+1)^2$.
4. **Misapplying Product/Quotient Rules:** $(fg)' \neq f'g'$! Always use $f'g + fg'$.
5. **Mixing up derivatives and antiderivatives of $\sin x$ and $\cos x$:** $(\sin x)' = +\cos x$, while $\int \sin x\,dx = -\cos x + C$. Always differentiate your antiderivative to double-check!
6. **Degrees instead of radians:** Derivative and integral formulas for $\sin x$ and $\cos x$ assume $x$ is in **radians**.
7. **Forgetting negative signed area:** If $f(x)$ dips below the $x$-axis on $[a,b]$, $\int_a^b f(x)\,dx$ subtracts the region below the axis, whereas geometric area adds positive magnitudes.
