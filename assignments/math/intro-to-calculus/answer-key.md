# Senior Intro to Calculus: Teacher Answer Key

Complete worked solutions for the [readiness warm-up](README.md#readiness-warm-up-1015-minutes), all six lessons ([Lesson 1](lesson-01-limits-and-continuity.md) through [Lesson 6](lesson-06-fundamental-theorem-of-calculus.md)), and every item on the [Week 3 review quiz](quizzes/week-03_quiz.md).

---

## Readiness warm-up

1. **Slope & line:** $m = \frac{15 - 3}{4 - 1} = \frac{12}{3} = \mathbf{4}$. Point-slope form: **$y - 3 = 4(x - 1)$** (or $y - 15 = 4(x - 4)$, which simplifies to $y = 4x - 1$).
2. **Factoring:**
   - $x^2 - 9 = \mathbf{(x - 3)(x + 3)}$
   - $x^2 - 5x + 6 = \mathbf{(x - 2)(x - 3)}$
   - $\frac{x^2 - 9}{x - 3} = \frac{(x - 3)(x + 3)}{x - 3} = \mathbf{x + 3}$ (for $x \neq 3$).
3. **Difference expansion:**
   $f(x + h) - f(x) = \big[(x + h)^2 + 2(x + h)\big] - (x^2 + 2x) = (x^2 + 2xh + h^2 + 2x + 2h) - x^2 - 2x = \mathbf{2xh + h^2 + 2h}$.
4. **Exponents:** $\frac{1}{x^3} = \mathbf{x^{-3}}$, and $\sqrt{x} = \mathbf{x^{1/2}}$.
5. **Radian trig values:** $\sin(0) = \mathbf{0}$, $\cos(0) = \mathbf{1}$, $\sin(\pi/2) = \mathbf{1}$, $\cos(\pi) = \mathbf{-1}$.

---

## Lesson 1: Limits and Continuity

### Lab exploration (Tab 1)

| $x$ | $0.9$ | $0.99$ | $0.999$ | $1.001$ | $1.01$ | $1.1$ |
|---|---:|---:|---:|---:|---:|---:|
| $f(x) = \frac{x^2-1}{x-1}$ | $1.9$ | $1.99$ | $1.999$ | $2.001$ | $2.01$ | $2.1$ |

- Estimated limit as $x \to 1$: **$2$**.
- Algebraic simplification: $\frac{(x-1)(x+1)}{x-1} = x + 1$ ($x \neq 1$), giving a **removable discontinuity (hole)** at $(1, 2)$.
- For $\frac{1}{x}$ near $x = 0$: $\lim_{x\to 0^-}\frac{1}{x} = -\infty$ and $\lim_{x\to 0^+}\frac{1}{x} = +\infty$; because the values diverge to opposite infinities (no finite agreement), $\lim_{x\to 0}\frac{1}{x}$ **does not exist (DNE)**.

### Practice — Explain route

1. $\lim_{x \to 2} (x^3 - 4x + 7) = 2^3 - 4(2) + 7 = 8 - 8 + 7 = \mathbf{7}$.
2. $\lim_{x \to 4} \frac{x^2 - 16}{x - 4} = \lim_{x \to 4} \frac{(x-4)(x+4)}{x-4} = \lim_{x \to 4}(x+4) = \mathbf{8}$. Graph feature: a **removable hole** at $(4, 8)$.
3. $\lim_{x\to 1^-} f(x) = 1 + 2 = \mathbf{3}$; $\lim_{x\to 1^+} f(x) = \mathbf{5}$. Since $3 \neq 5$, $\lim_{x\to 1} f(x)$ **does not exist (DNE)**. Discontinuity type: **jump discontinuity**.
4. "$f(c) = 5$" states the exact height of the dot *at* $x = c$. "$\lim_{x\to c} f(x) = 5$" states the height the curve *approaches* as $x$ gets near $c$ from both sides—even if $f(c)$ is missing or moved.

### Practice — Apply route

5. Factor numerator and denominator:
   $$\lim_{x\to -2}\frac{x^2 - x - 6}{x^2 - 4} = \lim_{x\to -2}\frac{(x-3)(x+2)}{(x-2)(x+2)} = \lim_{x\to -2}\frac{x-3}{x-2} = \frac{-2-3}{-2-2} = \frac{-5}{-4} = \mathbf{\frac{5}{4}}$$
6. As $x \to 3^-$, $x - 3$ is tiny and negative, so $\lim_{x\to 3^-}\frac{2}{x-3} = \mathbf{-\infty}$. As $x \to 3^+$, $x - 3$ is tiny and positive, so $\lim_{x\to 3^+}\frac{2}{x-3} = \mathbf{+\infty}$. Type: **infinite discontinuity** (vertical asymptote $x = 3$).
7. Divide by $x^2$:
   $$\lim_{x\to \pm\infty}\frac{5x^2 - 3x + 1}{10x^2 + 4} = \lim_{x\to \pm\infty}\frac{5 - \frac{3}{x} + \frac{1}{x^2}}{10 + \frac{4}{x^2}} = \frac{5}{10} = \mathbf{\frac{1}{2}}$$
   Horizontal asymptote: **$y = \frac{1}{2}$**.

### Exit check

1. **Yes**, it exists and equals $\lim_{x\to 5}(x+5) = \mathbf{10}$.
2. **No**, it is not continuous at $x = 2$. Condition 3 fails because $\lim_{x\to 2} f(x) = 4 \neq 9 = f(2)$.
3. Dividing by $x^2$ gives $\lim_{x\to\infty}\frac{\frac{7}{x}+\frac{1}{x^2}}{1+\frac{3}{x^2}} = \frac{0}{1} = \mathbf{0}$.

---

## Lesson 2: Secant to Tangent and Derivatives

### Lab exploration (Tab 1 for $f(x) = x^2$, $x_0 = 2$)

| $h$ | $x_0 + h$ | $f(x_0 + h)$ | $\frac{f(2+h) - f(2)}{h}$ |
|---:|---:|---:|---:|
| $1.0$ | $3.0$ | $9.0000$ | $5.00$ |
| $0.5$ | $2.5$ | $6.2500$ | $4.50$ |
| $0.1$ | $2.1$ | $4.4100$ | $4.10$ |
| $0.01$ | $2.01$ | $4.0401$ | $4.01$ |
| $-0.01$ | $1.99$ | $3.9601$ | $3.99$ |

Estimated tangent slope: **$f'(2) = 4$**. At $x_0 \approx \sqrt{2} \approx 1.414$ on $0.25x^3 - 1.5x$, the curve reaches a local minimum and the tangent line becomes **horizontal (slope $0$)**.

### Practice — Explain route

1. Average rate of change on $[1, 3]$: $\frac{3^2 - 1^2}{3 - 1} = \frac{8}{2} = \mathbf{4}$. On $[1, 1.5]$: $\frac{1.5^2 - 1^2}{1.5 - 1} = \frac{1.25}{0.5} = \mathbf{2.5}$.
2. $f(x) = 3x^2 + 1$:
   $$\frac{f(x+h)-f(x)}{h} = \frac{3(x+h)^2 + 1 - (3x^2 + 1)}{h} = \frac{6xh + 3h^2}{h} = 6x + 3h$$
   Taking $h \to 0$ gives **$f'(x) = 6x$**, so **$f'(2) = 12$**.
3. $s(t) = 20t - 5t^2$:
   - Average velocity on $[1, 2]$: $s(1) = 15\text{ m}$, $s(2) = 20\text{ m}$, so $\frac{20 - 15}{2 - 1} = \mathbf{5\text{ m/s}}$.
   - Instantaneous velocity at $t = 1$: $\frac{s(1+h)-s(1)}{h} = \frac{20(1+h)-5(1+h)^2 - 15}{h} = \frac{10h - 5h^2}{h} = 10 - 5h \xrightarrow{h\to 0} \mathbf{10\text{ m/s}}$.
4. $f(x) = |x - 4|$ is **continuous** at $x = 4$ ($\lim_{x\to 4}|x-4| = 0 = f(4)$), yet **not differentiable** at $x = 4$ because of a sharp corner: left-hand slope is $-1$ while right-hand slope is $+1$.

### Practice — Apply route

5. $f(x) = \frac{1}{x}$:
   $$\frac{\frac{1}{x+h} - \frac{1}{x}}{h} = \frac{\frac{x - (x+h)}{x(x+h)}}{h} = \frac{-h}{h\,x(x+h)} = \frac{-1}{x(x+h)} \xrightarrow{h\to 0} \mathbf{-\frac{1}{x^2}}$$
6. $f(x) = \sqrt{x}$:
   $$\frac{\sqrt{x+h} - \sqrt{x}}{h} \cdot \frac{\sqrt{x+h} + \sqrt{x}}{\sqrt{x+h} + \sqrt{x}} = \frac{(x+h) - x}{h(\sqrt{x+h} + \sqrt{x})} = \frac{1}{\sqrt{x+h} + \sqrt{x}} \xrightarrow{h\to 0} \mathbf{\frac{1}{2\sqrt{x}}}$$
7. Three failure modes for differentiability at $x = c$:
   1. **Discontinuity** (hole, jump, or vertical asymptote), e.g., $1/x$ at $x = 0$.
   2. **Sharp corner or cusp** (left and right slopes disagree or blow up with opposite signs), e.g., $|x|$ at $x = 0$.
   3. **Vertical tangent** (slope approaches $\pm\infty$), e.g., $x^{1/3}$ at $x = 0$.

### Exit check

1. **Secant line** has slope $\frac{f(x_0+h)-f(x_0)}{h}$; **tangent line** has slope $\lim_{h\to 0}\frac{f(x_0+h)-f(x_0)}{h}$.
2. Units: **dollars per bicycle**. Meaning: when $50$ bicycles are being produced, total cost is increasing at approximately $\$185$ per additional bicycle.
3. **False.** Counterexample: $f(x) = |x|$ is continuous at $x = 0$, yet not differentiable at $x = 0$ due to a sharp corner.

---

## Lesson 3: Derivative Rules — Power, Product, Quotient, and Chain

### Practice — Explain route

1. (a) $f'(x) = \mathbf{12x^2 - 14x + 5}$.
   (b) Rewrite $g(x) = 6x^{1/2} + 2x^{-1} \implies g'(x) = 3x^{-1/2} - 2x^{-2} = \mathbf{\frac{3}{\sqrt{x}} - \frac{2}{x^2}}$.
2. (a) $h'(x) = \mathbf{3\cos x + 2\sin x}$.
   (b) $p'(x) = \mathbf{5e^x + 4x^3}$.
3. For $y = x^3 - 2x + 1$ at $x_0 = 2$:
   - Point: $y(2) = 8 - 4 + 1 = 5 \implies (2, 5)$.
   - Slope: $y' = 3x^2 - 2 \implies m = 3(4) - 2 = 10$.
   - Tangent line: **$y - 5 = 10(x - 2)$** (or $y = 10x - 15$).
4. $y = (x + 5)^4 \implies y' = 4(x + 5)^3 \cdot 1 = \mathbf{4(x + 5)^3}$.

### Practice — Apply route

5. Product Rule: $f'(x) = (2x)\cos x + (x^2 + 3)(-\sin x) = \mathbf{2x\cos x - (x^2 + 3)\sin x}$.
6. Quotient Rule:
   $$g'(x) = \frac{2(x^2 + 4) - (2x - 1)(2x)}{(x^2 + 4)^2} = \frac{2x^2 + 8 - 4x^2 + 2x}{(x^2 + 4)^2} = \mathbf{\frac{-2x^2 + 2x + 8}{(x^2 + 4)^2}}$$
7. (a) $y' = \cos(5x^2) \cdot 10x = \mathbf{10x\cos(5x^2)}$.
   (b) Product + Chain Rules:
   $$y' = (-2e^{-2x})(3x + 1)^4 + e^{-2x}\big[4(3x + 1)^3 \cdot 3\big] = \mathbf{e^{-2x}(3x+1)^3\big[12 - 2(3x+1)\big]} = e^{-2x}(3x+1)^3(10 - 6x)$$
8. $y = e^{2x} + \sin x$ at $x_0 = 0$:
   - $y(0) = e^0 + \sin 0 = 1 \implies (0, 1)$.
   - $y' = 2e^{2x} + \cos x \implies m = y'(0) = 2(1) + 1 = 3$.
   - Tangent line: **$y - 1 = 3(x - 0)$**, i.e., **$y = 3x + 1$**.

### Exit check

1. $\frac{d}{dx}[x^{-4}] = -4x^{-5} = \mathbf{-\frac{4}{x^5}}$.
2. $\frac{d}{dx}[\cos(3x)] = -\sin(3x)\cdot 3 = \mathbf{-3\sin(3x)}$.
3. **$y - 5 = -3(x - 2)$** (or $y = -3x + 11$).

---

## Lesson 4: Curve Sketching and Optimization

### Lab exploration (Tab 2)

For $f(x) = x^3 - 3x^2 + 2$: $f'(x) = 3x^2 - 6x = 3x(x - 2) = 0$ at $x = 0$ and $x = 2$. $f' > 0$ on $(-\infty, 0)$ and $(2, \infty)$; $f' < 0$ on $(0, 2)$. Local max at $(0, 2)$, local min at $(2, -2)$.
For the Open-Top Box: $V(2) = 128$ is the peak, where $V'(2) = 0$.

### Practice — Explain route

1. $f'(x) = 2x - 6 = 0 \implies x = \mathbf{3}$ (critical point).
   - For $x < 3$ (test $0$): $f'(0) = -6 < 0$ ($f$ decreasing).
   - For $x > 3$ (test $4$): $f'(4) = +2 > 0$ ($f$ increasing).
   - Since $f'$ changes $- \to +$, $(3, -4)$ is a **local minimum**.
2. $g(x) = x^3 - 3x + 2 \implies g'(x) = 3x^2 - 3 = 3(x - 1)(x + 1) = 0 \implies x = \mathbf{-1, 1}$.
   - Sign chart for $g'$: $(-\infty, -1)$ positive ($g'(-2) = 9$); $(-1, 1)$ negative ($g'(0) = -3$); $(1, \infty)$ positive ($g'(2) = 9$).
   - **Local maximum** at $(-1, 4)$; **local minimum** at $(1, 0)$.
