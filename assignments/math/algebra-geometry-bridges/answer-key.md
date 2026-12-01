# Answer Key: Algebra & Geometry Bridges to Trigonometry and Calculus

Complete worked solutions for every Warm-Up, Core Practice, Bridge Challenge, and Reflection in [Lessons 1–4](README.md), plus all items on the [Week 2 review quiz](quizzes/week-02_quiz.md).

---

## Lesson 1: Polynomials and Factoring

### Warm-Up
1. $3x(2x - 5) = 6x^2 - 15x$
2. $(x - 4)(x + 4) = x^2 - 16$
3. $(2x + 3)^2 = 4x^2 + 12x + 9$
4. $3(2 - 2)(2 + 5) = 3(0)(7) = 0$ (any product containing a factor of $0$ is $0$).

### Core Practice
1. **$12x^3 - 18x^2 + 6x$:**
   - Pull out GCF $6x$: $6x(2x^2 - 3x + 1)$.
   - Factor $2x^2 - 3x + 1$ ($ac = 2$, pair $-2$ and $-1$): $2x^2 - 2x - x + 1 = 2x(x - 1) - 1(x - 1) = (2x - 1)(x - 1)$.
   - **Answer:** $6x(2x - 1)(x - 1)$.
2. **$25x^2 - 64$:**
   - Recognize $(5x)^2 - 8^2$.
   - **Answer:** $(5x - 8)(5x + 8)$.
3. **$4x^2 + 20x + 25$:**
   - First term $(2x)^2$, last term $5^2$, middle term $2(2x)(5) = 20x$.
   - **Answer:** $(2x + 5)^2$.
4. **$x^2 - 7x - 18$:**
   - Find two numbers multiplying to $-18$ and adding to $-7$: $-9$ and $+2$.
   - **Answer:** $(x - 9)(x + 2)$.
5. **$6x^2 - 13x + 6$:**
   - $ac = 6(6) = 36$, $b = -13$. Pair: $-9$ and $-4$.
   - Group: $6x^2 - 9x - 4x + 6 = 3x(2x - 3) - 2(2x - 3) = (3x - 2)(2x - 3)$.
   - **Answer:** $(3x - 2)(2x - 3)$.
6. **$x^2 - 5x = 24$:**
   - Subtract $24$: $x^2 - 5x - 24 = 0$.
   - Factor: $(x - 8)(x + 3) = 0$.
   - **Answer:** $x = 8$ or $x = -3$.
7. **$3x^2 + 10x = 8$:**
   - Subtract $8$: $3x^2 + 10x - 8 = 0$.
   - $ac = -24$, pair $+12$ and $-2$: $3x^2 + 12x - 2x - 8 = 3x(x + 4) - 2(x + 4) = (3x - 2)(x + 4) = 0$.
   - **Answer:** $x = \frac{2}{3}$ or $x = -4$.

### Bridge Challenge
8. **$f(x) = \frac{x^2 - 9}{x^2 - x - 6}$:**
   - Factor numerator and denominator: $\frac{(x - 3)(x + 3)}{(x - 3)(x + 2)}$.
   - Excluded $x$-values (where the original denominator is $0$): $x \neq 3$ and $x \neq -2$.
   - Cancel $(x - 3)$ for $x \neq 3, -2$: simplified formula is $f(x) = \frac{x + 3}{x + 2}$ ($x \neq 3, -2$).
   - Hole coordinates at $x = 3$: substitute $x = 3$ into the simplified expression to find the limiting $y$-value: $\frac{3 + 3}{3 + 2} = \frac{6}{5}$.
   - **Answer:** Hole at $\left(3, \frac{6}{5}\right)$ (and vertical asymptote at $x = -2$).
9. **$2\sin^2\theta - \sin\theta - 1 = 0$:**
   - Substitute $u = \sin\theta$: $2u^2 - u - 1 = 0$.
   - Factor ($ac = -2$, pair $-2$ and $+1$): $2u^2 - 2u + u - 1 = 2u(u - 1) + 1(u - 1) = (2u + 1)(u - 1) = 0$.
   - Substitute back: $(2\sin\theta + 1)(\sin\theta - 1) = 0$.
   - **Answer:** $\sin\theta = -\frac{1}{2}$ or $\sin\theta = 1$.
