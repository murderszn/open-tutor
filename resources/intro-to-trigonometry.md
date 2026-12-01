# Trigonometry — Radians, the Unit Circle, Identities & Waves

A self-contained, step-by-step reference guide covering right-triangle foundations, radian measure, standard-position angles, the unit circle, core trigonometric identities, sinusoidal graphs, and periodic modeling. Built for independent learners and adults with basic algebra and right-triangle geometry; no previous trigonometry course is required.

[Five-lesson unit](../assignments/math/intro-to-trigonometry/README.md) · [Adult teaching guide](../assignments/math/intro-to-trigonometry/teacher-guide.md) · [Resource pack](../assignments/math/intro-to-trigonometry/resource-pack.md) · [Unit Circle & Wave Explorer](../assignments/math/intro-to-trigonometry/resources/unit-circle-wave-explorer/index.html)

## Right-triangle foundations (SOH-CAH-TOA)

Before stepping onto the unit circle, trigonometry begins inside a **right triangle** with one $90^\circ$ angle and an acute reference angle $\theta$. Relative to $\theta$, label the three sides:

- **Hypotenuse ($\text{hyp}$):** the longest side, always opposite the $90^\circ$ angle.
- **Opposite ($\text{opp}$):** the leg across from angle $\theta$.
- **Adjacent ($\text{adj}$):** the leg next to angle $\theta$ that is not the hypotenuse.

```text
          /|
         / |
   hyp  /  |  opp
       /   |
      / θ  | 90°
     /_____|
       adj
```

The three primary ratios (**SOH-CAH-TOA**) and their three **reciprocal ratios** depend only on the angle $\theta$, not on how big the triangle is scaled:

| Ratio | Abbreviation | Definition | Reciprocal partner |
|---|---|---|---|
| $\sin\theta$ | **S**ine = **O**pp / **H**yp | $\dfrac{\text{opp}}{\text{hyp}}$ | $\csc\theta = \dfrac{1}{\sin\theta} = \dfrac{\text{hyp}}{\text{opp}}$ |
| $\cos\theta$ | **C**osine = **A**dj / **H**yp | $\dfrac{\text{adj}}{\text{hyp}}$ | $\sec\theta = \dfrac{1}{\cos\theta} = \dfrac{\text{hyp}}{\text{adj}}$ |
| $\tan\theta$ | **T**angent = **O**pp / **A**dj | $\dfrac{\text{opp}}{\text{adj}}$ | $\cot\theta = \dfrac{1}{\tan\theta} = \dfrac{\text{adj}}{\text{opp}}$ |

### Two special right triangles

Two geometric right triangles supply all the exact irrational values of the standard unit circle:

1. **$45^\circ\text{-}45^\circ\text{-}90^\circ$ (isosceles right triangle):** Cut a unit square diagonally. With legs $1, 1$ and hypotenuse $\sqrt{2}$ (or scaled to hypotenuse $1$, legs $\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2}$):
   $$\sin 45^\circ = \frac{\sqrt{2}}{2}, \qquad \cos 45^\circ = \frac{\sqrt{2}}{2}, \qquad \tan 45^\circ = 1$$
2. **$30^\circ\text{-}60^\circ\text{-}90^\circ$ (half of an equilateral triangle):** Cut an equilateral triangle of side $2$ in half. With short leg $1$ (opposite $30^\circ$), long leg $\sqrt{3}$ (opposite $60^\circ$), and hypotenuse $2$ (or scaled to hypotenuse $1$, legs $\frac{1}{2}$ and $\frac{\sqrt{3}}{2}$):
   $$\sin 30^\circ = \frac{1}{2},\quad \cos 30^\circ = \frac{\sqrt{3}}{2},\quad \tan 30^\circ = \frac{1}{\sqrt{3}} = \frac{\sqrt{3}}{3}$$
   $$\sin 60^\circ = \frac{\sqrt{3}}{2},\quad \cos 60^\circ = \frac{1}{2},\quad \tan 60^\circ = \sqrt{3}$$

## Angles in standard position and radians

Right triangles restrict $\theta$ to $0^\circ < \theta < 90^\circ$. To describe rotation, waves, and circular motion of *any* size and direction, place the angle on the $(x, y)$ coordinate plane in **standard position**:

