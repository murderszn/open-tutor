# Algebra & Geometry Bridges to Trigonometry and Calculus

## Summary

Master the core algebraic manipulations and circle-geometry relationships—factoring, quadratic forms, exponent and radical rules, circle equations, radians, and embedded right triangles—that directly power Trigonometry and Calculus.

## How to use this guide

This self-contained reference pairs with the [Algebra & Geometry Bridges unit](../assignments/math/algebra-geometry-bridges/README.md). Each section includes clean formulas, ASCII diagrams, worked examples, and a bridge note showing where the skill reappears in Trigonometry and Calculus. Check your understanding with the [Check yourself](#check-yourself) questions at the end.

---

## Polynomial factoring patterns

Factoring rewrites a sum or difference of terms as a product. In Calculus and Trigonometry, turning a sum into a product lets you find zeros, cancel common factors in limits, and solve trigonometric equations.

### 1. Greatest Common Factor (GCF)

Always check for a common factor across **all** terms first:

$$ab + ac = a(b + c)$$

**Worked example 1 (GCF):** Factor $6x^3 - 15x^2 + 9x$.
1. The numerical GCF of $6$, $15$, and $9$ is $3$. Every term also contains at least $x^1$. So the GCF is $3x$.
2. Divide each term by $3x$: $6x^3 - 15x^2 + 9x = 3x(2x^2 - 5x + 3)$.
3. Check whether the inside quadratic factors further: $2x^2 - 5x + 3 = (2x - 3)(x - 1)$.
4. Complete factorization: $3x(2x - 3)(x - 1)$.

### 2. Difference of squares and perfect-square trinomials

Two special patterns appear constantly in algebra, trigonometric identities, and rational limits:

- **Difference of squares:** $a^2 - b^2 = (a - b)(a + b)$
- **Perfect-square trinomials:**
  - $a^2 + 2ab + b^2 = (a + b)^2$
  - $a^2 - 2ab + b^2 = (a - b)^2$

> **Watch out:** A sum of squares $a^2 + b^2$ (with $a, b$ real and no common factor) does **not** factor over the real numbers. Also, $(a + b)^2 = a^2 + 2ab + b^2 \neq a^2 + b^2$.

**Worked example 2 (Special patterns):**
- Factor $4x^2 - 49$: recognize $(2x)^2 - 7^2 = (2x - 7)(2x + 7)$.
- Factor $9x^2 - 24x + 16$: check whether first and last terms are squares: $(3x)^2$ and $4^2$. Check the middle term: $-2(3x)(4) = -24x$. It matches, so $9x^2 - 24x + 16 = (3x - 4)^2$.

### 3. Factoring trinomials $ax^2 + bx + c$

- **Case $a = 1$ ($x^2 + bx + c$):** Find two numbers $p$ and $q$ such that $p + q = b$ and $pq = c$. Then $x^2 + bx + c = (x + p)(x + q)$.
- **Case $a \neq 1$ ($ax^2 + bx + c$, AC method / grouping):**
  1. Multiply $a \cdot c$.
  2. Find two numbers $p$ and $q$ such that $p + q = b$ and $pq = ac$.
  3. Split $bx$ into $px + qx$ and factor by grouping.

**Worked example 3 ($a \neq 1$ via AC grouping):** Factor $6x^2 + 11x - 10$.
1. Compute $ac = 6(-10) = -60$ and $b = 11$.
2. Find a pair multiplying to $-60$ and adding to $11$: $15$ and $-4$ ($15 \cdot (-4) = -60$ and $15 + (-4) = 11$).
3. Split and group:
   $$6x^2 + 15x - 4x - 10 = 3x(2x + 5) - 2(2x + 5) = (3x - 2)(2x + 5)$$
4. Multiply back to verify: $(3x - 2)(2x + 5) = 6x^2 + 15x - 4x - 10 = 6x^2 + 11x - 10$.

### 4. The Zero-Product Property

If a product of real expressions is zero, at least one factor must be zero:

$$A \cdot B = 0 \implies A = 0 \text{ or } B = 0$$

> **Critical rule:** Never apply the zero-product property when the right-hand side is non-zero. Move all terms to one side so the equation equals $0$ **before** factoring.

**Worked example 4 (Solving by factoring):** Solve $2x^2 + x = 6$.
1. Move $6$ to the left: $2x^2 + x - 6 = 0$.
2. Factor ($ac = -12$, pair $4$ and $-3$): $2x^2 + 4x - 3x - 6 = 2x(x + 2) - 3(x + 2) = (2x - 3)(x + 2) = 0$.
3. Set each factor to zero: $2x - 3 = 0 \implies x = \frac{3}{2}$, or $x + 2 = 0 \implies x = -2$.

---

## Three forms of a quadratic

Every quadratic function ($a \neq 0$) describes a parabola and can be written in three algebraically equivalent forms, each revealing a different geometric feature at a glance:

| Form | Formula | What you read directly | Best used for |
|---|---|---|---|
| **Standard** | $f(x) = ax^2 + bx + c$ | $y$-intercept $(0, c)$, direction ($a > 0$ opens up, $a < 0$ opens down) | Plugging into the quadratic formula; adding/subtracting polynomials |
| **Factored** | $f(x) = a(x - r)(x - s)$ | $x$-intercepts (zeros) $(r, 0)$ and $(s, 0)$; axis of symmetry $x = \frac{r+s}{2}$ | Finding roots, sketching intercepts, simplifying rational functions |
| **Vertex** | $f(x) = a(x - h)^2 + k$ | Vertex $(h, k)$, axis of symmetry $x = h$, min/max value $k$ | Finding extrema, graphing shifts/stretches, completing the square |

```text
          y
          |      *   (0, c) y-intercept
          |     / \
          |    /   \
   (r, 0) *---+-----* (s, 0)  <-- x-intercepts from factored form
  --------+---+-----+-------- x
          |    \   /
          |     \ /
          |      * (h, k)     <-- vertex from vertex form (min if a > 0)
                 |
              x = h           <-- axis of symmetry: h = (r + s)/2 = -b/(2a)
```

### Completing the square

Completing the square turns $ax^2 + bx + c$ into vertex form $a(x - h)^2 + k$ (and is also how you recover the center and radius of a circle).

- **When $a = 1$ ($x^2 + bx + c$):** Take half of $b$, square it to get $\left(\frac{b}{2}\right)^2$, and add and subtract it:
  $$x^2 + bx + c = \left(x + \frac{b}{2}\right)^2 - \left(\frac{b}{2}\right)^2 + c$$
- **When $a \neq 1$:** Factor $a$ out of the $x^2$ and $x$ terms first, complete the square inside the parentheses, and remember to multiply the subtracted constant by $a$ when bringing it outside.

**Worked example 5 (Standard to vertex form):** Convert $f(x) = 2x^2 - 12x + 11$ to vertex form.
1. Factor $2$ from the $x$-terms: $f(x) = 2(x^2 - 6x) + 11$.
2. Half of $-6$ is $-3$, and $(-3)^2 = 9$. Add and subtract $9$ inside the parentheses:
   $$f(x) = 2(x^2 - 6x + 9 - 9) + 11$$
3. Group the perfect square and distribute $2$ to $-9$:
   $$f(x) = 2(x - 3)^2 - 18 + 11 = 2(x - 3)^2 - 7$$
4. Read the vertex: $(h, k) = (3, -7)$, opening upward ($a = 2 > 0$), so the minimum value is $-7$ at $x = 3$.

### The Quadratic Formula and the Discriminant

Applying completing the square to the general equation $ax^2 + bx + c = 0$ ($a \neq 0$) produces the **quadratic formula**:

$$x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$$

Notice the structure: $x = \underbrace{-\frac{b}{2a}}_{\text{axis of symmetry } h} \pm \underbrace{\frac{\sqrt{b^2 - 4ac}}{2a}}_{\text{symmetric distance to each root}}$.

The expression under the radical, $\Delta = b^2 - 4ac$, is the **discriminant**:

| Discriminant $\Delta = b^2 - 4ac$ | Number & type of real solutions | Parabola vs. $x$-axis |
|---|---|---|
| $\Delta > 0$ | Two distinct real solutions | Crosses the $x$-axis twice |
| $\Delta = 0$ | One repeated real solution ($x = -\frac{b}{2a}$) | Vertex touches (is tangent to) the $x$-axis |
| $\Delta < 0$ | Zero real solutions (two complex conjugate roots) | Never intersects the $x$-axis |

**Worked example 6 (Discriminant and Quadratic Formula):** Solve $3x^2 - 4x - 2 = 0$.
1. Identify $a = 3$, $b = -4$, $c = -2$.
2. Discriminant: $\Delta = (-4)^2 - 4(3)(-2) = 16 + 24 = 40 > 0$, so there are two distinct real roots.
3. Substitute into the quadratic formula:
   $$x = \frac{-(-4) \pm \sqrt{40}}{2(3)} = \frac{4 \pm 2\sqrt{10}}{6} = \frac{2 \pm \sqrt{10}}{3}$$

---

## Exponents, radicals, and growth vs. linear

Calculus differentiates and integrates expressions like $\frac{1}{x^3}$ or $\sqrt[3]{x^2}$ by rewriting them as pure powers $x^{-3}$ and $x^{2/3}$. Fluency with exponent-to-radical conversions is essential.

### Core exponent and radical laws

For real bases $a, b \neq 0$ (and $a > 0$ when fractional exponents have even denominators over the reals):

| Rule | Formula | Quick example |
|---|---|---|
| Product rule | $a^m \cdot a^n = a^{m+n}$ | $x^3 \cdot x^5 = x^8$ |
| Quotient rule | $\frac{a^m}{a^n} = a^{m-n}$ | $\frac{x^7}{x^2} = x^5$ |
| Power of a power | $(a^m)^n = a^{mn}$ | $(x^3)^4 = x^{12}$ |
| Power of a product / quotient | $(ab)^n = a^n b^n$, $\left(\frac{a}{b}\right)^n = \frac{a^n}{b^n}$ | $(2x^3)^2 = 4x^6$ |
| Zero exponent | $a^0 = 1$ ($a \neq 0$) | $(5x^2)^0 = 1$ for $x \neq 0$ |
| Negative exponent | $a^{-n} = \frac{1}{a^n}$ and $\frac{1}{a^{-n}} = a^n$ | $4x^{-3} = \frac{4}{x^3}$ |
| Fractional exponent / radical | $a^{m/n} = \sqrt[n]{a^m} = (\sqrt[n]{a})^m$ | $27^{2/3} = (\sqrt[3]{27})^2 = 3^2 = 9$ |

> **Common pitfall:** In $4x^{-3}$, the exponent $-3$ applies **only** to $x$, not to $4$, so $4x^{-3} = \frac{4}{x^3}$. By contrast, $(4x)^{-3} = \frac{1}{64x^3}$. Also, $\sqrt{a^2 + b^2} \neq a + b$ (radicals do not distribute over addition).

**Worked example 7 (Rewriting for Calculus & simplifying):**
1. Write $\frac{5}{\sqrt{x^3}}$ as a single power term $c x^p$:
   $$\frac{5}{\sqrt{x^3}} = \frac{5}{x^{3/2}} = 5x^{-3/2}$$
2. Simplify $\left(\frac{8x^6}{y^{-3}}\right)^{2/3}$:
   $$\left(8x^6 y^3\right)^{2/3} = 8^{2/3} \cdot (x^6)^{2/3} \cdot (y^3)^{2/3} = (\sqrt[3]{8})^2 x^4 y^2 = 4x^4 y^2$$

### Linear constant differences vs. exponential constant ratios

How do you tell from a data table whether a process is **linear** or **exponential**? Check how $y$ changes for equal steps $\Delta x$ in $x$:

- **Linear model** $y = mx + b$: Equal steps in $x$ produce **constant differences** ($\Delta y = m\Delta x$).
- **Exponential model** $y = a \cdot r^x$ ($a \neq 0, r > 0, r \neq 1$): Equal steps in $x$ produce **constant ratios** ($y_{\text{next}} / y_{\text{current}} = r^{\Delta x}$).

```text
x:   0     1     2     3     4
   +---+ +---+ +---+ +---+        Linear: y = 3 + 2x
y:   3  -> 5  -> 7  -> 9  -> 11   Constant difference: +2, +2, +2, +2

x:   0     1     2     3     4
   +---+ +---+ +---+ +---+        Exponential: y = 3 · 2^x
y:   3  -> 6  -> 12 -> 24 -> 48   Constant ratio: ×2, ×2, ×2, ×2
```

**Worked example 8 (Identifying and building a model from a table):**

| $x$ | $0$ | $1$ | $2$ | $3$ |
|---|---|---|---|---|
| $g(x)$ | $80$ | $60$ | $45$ | $33.75$ |

- Check differences: $60 - 80 = -20$, $45 - 60 = -15$ (not constant, so not linear).
- Check ratios: $\frac{60}{80} = 0.75$, $\frac{45}{60} = 0.75$, $\frac{33.75}{45} = 0.75$ (constant ratio $0.75$).
- Initial value at $x = 0$ is $a = 80$, so $g(x) = 80(0.75)^x$ (exponential decay of $25\%$ per unit step).

---

## Circles, radians, and right-triangle bridges

Circle geometry is the launchpad for trigonometry. Every trigonometric definition on the unit circle comes directly from the Pythagorean theorem applied inside a circle.

### 1. Standard equation of a circle

A circle with center $(h, k)$ and radius $r > 0$ is the set of all points $(x, y)$ at distance $r$ from $(h, k)$. By the distance formula (Pythagorean theorem):

$$(x - h)^2 + (y - k)^2 = r^2$$

**Worked example 9 (Recovering center and radius by completing the square):**
Find the center and radius of $x^2 + y^2 - 6x + 8y - 11 = 0$.
1. Group $x$-terms and $y$-terms, and move the constant to the right:
   $$(x^2 - 6x) + (y^2 + 8y) = 11$$
2. Complete the square for both variables:
   - Half of $-6$ is $-3$, $(-3)^2 = 9$.
   - Half of $8$ is $4$, $4^2 = 16$.
   Add $9 + 16$ to **both** sides:
   $$(x^2 - 6x + 9) + (y^2 + 8y + 16) = 11 + 9 + 16$$
3. Factor each trinomial:
   $$(x - 3)^2 + (y + 4)^2 = 36 = 6^2$$
4. Read the geometry: center $(3, -4)$ and radius $r = 6$.

### 2. Chords, tangents, central angles, and inscribed angles

```text
          P (tangent point)
     ----*---------> tangent line (perpendicular to radius OP)
        /|
       / |
      O  |   (O = center, OP ⊥ tangent)
     / \ |
    A---B*   (chord AB; perpendicular from O bisects AB)

   Central angle ∠AOB = arc AB
   Inscribed angle ∠ACB (with C on the major arc) = (1/2) ∠AOB
```

Key circle theorems used in trigonometry and calculus geometry problems:
- **Tangent–radius perpendicularity:** A line tangent to a circle at point $P$ is perpendicular to the radius $OP$.
- **Chord bisector:** A radius perpendicular to a chord bisects that chord (creating two congruent right triangles of hypotenuse $r$).
- **Central vs. inscribed angles:** An inscribed angle equals half the central angle subtending the same arc. In particular, an angle inscribed in a semicircle subtends a $180^\circ$ central arc, so it is always a $90^\circ$ right angle (Thales's theorem).

### 3. Introducing radians from $C = 2\pi r$

Degrees divide a full circle into $360$ arbitrary parts. Calculus and physics need an **intrinsic** measure of angle tied directly to radius and arc length: the **radian**.

From circumference $C = 2\pi r$, wrapping the radius $r$ around the circle once sweeps out an arc of length $s = r$. Define the angle in **radians** as the ratio of arc length to radius:

$$\theta = \frac{s}{r} \quad \Longleftrightarrow \quad s = r\theta \quad (\theta \text{ in radians})$$

- Because $C = 2\pi r$, one full revolution has arc length $s = 2\pi r$, so a full circle is $\theta = \frac{2\pi r}{r} = 2\pi\text{ radians}$.
- Half a circle ($180^\circ$) is $\pi\text{ radians}$.
- **Conversions:**
  $$\text{radians} = \text{degrees} \cdot \frac{\pi}{180^\circ}, \qquad \text{degrees} = \text{radians} \cdot \frac{180^\circ}{\pi}$$

| Degrees | $0^\circ$ | $30^\circ$ | $45^\circ$ | $60^\circ$ | $90^\circ$ | $180^\circ$ | $270^\circ$ | $360^\circ$ |
|---|---|---|---|---|---|---|---|---|
| **Radians** | $0$ | $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ | $\pi$ | $\frac{3\pi}{2}$ | $2\pi$ |

**Worked example 10 (Arc length):** A circle has radius $r = 12\text{ cm}$. What is the arc length swept by a central angle of $60^\circ$?
1. Convert $60^\circ$ to radians: $\theta = 60^\circ \cdot \frac{\pi}{180^\circ} = \frac{\pi}{3}\text{ rad}$.
2. Apply $s = r\theta$: $s = 12 \cdot \frac{\pi}{3} = 4\pi \approx 12.57\text{ cm}$.

### 4. Embedding a right triangle inside a circle: previewing $(\cos\theta, \sin\theta)$

Place a circle of radius $r$ at the origin: $x^2 + y^2 = r^2$. Choose a point $P(x, y)$ on the circle in the first quadrant and drop a perpendicular to the $x$-axis to form a right triangle:

```text
            y
            |       P(x, y)
            |      /|
            |     / |
            |  r /  | y = r sin(θ)
            |   /   |
            |  / θ  |
      ------+O------+--------- x
            |  x = r cos(θ)
            |
```

In this right triangle with hypotenuse $r$, adjacent leg $x$, and opposite leg $y$:

$$\cos\theta = \frac{\text{adjacent}}{\text{hypotenuse}} = \frac{x}{r}, \qquad \sin\theta = \frac{\text{opposite}}{\text{hypotenuse}} = \frac{y}{r}$$

Solving for $x$ and $y$ gives the coordinates of **any** point on a circle of radius $r$:

$$(x, y) = (r\cos\theta,\; r\sin\theta)$$

When we set $r = 1$ (the **unit circle** $x^2 + y^2 = 1$), the point $P$ is simply:

$$(x, y) = (\cos\theta,\; \sin\theta)$$

Substituting $(x, y) = (\cos\theta, \sin\theta)$ into $x^2 + y^2 = 1$ immediately yields the Pythagorean trigonometric identity:

$$\cos^2\theta + \sin^2\theta = 1$$

Because $(x/r, y/r)$ is defined for points in **all four quadrants**—not just acute triangles—this circle embedding extends sine and cosine to every real angle $\theta$.

---

## How these bridge to Trigonometry and Calculus

- **Factoring & rational simplification $\to$ Limits and trigonometric equations:** In Calculus, evaluating $\lim_{x \to 3}\frac{x^2 - 9}{x - 3}$ requires factoring $x^2 - 9 = (x - 3)(x + 3)$ to cancel the removable hole at $x = 3$. In Trigonometry, solving $2\sin^2\theta - \sin\theta - 1 = 0$ uses the exact same factoring pattern as $2u^2 - u - 1 = (2u + 1)(u - 1) = 0$.
- **Quadratic forms & completing the square $\to$ Optimization, circles, and integration:** Finding the vertex of $f(x) = a(x - h)^2 + k$ previews finding maxima and minima using derivatives ($f'(x) = 0$ occurs at $x = -\frac{b}{2a}$!). Completing the square also converts circle equations and prepares integrands like $\int \frac{dx}{\sqrt{4 - (x-1)^2}}$ in Calculus.
- **Fractional/negative exponents & growth models $\to$ Power Rule and $e^{rt}$:** The Calculus Power Rule $\frac{d}{dx}[x^n] = n x^{n-1}$ works for fractions and negatives only after rewriting $\frac{1}{\sqrt{x}}$ as $x^{-1/2}$. Exponential constant ratios preview continuous compounding $P e^{rt}$ and the unique function $e^x$ whose rate of change is proportional to its current value.
- **Circles, radians, and embedded right triangles $\to$ Unit circle and $\frac{d}{d\theta}(\sin\theta) = \cos\theta$:** The formula $s = r\theta$ is only clean in radians; similarly, the fundamental Calculus limit $\lim_{\theta \to 0}\frac{\sin\theta}{\theta} = 1$ (and therefore $\frac{d}{d\theta}\sin\theta = \cos\theta$) holds **only** when $\theta$ is measured in radians.

---

## Check yourself

Try these five problems on paper before looking at the answers below.

1. Factor completely: $3x^3 - 27x$.
2. Convert $f(x) = x^2 + 8x + 5$ to vertex form and state its vertex and minimum value.
3. Determine the number of real solutions to $2x^2 - 5x + 4 = 0$ using the discriminant.
4. Rewrite $\frac{6}{\sqrt[3]{x^2}}$ in the form $c x^p$, and evaluate $16^{-3/4}$.
5. Find the center and radius of $x^2 + y^2 + 4x - 10y + 13 = 0$, and find the coordinates $(x, y)$ on a circle of radius $8$ centered at the origin at angle $\theta = \frac{\pi}{6}$ (using $\cos\frac{\pi}{6} = \frac{\sqrt{3}}{2}$, $\sin\frac{\pi}{6} = \frac{1}{2}$).

### Check yourself answers

1. **Factor GCF then difference of squares:** $3x^3 - 27x = 3x(x^2 - 9) = 3x(x - 3)(x + 3)$.
2. **Complete the square:** $x^2 + 8x + 16 - 16 + 5 = (x + 4)^2 - 11$. Vertex is $(-4, -11)$; minimum value is $-11$.
3. **Discriminant:** $\Delta = (-5)^2 - 4(2)(4) = 25 - 32 = -7 < 0$, so there are **zero real solutions**.
4. **Exponents:** $\frac{6}{\sqrt[3]{x^2}} = 6x^{-2/3}$; $16^{-3/4} = \frac{1}{(\sqrt[4]{16})^3} = \frac{1}{2^3} = \frac{1}{8}$.
5. **Circle & coordinates:** $(x^2 + 4x + 4) + (y^2 - 10y + 25) = -13 + 4 + 25 = 16 \implies (x + 2)^2 + (y - 5)^2 = 4^2$, so center is $(-2, 5)$ and radius is $4$. On $x^2 + y^2 = 8^2$ at $\theta = \frac{\pi}{6}$, $(x, y) = \left(8\cos\frac{\pi}{6},\; 8\sin\frac{\pi}{6}\right) = \left(4\sqrt{3},\; 4\right)$.