10. **Error analysis on $x(x - 4) = 12$:**
    - **Explanation:** The zero-product property holds only when a product equals $0$. Two numbers can multiply to $12$ (such as $3 \cdot 4$ or $6 \cdot 2$) without either factor equaling $12$.
    - **Correct solution:** Expand and move $12$ to the left: $x^2 - 4x - 12 = 0 \implies (x - 6)(x + 2) = 0 \implies x = 6$ or $x = -2$.

### Lesson 1 Reflection
- Pulling out the GCF first shrinks the coefficients and powers, often revealing a difference of squares or simple $a = 1$ trinomial inside.
- Canceling $(x - 3)$ applies only where $x - 3 \neq 0$; at $x = 3$ the original denominator is still $0$, so division by $0$ leaves the point $(3, 6/5)$ undefined (a hole).

---

## Lesson 2: Quadratics — Vertex, Zeros, and the Formula

### Warm-Up
1. Vertex of $f(x) = 2(x - 3)^2 - 8$ is $(3, -8)$; $f(0) = 2(0 - 3)^2 - 8 = 18 - 8 = 10$.
2. Zeros of $g(x) = -(x + 1)(x - 5)$ are $x = -1$ and $x = 5$; midpoint $x = \frac{-1 + 5}{2} = 2$.
3. $(x + 5)^2 - 25 = (x^2 + 10x + 25) - 25 = x^2 + 10x$ (the constant $25$ cancels).

### Core Practice
1. **$f(x) = x^2 - 8x + 7$:**
   - **Factored form:** Find pair multiplying to $7$ and adding to $-8$: $-7$ and $-1$. So $f(x) = (x - 7)(x - 1)$, zeros $x = 7$ and $x = 1$.
   - **Vertex form:** Half of $-8$ is $-4$, $(-4)^2 = 16$:
     $f(x) = (x^2 - 8x + 16) - 16 + 7 = (x - 4)^2 - 9$. Vertex is $(4, -9)$.
2. **$g(x) = 3x^2 + 12x + 5$:**
   - Factor $3$ from $x$-terms: $3(x^2 + 4x) + 5$.
   - Half of $4$ is $2$, $2^2 = 4$: $3(x^2 + 4x + 4 - 4) + 5 = 3(x + 2)^2 - 12 + 5 = 3(x + 2)^2 - 7$.
   - **Answer:** $g(x) = 3(x + 2)^2 - 7$; vertex $(-2, -7)$; since $a = 3 > 0$, $g$ has a **minimum** value of $-7$.
3. **Solve $x^2 + 6x + 2 = 0$ by completing the square:**
   - $(x^2 + 6x + 9) - 9 + 2 = 0 \implies (x + 3)^2 = 7$.
   - Take square roots: $x + 3 = \pm\sqrt{7}$.
   - **Answer:** $x = -3 \pm \sqrt{7}$.
4. **Discriminants $\Delta = b^2 - 4ac$:**
   - (a) $2x^2 - 4x + 2 = 0$: $\Delta = (-4)^2 - 4(2)(2) = 16 - 16 = 0 \implies$ **1 real solution** (repeated root).
   - (b) $x^2 + 3x + 5 = 0$: $\Delta = 3^2 - 4(1)(5) = 9 - 20 = -11 < 0 \implies$ **0 real solutions**.
   - (c) $3x^2 - x - 4 = 0$: $\Delta = (-1)^2 - 4(3)(-4) = 1 + 48 = 49 > 0 \implies$ **2 distinct real solutions**.
5. **Solve $2x^2 - 6x + 1 = 0$ with the quadratic formula:**
   - $a = 2, b = -6, c = 1$.
   - $x = \frac{-(-6) \pm \sqrt{(-6)^2 - 4(2)(1)}}{2(2)} = \frac{6 \pm \sqrt{36 - 8}}{4} = \frac{6 \pm \sqrt{28}}{4} = \frac{6 \pm 2\sqrt{7}}{4} = \frac{3 \pm \sqrt{7}}{2}$.
6. **Parabola with vertex $(2, 5)$ through $(4, -3)$:**
   - Start with $y = a(x - 2)^2 + 5$.
   - Substitute $(4, -3)$: $-3 = a(4 - 2)^2 + 5 \implies -8 = 4a \implies a = -2$.
   - **Answer:** $y = -2(x - 2)^2 + 5$.