3. $A(x) = 20x - x^2$ on $0 < x < 20$.
   - $A'(x) = 20 - 2x = 0 \implies x = 10$.
   - $A''(x) = -2 < 0$ (concave down $\implies$ maximum).
   - Dimensions: **$10\text{ m} \times 10\text{ m}$**, maximum area **$100\text{ m}^2$**.

### Practice — Apply route

4. $g''(x) = 6x$. Setting $g''(x) = 0 \implies x = 0$.
   - For $x < 0$, $g''(x) < 0$ (**concave down** on $(-\infty, 0)$).
   - For $x > 0$, $g''(x) > 0$ (**concave up** on $(0, \infty)$).
   - Concavity switches at $x = 0$, so **$(0, 2)$** is an inflection point.
5. $h(x) = 3x^{2/3} - 2x \implies h'(x) = 2x^{-1/3} - 2 = \frac{2(1 - x^{1/3})}{x^{1/3}}$.
   - Critical points on $(-1, 4)$: $h'(x) = 0$ at **$x = 1$**, and $h'(x)$ is undefined at **$x = 0$**.
   - Sign chart: on $(-1, 0)$, $h'(-0.125) = \frac{2(1.5)}{-0.5} = -6 < 0$; on $(0, 1)$, $h'(0.125) = \frac{2(0.5)}{0.5} = +2 > 0$; on $(1, 4)$, $h'(8 \text{ test } 2) < 0$.
   - **Local minimum** at $(0, 0)$ (cusp) and **local maximum** at $(1, 1)$.