- **Vertex** at the origin $(0, 0)$.
- **Initial side** along the positive $x$-axis.
- **Positive rotation** sweeps **counterclockwise**; **negative rotation** sweeps **clockwise**.
- **Coterminal angles** share the exact same terminal ray because they differ by an integer multiple of a full turn:
  $$\theta_{\text{coterminal}} = \theta + 360^\circ k \quad (\text{or } \theta + 2\pi k),\qquad k \in \mathbb{Z}$$
- **Reference angle ($\theta_{\text{ref}}$):** the acute angle ($0^\circ \le \theta_{\text{ref}} \le 90^\circ$, or $0 \le \theta_{\text{ref}} \le \frac{\pi}{2}$) formed between the terminal ray and the **nearest part of the $x$-axis** (never the $y$-axis).

### What is a radian?

One **radian** is the central angle formed when you wrap a circle's radius $r$ along its own circumference—so the intercepted arc length $s$ equals $r$. Because a full circumference is $C = 2\pi r$, one full counterclockwise turn measures:

$$360^\circ = 2\pi\text{ radians} \implies 180^\circ = \pi\text{ radians}$$

- **Degrees to radians:** multiply by $\dfrac{\pi}{180^\circ}$.
- **Radians to degrees:** multiply by $\dfrac{180^\circ}{\pi}$.
- **Numeric intuition:** $1\text{ rad} \approx 57.3^\circ$, $\frac{\pi}{2} \approx 1.57\text{ rad}$, $\pi \approx 3.14\text{ rad}$, $2\pi \approx 6.28\text{ rad}$.

### Arc length and sector area

When $\theta$ is measured **in radians** (not degrees) on a circle of radius $r$:

- **Arc length:** $s = r\theta$
- **Sector area:** $A = \dfrac{1}{2}r^2\theta$

> **Unit warning:** Always convert degrees to radians before substituting into $s = r\theta$ or $A = \frac{1}{2}r^2\theta$. Using degrees directly overstates the length or area by a factor of $\frac{180}{\pi} \approx 57.3$.

## The unit circle

The **unit circle** is the circle centered at $(0, 0)$ with radius $r = 1$, defined by the equation:

$$x^2 + y^2 = 1$$

For any angle $\theta$ in standard position whose terminal ray meets the unit circle at $(x, y)$:

$$\cos\theta = x, \qquad \sin\theta = y, \qquad \tan\theta = \frac{y}{x} \quad (x \ne 0)$$

$$\sec\theta = \frac{1}{x}\ (x\ne 0), \qquad \csc\theta = \frac{1}{y}\ (y\ne 0), \qquad \cot\theta = \frac{x}{y}\ (y\ne 0)$$

Because $r = 1$ everywhere on the circle, $-1 \le \cos\theta \le 1$ and $-1 \le \sin\theta \le 1$ for every real angle $\theta$.

### Quadrant signs (ASTC)

```text
               y  (sin = y > 0)
               |
   Quadrant II | Quadrant I
    (-, +)     |   (+, +)
   sin, csc > 0|  ALL > 0
 --------------+-------------- x  (cos = x > 0)
   Quadrant III| Quadrant IV
    (-, -)     |   (+, -)
   tan, cot > 0|  cos, sec > 0
               |
```

A classic memory aid moving counterclockwise from Quadrant I to Quadrant IV is **ASTC** (**A**ll **S**tudents **T**ake **C**alculus):

- **Quadrant I** ($0 < \theta < \frac{\pi}{2}$): **A**ll six ratios are positive ($x > 0, y > 0$).
- **Quadrant II** ($\frac{\pi}{2} < \theta < \pi$): **S**ine (and $\csc$) are positive ($x < 0, y > 0$).
- **Quadrant III** ($\pi < \theta < \frac{3\pi}{2}$): **T**angent (and $\cot$) are positive ($x < 0, y < 0$, so $y/x > 0$).
- **Quadrant IV** ($\frac{3\pi}{2} < \theta < 2\pi$): **C**osine (and $\sec$) are positive ($x > 0, y < 0$).

### Complete reference table: 16 standard unit circle angles

To find any value quickly without memorizing 16 separate coordinate pairs, find the **reference angle** ($\frac{\pi}{6}$, $\frac{\pi}{4}$, $\frac{\pi}{3}$, or an axis angle) for the magnitude, then apply the **quadrant signs** for $x = \cos\theta$ and $y = \sin\theta$.