### Bridge Challenge
7. **Garden area optimization ($2w + L = 40$):**
   - $L = 40 - 2w$, so $A(w) = w(40 - 2w) = -2w^2 + 40w$.
   - Complete the square: $A(w) = -2(w^2 - 20w) = -2(w^2 - 20w + 100 - 100) = -2(w - 10)^2 + 200$.
   - Since $a = -2 < 0$, the vertex $(10, 200)$ is a maximum.
   - **Answer:** Maximum area is $200\text{ m}^2$ when $w = 10\text{ m}$ and $L = 40 - 2(10) = 20\text{ m}$.
8. **Formula structure & tangent condition:**
   - Splitting the fraction gives $x = -\frac{b}{2a} \pm \frac{\sqrt{b^2 - 4ac}}{2a}$. The first term $-\frac{b}{2a}$ is the axis of symmetry $h$, and the second term is the symmetric horizontal distance from $h$ to each root.
   - For $x^2 + kx + 9 = 0$ to have one real solution, $\Delta = 0$: $k^2 - 4(1)(9) = k^2 - 36 = 0 \implies k = 6$ or $k = -6$.

### Lesson 2 Reflection
- (a) $y$-intercept: standard form; (b) $x$-intercepts: factored form; (c) minimum value: vertex form.
- The $-4$ inside $3(x^2 + 4x + 4 - 4)$ is multiplied by the outside factor $3$, so removing $-4$ from the parentheses subtracts $3 \cdot 4 = 12$ unless balanced (or $-12$ is added outside to the $+5$ to give $-7$).

---

## Lesson 3: Exponents, Radicals, and Growth Models

### Warm-Up
1. $5^0 = 1$
2. $2^{-3} = \frac{1}{2^3} = \frac{1}{8}$
3. $\sqrt[3]{64} = 4$ (since $4^3 = 64$)
4. Sequence A adds $3$ each step ($+3$, linear); Sequence B multiplies by $2$ each step ($\times 2$, exponential).

### Core Practice
1. **Evaluate without a calculator:**
   - (a) $27^{2/3} = (\sqrt[3]{27})^2 = 3^2 = 9$
   - (b) $16^{-3/4} = \frac{1}{16^{3/4}} = \frac{1}{(\sqrt[4]{16})^3} = \frac{1}{2^3} = \frac{1}{8}$
   - (c) $\left(\frac{4}{9}\right)^{-1/2} = \left(\frac{9}{4}\right)^{1/2} = \frac{\sqrt{9}}{\sqrt{4}} = \frac{3}{2}$
2. **Simplify with positive exponents:**
   - (a) $\frac{12x^5 y^{-2}}{4x^2 y^3} = 3x^{5-2} y^{-2-3} = 3x^3 y^{-5} = \frac{3x^3}{y^5}$
   - (b) $(3x^{1/2} y^{-2})^2 = 3^2 (x^{1/2})^2 (y^{-2})^2 = 9x^1 y^{-4} = \frac{9x}{y^4}$
3. **Calculus power form $c x^p$:**
   - (a) $\frac{7}{x^4} = 7x^{-4}$ ($c = 7, p = -4$)
   - (b) $\frac{3}{\sqrt{x}} = \frac{3}{x^{1/2}} = 3x^{-1/2}$ ($c = 3, p = -\frac{1}{2}$)
   - (c) $\sqrt[4]{x^3} = x^{3/4}$ ($c = 1, p = \frac{3}{4}$)
   - (d) $\frac{5}{2\sqrt[3]{x^2}} = \frac{5}{2 x^{2/3}} = \frac{5}{2}x^{-2/3}$ ($c = \frac{5}{2}, p = -\frac{2}{3}$)
4. **Classify tables:**
   - **Table 1:** Differences are $11 - 5 = 6$, $17 - 11 = 6$, $23 - 17 = 6$ (constant $+6$). **Linear:** $y = 6x + 5$.
   - **Table 2:** Differences are $-24, -19.2, -15.36$ (not constant). Ratios are $\frac{96}{120} = 0.8$, $\frac{76.8}{96} = 0.8$, $\frac{61.44}{76.8} = 0.8$ (constant $\times 0.8$). **Exponential:** $y = 120(0.8)^x$.
   - **Table 3:** Differences are $3, 5, 7$ (not constant); ratios are $4, 2.25, 16/9$ (not constant). **Neither** (it is quadratic: $y = (x + 1)^2$).
5. **Solve $4^{x - 1} = 32$:**
   - Rewrite both sides as powers of $2$: $(2^2)^{x-1} = 2^5 \implies 2^{2x - 2} = 2^5$.
   - Equate exponents: $2x - 2 = 5 \implies 2x = 7 \implies x = \frac{7}{2}$.