6. Let $x$ be the length of each of the 3 perpendicular fences and $y$ be the length parallel to the river:
   - Constraint: $3x + y = 200 \implies y = 200 - 3x$, feasible domain $0 < x < \frac{200}{3}$.
   - Area: $A(x) = x(200 - 3x) = 200x - 3x^2$.
   - $A'(x) = 200 - 6x = 0 \implies x = \frac{100}{3}\text{ m} \approx 33.33\text{ m}$, and $y = 200 - 3\left(\frac{100}{3}\right) = \mathbf{100\text{ m}}$.
   - $A''(x) = -6 < 0 \implies$ **maximum**. Dimensions: **$\frac{100}{3}\text{ m}$ by $100\text{ m}$** (total area $\frac{10{,}000}{3}\text{ m}^2 \approx 3333.33\text{ m}^2$).

### Exit check

1. **Local minimum** (curve falls before $x=3$ and rises after).
2. **Local maximum** at $x = 2$ (horizontal tangent and concave down).
3. To discard critical points outside the physical domain (like $x = 6$ in the box problem where the side length becomes $0$) and confirm whether endpoints need checking.

---

## Lesson 5: Riemann Sums and Definite Integrals

### Lab exploration (Tab 3 for $f(x) = x^2$ on $[0, 2]$, $n = 4$, $\Delta x = 0.5$)