| Degrees | Radians | Quadrant / Axis | $(x, y) = (\cos\theta, \sin\theta)$ | $\tan\theta$ |
|---|---|---|---|---|
| $0^\circ$ | $0$ | $+x$-axis | $(1, 0)$ | $0$ |
| $30^\circ$ | $\frac{\pi}{6}$ | I | $\left(\frac{\sqrt{3}}{2}, \frac{1}{2}\right)$ | $\frac{\sqrt{3}}{3}$ |
| $45^\circ$ | $\frac{\pi}{4}$ | I | $\left(\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2}\right)$ | $1$ |
| $60^\circ$ | $\frac{\pi}{3}$ | I | $\left(\frac{1}{2}, \frac{\sqrt{3}}{2}\right)$ | $\sqrt{3}$ |
| $90^\circ$ | $\frac{\pi}{2}$ | $+y$-axis | $(0, 1)$ | Undefined |
| $120^\circ$ | $\frac{2\pi}{3}$ | II | $\left(-\frac{1}{2}, \frac{\sqrt{3}}{2}\right)$ | $-\sqrt{3}$ |
| $135^\circ$ | $\frac{3\pi}{4}$ | II | $\left(-\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2}\right)$ | $-1$ |
| $150^\circ$ | $\frac{5\pi}{6}$ | II | $\left(-\frac{\sqrt{3}}{2}, \frac{1}{2}\right)$ | $-\frac{\sqrt{3}}{3}$ |
| $180^\circ$ | $\pi$ | $-x$-axis | $(-1, 0)$ | $0$ |
| $210^\circ$ | $\frac{7\pi}{6}$ | III | $\left(-\frac{\sqrt{3}}{2}, -\frac{1}{2}\right)$ | $\frac{\sqrt{3}}{3}$ |
| $225^\circ$ | $\frac{5\pi}{4}$ | III | $\left(-\frac{\sqrt{2}}{2}, -\frac{\sqrt{2}}{2}\right)$ | $1$ |
| $240^\circ$ | $\frac{4\pi}{3}$ | III | $\left(-\frac{1}{2}, -\frac{\sqrt{3}}{2}\right)$ | $\sqrt{3}$ |
| $270^\circ$ | $\frac{3\pi}{2}$ | $-y$-axis | $(0, -1)$ | Undefined |
| $300^\circ$ | $\frac{5\pi}{3}$ | IV | $\left(\frac{1}{2}, -\frac{\sqrt{3}}{2}\right)$ | $-\sqrt{3}$ |
| $315^\circ$ | $\frac{7\pi}{4}$ | IV | $\left(\frac{\sqrt{2}}{2}, -\frac{\sqrt{2}}{2}\right)$ | $-1$ |
| $330^\circ$ | $\frac{11\pi}{6}$ | IV | $\left(\frac{\sqrt{3}}{2}, -\frac{1}{2}\right)$ | $-\frac{\sqrt{3}}{3}$ |
| $360^\circ$ | $2\pi$ | $+x$-axis | $(1, 0)$ | $0$ |

## Core trigonometric identities

An **identity** is an equation that holds true for every angle $\theta$ where both sides are defined.

### Reciprocal and quotient identities

$$\csc\theta = \frac{1}{\sin\theta}, \qquad \sec\theta = \frac{1}{\cos\theta}, \qquad \cot\theta = \frac{1}{\tan\theta}$$

$$\tan\theta = \frac{\sin\theta}{\cos\theta}, \qquad \cot\theta = \frac{\cos\theta}{\sin\theta}$$

### Pythagorean identities

Substitute $x = \cos\theta$ and $y = \sin\theta$ directly into the unit circle equation $x^2 + y^2 = 1$ (convention: $\sin^2\theta$ means $(\sin\theta)^2$):

$$\sin^2\theta + \cos^2\theta = 1$$

Divide every term by $\cos^2\theta$ (when $\cos\theta \ne 0$) to get the second form, and divide every term by $\sin^2\theta$ (when $\sin\theta \ne 0$) to get the third:

$$1 + \tan^2\theta = \sec^2\theta, \qquad 1 + \cot^2\theta = \csc^2\theta$$

### Even/odd (symmetry) identities

Replacing $\theta$ with $-\theta$ reflects the unit-circle point $(x, y)$ across the $x$-axis to $(x, -y)$:

- **Even functions** (same $x$-coordinate): $\cos(-\theta) = \cos\theta$, $\sec(-\theta) = \sec\theta$.
- **Odd functions** (negated $y$-coordinate): $\sin(-\theta) = -\sin\theta$, $\csc(-\theta) = -\csc\theta$, $\tan(-\theta) = -\tan\theta$, $\cot(-\theta) = -\cot\theta$.

### Cofunction identities