### Bridge Challenge
6. **Term-by-term division:**
   $$f(x) = \frac{x^2}{x} + \frac{3x^{1/2}}{x^1} - \frac{4}{x^1} = x^1 + 3x^{-1/2} - 4x^{-1}$$
7. **Common pitfalls:**
   - Counterexample: $\sqrt{3^2 + 4^2} = \sqrt{9 + 16} = \sqrt{25} = 5$, whereas $3 + 4 = 7$. Since $5 \neq 7$, radicals do not distribute over addition.
   - In $5x^{-2}$, the exponent $-2$ applies only to $x$, giving $\frac{5}{x^2}$. In $(5x)^{-2}$, the parentheses apply $-2$ to both $5$ and $x$, giving $\frac{1}{(5x)^2} = \frac{1}{25x^2}$.
8. **Linear vs. exponential race:**

   | Year $t$ | $A(t) = 1000 + 150t$ | $B(t) = 1000(1.12)^t$ (rounded to nearest dollar) | Larger account |
   |---|---|---|---|
   | $0$ | $\$1{,}000$ | $\$1{,}000$ | Tied |
   | $2$ | $\$1{,}300$ | $\$1{,}254$ ($1254.40$) | Account A |
   | $4$ | $\$1{,}600$ | $\$1{,}574$ ($1573.52$) | Account A |
   | $5$ | $\$1{,}750$ | $\$1{,}762$ ($1762.34$) | **Account B** |
   | $10$ | $\$2{,}500$ | $\$3{,}106$ ($3105.85$) | Account B |

   Account B first surpasses Account A in the table at **$t = 5$ years**.

### Lesson 3 Reflection
- In $a^{m/n}$, $n$ (the denominator) is the root index and $m$ (the numerator) is the power. Taking the root $\sqrt[n]{a}$ first keeps intermediate numbers small before raising to power $m$.
- Check consecutive $y$-values for equal $\Delta x$ steps: constant differences indicate a linear model; constant ratios indicate an exponential model.

---

## Lesson 4: Circles, Arcs, and Coordinate Equations

### Warm-Up
1. $d = \sqrt{(4 - 1)^2 + (6 - 2)^2} = \sqrt{3^2 + 4^2} = \sqrt{25} = 5$.
2. $C = 2\pi(10) = 20\pi$.
3. $\cos\theta = \frac{5}{13}$, $\sin\theta = \frac{12}{13}$.

### Core Practice
1. **Circle with center $(-3, 4)$ and radius $5$:**
   - Standard equation: $(x - (-3))^2 + (y - 4)^2 = 5^2 \implies (x + 3)^2 + (y - 4)^2 = 25$.
   - Test $(0, 0)$: $(0 + 3)^2 + (0 - 4)^2 = 9 + 16 = 25 = r^2$, so $(0, 0)$ lies **on** the circle.
2. **Complete the square in $x$ and $y$:**
   - (a) $x^2 + y^2 - 10x + 4y + 20 = 0$:
     $(x^2 - 10x + 25) + (y^2 + 4y + 4) = -20 + 25 + 4 = 9 \implies (x - 5)^2 + (y + 2)^2 = 3^2$.
     **Center:** $(5, -2)$, **radius:** $r = 3$.
   - (b) $x^2 + y^2 + 6x - 8y = 0$:
     $(x^2 + 6x + 9) + (y^2 - 8y + 16) = 9 + 16 = 25 \implies (x + 3)^2 + (y - 4)^2 = 5^2$.
     **Center:** $(-3, 4)$, **radius:** $r = 5$.
3. **Circle theorems:**
   - (a) Perpendicular from $O$ bisects chord $AB$ into two halves of $8\text{ cm}$. Using the right triangle with hypotenuse $10\text{ cm}$: $d = \sqrt{10^2 - 8^2} = \sqrt{36} = 6\text{ cm}$.
   - (b) Tangent $\ell \perp OP$ at $P$, so $\triangle OPQ$ is a right triangle: $OQ = \sqrt{5^2 + 12^2} = \sqrt{169} = 13\text{ cm}$.
   - (c) Inscribed angle is half the central angle on the same arc: $\angle ACB = \frac{1}{2}(110^\circ) = 55^\circ$.