| Subinterval | Left $x_{i-1}$ | Right $x_i$ | Midpoint $m_i$ |
|---|---:|---:|---:|
| 1: $[0, 0.5]$ | $0$ | $0.5$ | $0.25$ |
| 2: $[0.5, 1.0]$ | $0.5$ | $1.0$ | $0.75$ |
| 3: $[1.0, 1.5]$ | $1.0$ | $1.5$ | $1.25$ |
| 4: $[1.5, 2.0]$ | $1.5$ | $2.0$ | $1.75$ |

- $L_4 = 0.5(0 + 0.25 + 1 + 2.25) = \mathbf{1.75}$ (underestimates because $x^2$ is increasing on $[0, 2]$).
- $R_4 = 0.5(0.25 + 1 + 2.25 + 4) = \mathbf{3.75}$ (overestimates).
- $M_4 = 0.5(0.0625 + 0.5625 + 1.5625 + 3.0625) = 0.5(5.25) = \mathbf{2.625}$ (closest to exact $\frac{8}{3} \approx 2.6667$).

### Practice — Explain route

1. $\Delta x = \frac{4 - 0}{4} = 1$, grid $0, 1, 2, 3, 4$, $f(x) = 2x + 1$:
   - (a) $L_4 = 1\big[f(0)+f(1)+f(2)+f(3)\big] = 1(1 + 3 + 5 + 7) = \mathbf{16}$.
   - (b) $R_4 = 1\big[f(1)+f(2)+f(3)+f(4)\big] = 1(3 + 5 + 7 + 9) = \mathbf{24}$.
   - (c) $M_4 = 1\big[f(0.5)+f(1.5)+f(2.5)+f(3.5)\big] = 1(2 + 4 + 6 + 8) = \mathbf{20}$.
   - Exact trapezoid area: $\frac{1 + 9}{2}\cdot 4 = \mathbf{20}$ (since the function is linear, $M_4$ is exact!).