In a right triangle, the two acute angles $\theta$ and $\frac{\pi}{2} - \theta$ swap which leg is opposite and which is adjacent:

$$\sin\left(\frac{\pi}{2} - \theta\right) = \cos\theta, \qquad \cos\left(\frac{\pi}{2} - \theta\right) = \sin\theta$$
$$\tan\left(\frac{\pi}{2} - \theta\right) = \cot\theta, \qquad \sec\left(\frac{\pi}{2} - \theta\right) = \csc\theta$$

## Sinusoidal waves and transformations

As a point travels steadily around the unit circle, tracking its height $y = \sin x$ or horizontal position $y = \cos x$ against angle $x$ (in radians) unwraps circular motion into a **periodic wave**:

- **Parent sine wave ($y = \sin x$):** Starts at the midline $(0, 0)$, rises to a crest $(\frac{\pi}{2}, 1)$, crosses $(\pi, 0)$, drops to a trough $(\frac{3\pi}{2}, -1)$, and returns to $(2\pi, 0)$. Period $= 2\pi$, amplitude $= 1$, midline $y = 0$, range $[-1, 1]$.
- **Parent cosine wave ($y = \cos x$):** Starts at a crest $(0, 1)$, crosses $(\frac{\pi}{2}, 0)$, reaches a trough $(\pi, -1)$, crosses $(\frac{3\pi}{2}, 0)$, and returns to $(2\pi, 1)$. Same shape as sine, shifted left by $\frac{\pi}{2}$.
- **Parent tangent curve ($y = \tan x$):** Repeats every **$\pi$** radians (`period` $= \pi$), passes through $(0, 0)$, and has **vertical asymptotes** wherever $\cos x = 0$ ($x = \pm\frac{\pi}{2}, \pm\frac{3\pi}{2}, \dots$). Range is $(-\infty, \infty)$; amplitude does not apply.

### Transformed wave equation

$$y = A\sin\bigl(B(x - C)\bigr) + D \qquad \text{or} \qquad y = A\cos\bigl(B(x - C)\bigr) + D$$

| Parameter | Geometric effect | Key formula |
|---|---|---|
| **$A$** | Vertical stretch / reflection across midline | **Amplitude** $= |A|$ (if $A < 0$, wave flips vertically) |
| **$B$** | Horizontal compression / stretch | **Period** $T = \dfrac{2\pi}{|B|}$ (for $\tan$: $\dfrac{\pi}{|B|}$); **Frequency** $f = \dfrac{1}{T} = \dfrac{|B|}{2\pi}$ |
| **$C$** | Horizontal **phase shift** (inside factored parentheses) | Shifts right if $C > 0$, left if $C < 0$ (Watch: $Bx - k = B(x - \frac{k}{B})$, so $C = \frac{k}{B}$) |
| **$D$** | Vertical shift (**midline**) | Midline $y = D$; **Range** $= [D - |A|,\, D + |A|]$ |

## Modeling periodic phenomena

Any real-world measurement that repeats smoothly between a stable maximum and minimum over a constant cycle length can be modeled with a sine or cosine curve:

1. **Find the midline ($D$):** Average of the maximum and minimum values: $D = \dfrac{\text{max} + \text{min}}{2}$.
2. **Find the amplitude ($|A|$):** Half the total swing from trough to crest: $|A| = \dfrac{\text{max} - \text{min}}{2}$.
3. **Find the angular rate ($B$):** From the cycle period $T$, compute $B = \dfrac{2\pi}{T}$ (so each full cycle of $T$ units advances the angle by $2\pi$ radians).
4. **Choose sine vs. cosine and phase shift ($C$):**
   - Use **$+\cos$** with $C = t_{\max}$ if you know the time of a **maximum**, or **$-\cos$** with $C = t_{\min}$ if starting at a **minimum** (such as boarding a Ferris wheel at its lowest point at $t = 0$).
   - Use **$+\sin$** with $C = t_{\text{mid, rising}}$ if you know when the value crosses the midline on the way up.

Common real-world applications include **Ferris wheel cabin height** (meters vs. minutes), **coastal ocean tides** (depth vs. hours), **seasonal daylight length** (hours vs. day or month of the year), and **acoustic sound waves** (air pressure vs. milliseconds, where frequency controls pitch and amplitude controls loudness).

---

[Assignments index](../assignments/README.md) · [Resources index](README.md) · [Open the Unit Circle & Wave Explorer](../assignments/math/intro-to-trigonometry/resources/unit-circle-wave-explorer/index.html)