4. **Radians and arc length:**
   - (a) $30^\circ \cdot \frac{\pi}{180^\circ} = \frac{\pi}{6}$; $\;135^\circ \cdot \frac{\pi}{180^\circ} = \frac{3\pi}{4}$; $\;240^\circ \cdot \frac{\pi}{180^\circ} = \frac{4\pi}{3}$.
   - (b) $\frac{\pi}{4} \cdot \frac{180^\circ}{\pi} = 45^\circ$; $\;\frac{5\pi}{6} \cdot \frac{180^\circ}{\pi} = 150^\circ$; $\;\frac{3\pi}{2} \cdot \frac{180^\circ}{\pi} = 270^\circ$.
   - (c) For $\theta = \frac{2\pi}{3}\text{ rad}$: $s = 9 \cdot \frac{2\pi}{3} = 6\pi\text{ cm}$. For $40^\circ$: first convert $40^\circ \cdot \frac{\pi}{180^\circ} = \frac{2\pi}{9}\text{ rad}$, then $s = 9 \cdot \frac{2\pi}{9} = 2\pi\text{ cm}$.
5. **Embedded right triangle on $x^2 + y^2 = 13^2$ with $x = 5$ in Quadrant I:**
   - $5^2 + y^2 = 169 \implies y^2 = 144 \implies y = 12$ ($y > 0$ in Quadrant I).
   - $\cos\theta = \frac{x}{r} = \frac{5}{13}$, $\sin\theta = \frac{y}{r} = \frac{12}{13}$.

### Bridge Challenge
6. **Unit circle coordinates at $\theta = \frac{3\pi}{4}$:**
   - In Quadrant II, $x < 0$ and $y > 0$, so $(x, y) = \left(-\frac{\sqrt{2}}{2},\; \frac{\sqrt{2}}{2}\right)$.
   - Check: $\left(-\frac{\sqrt{2}}{2}\right)^2 + \left(\frac{\sqrt{2}}{2}\right)^2 = \frac{2}{4} + \frac{2}{4} = \frac{1}{2} + \frac{1}{2} = 1$.
7. **Thales's theorem slope check:**
   - Verify $C(3, 4)$ is on $x^2 + y^2 = 25$: $3^2 + 4^2 = 9 + 16 = 25$.
   - Slope of $AC$: $m_{AC} = \frac{4 - 0}{3 - (-5)} = \frac{4}{8} = \frac{1}{2}$.
   - Slope of $BC$: $m_{BC} = \frac{4 - 0}{3 - 5} = \frac{4}{-2} = -2$.
   - Product of slopes: $\left(\frac{1}{2}\right)(-2) = -1$, proving $AC \perp BC$ ($\angle ACB = 90^\circ$).
8. **Why radians are size-independent:**
   - Because all circles are similar, scaling a circle by factor $k$ multiplies both $r$ and $s$ by $k$, so the ratio $\theta = \frac{s}{r}$ is unchanged. When $s = r$, $\theta = \frac{r}{r} = 1\text{ rad}$ regardless of radius. Because full circumference is $C = 2\pi r$, one full revolution is $\theta = \frac{2\pi r}{r} = 2\pi\text{ rad}$.

### Lesson 4 Reflection
- Diagram should show a circle centered at $(0, 0)$ of radius $r$, point $P(x, y)$ in Quadrant I, radius $OP = r$ at angle $\theta$ above the positive $x$-axis, horizontal leg $x = r\cos\theta$, and vertical leg $y = r\sin\theta$.
- Most common mistake: adding $(D/2)^2$ and $(E/2)^2$ only to the left side without adding the same amounts to the right side of the equation.

---

## Week 2 Review Quiz Solutions

### Part A: Algebra Route
1. **Factor completely:**
   - (a) $4x^3 - 36x = 4x(x^2 - 9) = 4x(x - 3)(x + 3)$.
   - (b) $3x^2 - 11x - 4$: $ac = -12$, pair $-12$ and $+1$: $3x^2 - 12x + x - 4 = 3x(x - 4) + 1(x - 4) = (3x + 1)(x - 4)$.
2. **Solve $2x^2 + 3x = 20$:**
   - $2x^2 + 3x - 20 = 0$.
   - $ac = -40$, pair $+8$ and $-5$: $2x^2 + 8x - 5x - 20 = 2x(x + 4) - 5(x + 4) = (2x - 5)(x + 4) = 0$.
   - **Answer:** $x = \frac{5}{2}$ or $x = -4$.