2. $\Delta t = 2\text{ s}$:
   - $L_3 = 2(1.5 + 3.0 + 4.0) = \mathbf{17.0\text{ m}}$.
   - $R_3 = 2(3.0 + 4.0 + 3.5) = \mathbf{21.0\text{ m}}$.
3. Line $y = x - 1$ crosses the $x$-axis at $x = 1$:
   - On $[-2, 1]$, triangle below axis has base $3$ and height $3$: area $= -\frac{1}{2}(3)(3) = -4.5$.
   - On $[1, 4]$, triangle above axis has base $3$ and height $3$: area $= +\frac{1}{2}(3)(3) = +4.5$.
   - Signed integral: $-4.5 + 4.5 = \mathbf{0}$.
4. When $f$ is strictly decreasing on $[a, b]$, every subinterval has $f(x_i) < f(x_{i-1})$, so every right rectangle is shorter than the corresponding left rectangle; therefore $R_n < L_n$.

### Practice — Apply route

5. $\Delta x = \frac{3 - 1}{4} = 0.5$, midpoints $1.25, 1.75, 2.25, 2.75$ (i.e., $\frac{5}{4}, \frac{7}{4}, \frac{9}{4}, \frac{11}{4}$):
   $$M_4 = \frac{1}{2}\left(\frac{4}{5} + \frac{4}{7} + \frac{4}{9} + \frac{4}{11}\right) = 2\left(\frac{1}{5} + \frac{1}{7} + \frac{1}{9} + \frac{1}{11}\right) = 2(0.2 + 0.142857 + 0.111111 + 0.090909) \approx \mathbf{1.0898}$$
   *(Exact fraction: $\frac{3776}{3465}$.)*
6. (a) $\int_0^2 f(x)\,dx = \int_0^5 f(x)\,dx - \int_2^5 f(x)\,dx = 12 - 7 = \mathbf{5}$.
   (b) $\int_0^2 [4f(x) - 2g(x)]\,dx = 4(5) - 2(-3) = 20 + 6 = \mathbf{26}$.
   (c) $\int_5^0 f(x)\,dx = -\int_0^5 f(x)\,dx = \mathbf{-12}$.
7. Because $f$ is decreasing, **$R_{10} < \int_1^5 f(x)\,dx < L_{10}$**. When $f$ is linear, $M_{10}$ has zero error (each midpoint trapezoid error cancels symmetrically); when $f$ is concave up, tangent-midpoint rectangles slightly underestimate the exact integral, yet remain much closer than $L_{10}$ or $R_{10}$.

### Exit check

1. $\Delta x = \frac{8 - 2}{12} = \mathbf{0.5}$ (or $\frac{1}{2}$).
2. The region below the $x$-axis on $[0, 4]$ has $5$ square units **more** area than the region above the $x$-axis.
3. $\int_1^7 f(x)\,dx = \int_1^3 f(x)\,dx + \int_3^7 f(x)\,dx = 6 + (-2) = \mathbf{4}$.

---

## Lesson 6: Antiderivatives and the Fundamental Theorem of Calculus

### Practice — Explain route

1. (a) $\mathbf{2x^3 - 2x^2 + 5x + C}$.
   (b) $\mathbf{3\sin x + 2e^x + C}$.
2. (a) $\big[x^2 + 3x\big]_1^3 = (9 + 9) - (1 + 3) = 18 - 4 = \mathbf{14}$.
   (b) $\big[x^3 - x\big]_0^2 = (8 - 2) - 0 = \mathbf{6}$.
3. Exact value $\frac{8}{3} \approx 2.6667$. Errors: $|L_4 - \frac{8}{3}| \approx 0.9167$, $|R_4 - \frac{8}{3}| \approx 1.0833$, $|M_4 - \frac{8}{3}| \approx 0.0417$. **$M_4$ (Midpoint)** was by far the closest!
4. $\int_0^5 (4t + 2)\,dt = \big[2t^2 + 2t\big]_0^5 = 50 + 10 - 0 = \mathbf{60\text{ liters}}$.

### Practice — Apply route

5. (a) $\big[-2\cos x + \sin x\big]_0^{\pi/2} = (-2(0) + 1) - (-2(1) + 0) = 1 - (-2) = \mathbf{3}$.
   (b) Rewrite $\int_1^4 (x^{1/2} - 2x^{-2})\,dx = \left[\frac{2}{3}x^{3/2} + \frac{2}{x}\right]_1^4 = \left(\frac{2}{3}(8) + \frac{1}{2}\right) - \left(\frac{2}{3} + 2\right) = \frac{16}{3} + \frac{1}{2} - \frac{8}{3} = \frac{8}{3} + \frac{1}{2} = \mathbf{\frac{19}{6}}$.