3. **Rational hole $g(x) = \frac{x^2 - 16}{x^2 - 2x - 8}$:**
   - Factor: $\frac{(x - 4)(x + 4)}{(x - 4)(x + 2)}$.
   - Excluded values: $x \neq 4$ and $x \neq -2$.
   - Simplified expression: $g(x) = \frac{x + 4}{x + 2}$ ($x \neq 4, -2$).
   - Hole at $x = 4$: $y$-value approaches $\frac{4 + 4}{4 + 2} = \frac{8}{6} = \frac{4}{3}$.
   - **Answer:** Hole at $\left(4, \frac{4}{3}\right)$.
4. **Quadratic $f(x) = 2x^2 - 8x + 3$:**
   - (a) Complete the square:
     $f(x) = 2(x^2 - 4x) + 3 = 2(x^2 - 4x + 4 - 4) + 3 = 2(x - 2)^2 - 8 + 3 = 2(x - 2)^2 - 5$.
     **Vertex:** $(2, -5)$; **minimum value:** $-5$.
   - (b) Discriminant: $\Delta = (-8)^2 - 4(2)(3) = 64 - 24 = 40 > 0 \implies$ **2 distinct real roots**.
     Quadratic formula:
     $$x = \frac{-(-8) \pm \sqrt{40}}{2(2)} = \frac{8 \pm 2\sqrt{10}}{4} = \frac{4 \pm \sqrt{10}}{2}$$
5. **Exponents and radicals:**
   - (a) $8^{-2/3} = \frac{1}{8^{2/3}} = \frac{1}{(\sqrt[3]{8})^2} = \frac{1}{2^2} = \frac{1}{4}$.
   - (b) $\frac{9}{x\sqrt{x}} = \frac{9}{x^1 \cdot x^{1/2}} = \frac{9}{x^{3/2}} = 9x^{-3/2}$.
6. **Linear vs. exponential datasets:**
   - **Dataset I:** Differences are $12 - 7 = 5$, $17 - 12 = 5$, $22 - 17 = 5$ (constant difference $+5$). **Linear:** $y = 5x + 7$.
   - **Dataset II:** Ratios are $\frac{30}{50} = 0.6$, $\frac{18}{30} = 0.6$, $\frac{10.8}{18} = 0.6$ (constant ratio $0.6$). **Exponential:** $y = 50(0.6)^x$.

### Part B: Geometry Route
7. **Circle with center $(4, -2)$ and radius $6$:**
   $$(x - 4)^2 + (y + 2)^2 = 36$$
8. **Complete the square on $x^2 + y^2 + 8x - 6y + 9 = 0$:**
   - Group and move $9$: $(x^2 + 8x) + (y^2 - 6y) = -9$.
   - Add $4^2 = 16$ and $(-3)^2 = 9$ to both sides:
     $(x^2 + 8x + 16) + (y^2 - 6y + 9) = -9 + 16 + 9 = 16$.
   - Standard form: $(x + 4)^2 + (y - 3)^2 = 4^2$.
   - **Answer:** Center $(-4, 3)$, radius $r = 4$.
9. **Chords, radians, and arc length:**
   - (a) Half-chord $= \frac{24}{2} = 12\text{ cm}$. Right triangle with hypotenuse $13\text{ cm}$ gives distance $d = \sqrt{13^2 - 12^2} = \sqrt{169 - 144} = \sqrt{25} = 5\text{ cm}$.
   - (b) Convert $150^\circ$: $150^\circ \cdot \frac{\pi}{180^\circ} = \frac{5\pi}{6}\text{ rad}$.
     Arc length on $r = 6\text{ cm}$: $s = r\theta = 6 \cdot \frac{5\pi}{6} = 5\pi\text{ cm}$.
10. **Right-triangle bridge on $x^2 + y^2 = 5^2$ with $x = 3$ in Quadrant I:**
    - (a) $3^2 + y^2 = 25 \implies y^2 = 16 \implies y = 4$ (positive in Quadrant I).
      $\cos\theta = \frac{x}{r} = \frac{3}{5}$, $\sin\theta = \frac{y}{r} = \frac{4}{5}$.
    - (b) $\cos^2\theta + \sin^2\theta = \left(\frac{3}{5}\right)^2 + \left(\frac{4}{5}\right)^2 = \frac{9}{25} + \frac{16}{25} = \frac{25}{25} = 1$.