6. (a) $A'(x) = \mathbf{x^4 - 5\cos x}$.
   (b) $B'(x) = \frac{1}{(x^3)^2 + 1} \cdot 3x^2 = \mathbf{\frac{3x^2}{x^6 + 1}}$.
7. $v(t) = 2t - 4$: zero at $t = 2$ ($v < 0$ on $[0, 2)$, $v > 0$ on $(2, 5]$).
   - (a) Net displacement: $\int_0^5 (2t - 4)\,dt = \big[t^2 - 4t\big]_0^5 = (25 - 20) - 0 = \mathbf{5\text{ m}}$.
   - (b) Total distance: $\big|\int_0^2 (2t-4)\,dt\big| + \big|\int_2^5 (2t-4)\,dt\big| = |4 - 8| + |(25-20) - (4-8)| = |-4| + |9| = \mathbf{13\text{ m}}$.
8. $F(x) = x^3 + e^x + C$. Since $F(0) = 0 + 1 + C = 5$, we get $C = 4 \implies \mathbf{F(x) = x^3 + e^x + 4}$.

### Exit check

1. An indefinite integral represents the entire family of curves differing by a vertical shift $C$; in FTC Part 2, $(F(b)+C)-(F(a)+C) = F(b)-F(a)$ so $C$ cancels.
2. **$\cos(x^2)$** by FTC Part 1.
3. Whenever the object moves backward and forward by equal amounts so positive and negative signed areas cancel out (e.g., returning to the starting position).

---

## Week 3 Review Quiz — Worked Key

### Part A: Core (Explain and Apply)

1. $\lim_{x\to 3}\frac{x^2-9}{x-3} = \lim_{x\to 3}\frac{(x-3)(x+3)}{x-3} = \lim_{x\to 3}(x+3) = \mathbf{6}$.
   Type: **removable discontinuity (hole)** at $(3, 6)$. The limit depends only on $f(x)$ for $x$ arbitrarily close to $3$ ($x \neq 3$), not on $f(3)$.
2. $\lim_{x\to 2^-} g(x) = 2(2)+1 = \mathbf{5}$; $\lim_{x\to 2^+} g(x) = 2^2+1 = \mathbf{5}$; therefore $\lim_{x\to 2} g(x) = \mathbf{5}$.
   **Not continuous** at $x = 2$: $g(2) = 7$ is defined and $\lim_{x\to 2} g(x) = 5$ exists, yet $\lim_{x\to 2} g(x) \neq g(2)$ (condition 3 fails).
3. (a) Average rate on $[1, 3]$: $\frac{(3^2+1)-(1^2+1)}{3-1} = \frac{10-2}{2} = \mathbf{4}$.
   (b) $\lim_{h\to 0}\frac{(1+h)^2 + 1 - 2}{h} = \lim_{h\to 0}\frac{2h + h^2}{h} = \lim_{h\to 0}(2 + h) = \mathbf{2}$.
4. (a) $h'(x) = \mathbf{6x^2 - 6 - 5\sin x}$.
   (b) $h(0) = 5\cos(0) = 5$, and $m = h'(0) = 0 - 6 - 0 = -6$. Tangent line: **$y - 5 = -6(x - 0)$**, i.e., **$y = -6x + 5$**.
5. (a) $p'(x) = 3x^2 - 6x - 9 = 3(x^2 - 2x - 3) = 3(x - 3)(x + 1) = 0 \implies$ critical points at **$x = -1$** and **$x = 3$**.
   (b) Sign chart: $p'(-2) > 0$, $p'(0) = -9 < 0$, $p'(4) > 0$.
   - $x = -1$ ($+ \to -$): **local maximum** at $(-1, 9)$.
   - $x = 3$ ($- \to +$): **local minimum** at $(3, -23)$.
6. $\Delta x = \frac{3 - 0}{3} = 1$; right endpoints $x_1 = 1, x_2 = 2, x_3 = 3$.
   Heights: $f(1) = 2$, $f(2) = 5$, $f(3) = 10$.
   $R_3 = 1(2 + 5 + 10) = \mathbf{17}$. Because $x^2 + 1$ is strictly increasing on $[0, 3]$, **$R_3$ overestimates** the exact integral (exact value is $12$).
7. $\int_1^4 (3x^2 - 2x + 1)\,dx = \big[x^3 - x^2 + x\big]_1^4 = (64 - 16 + 4) - (1 - 1 + 1) = 52 - 1 = \mathbf{51}$.
8. $\int_0^{2\pi} \sin x\,dx = \big[-\cos x\big]_0^{2\pi} = (-\cos 2\pi) - (-\cos 0) = -1 - (-1) = \mathbf{0}$.
   Geometrically, the positive arch on $[0, \pi]$ (area $+2$) and the identical negative arch below the axis on $[\pi, 2\pi]$ (signed area $-2$) cancel out to $0$.

### Part B: Apply Extension

9. (a) $\lim_{x\to\infty}\frac{4 - \frac{5}{x} + \frac{1}{x^2}}{2 + \frac{7}{x^2}} = \frac{4}{2} = \mathbf{2}$; horizontal asymptote **$y = 2$**.
   (b) Product + Chain Rule: $f'(x) = 2x e^{3x} + x^2(3e^{3x}) = \mathbf{x(2 + 3x)e^{3x}}$.
   (c) Quotient + Chain Rule: $q'(x) = \mathbf{\frac{2\cos(2x)\,(x + 1) - \sin(2x)}{(x + 1)^2}}$.
10. $p''(x) = 6x - 6 = 6(x - 1) = 0 \implies x = 1$.
    - Concave down ($p'' < 0$) on **$(-\infty, 1)$**; concave up ($p'' > 0$) on **$(1, \infty)$**.
    - Inflection point at **$(1, -7)$** ($p(1) = 1 - 3 - 9 + 4 = -7$).
11. Let $x$ be each of the two sides perpendicular to the wall and $y$ be the side parallel to the wall:
    - Constraint: $2x + y = 120 \implies y = 120 - 2x$ ($0 < x < 60$).
    - Area: $A(x) = x(120 - 2x) = 120x - 2x^2$.
    - $A'(x) = 120 - 4x = 0 \implies x = \mathbf{30\text{ m}}$, $y = 120 - 60 = \mathbf{60\text{ m}}$.
    - Verification: $A''(x) = -4 < 0$ (concave down $\implies$ maximum). Dimensions: **$30\text{ m} \times 60\text{ m}$** (maximum area $1800\text{ m}^2$).
12. (a) FTC Part 1 + Chain Rule: $\sqrt{(x^2)^3 + 1}\cdot (2x) = \mathbf{2x\sqrt{x^6 + 1}}$.
    (b) $v(t) = t^2 - 4$ changes sign at $t = 2$ ($v < 0$ on $[0, 2)$, $v > 0$ on $(2, 3]$):
    - **Net displacement:** $\int_0^3 (t^2 - 4)\,dt = \left[\frac{t^3}{3} - 4t\right]_0^3 = (9 - 12) - 0 = \mathbf{-3\text{ m}}$.
    - **Total distance:** $\left|\int_0^2 (t^2 - 4)\,dt\right| + \left|\int_2^3 (t^2 - 4)\,dt\right| = \left|\frac{8}{3} - 8\right| + \left|-3 - \left(\frac{8}{3} - 8\right)\right| = \left|-\frac{16}{3}\right| + \left|\frac{7}{3}\right| = \frac{16}{3} + \frac{7}{3} = \mathbf{\frac{23}{3}\text{ m}}$ ($\approx 7.67\text{ m}$).
