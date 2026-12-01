# Lesson 4: Circles, Arcs, and Coordinate Equations

**Route:** Geometry Route · **Time:** 40–50 minutes · **Reference:** [Circles, radians, and right-triangle bridges](../../../resources/algebra-geometry-bridges-to-trig-and-calc.md#circles-radians-and-right-triangle-bridges)

## Learning objectives

By the end of this lesson, you will be able to:
1. Write the standard equation of a circle $(x - h)^2 + (y - k)^2 = r^2$ and recover $(h, k)$ and $r$ from expanded form by completing the square.
2. Apply perpendicularity of tangents and chord bisectors, plus the central vs. inscribed angle relationship.
3. Define radian measure from circumference $C = 2\pi r$, convert between degrees and radians, and compute arc length $s = r\theta$.
4. Embed a right triangle inside a circle of radius $r$ to express coordinates as $(x, y) = (r\cos\theta, r\sin\theta)$ and preview the unit circle $(\cos\theta, \sin\theta)$.

## Warm-Up (5 minutes)

Solve in your [student notebook](student-notebook.md):

1. Find the distance between $(1, 2)$ and $(4, 6)$ using the Pythagorean theorem.
2. State the exact circumference $C$ of a circle with radius $r = 10$.
3. In a right triangle with hypotenuse $13$, leg $5$ adjacent to angle $\theta$, and leg $12$ opposite angle $\theta$, write $\cos\theta$ and $\sin\theta$.

## Core concept and worked examples (15 minutes)

### 1. Coordinate equation of a circle

Every point $(x, y)$ at distance $r$ from center $(h, k)$ satisfies the Pythagorean theorem:

$$(x - h)^2 + (y - k)^2 = r^2$$

When given an expanded equation like $x^2 + y^2 + Dx + Ey + F = 0$, complete the square on $x$ and $y$ separately to recover the center and radius.

### 2. Chords, tangents, and angles

```text
          P (tangent point)
     ----*---------> tangent line (OP ⊥ tangent)
        /|
       / |
      O  |  chord AB: perpendicular from O bisects AB
     / \ |
    A---B*  inscribed angle = (1/2) central angle on same arc
```

### 3. Radians and the embedded right triangle

Because $C = 2\pi r$, wrapping one radius $r$ along the circle's rim sweeps out **$1\text{ radian}$**, so $s = r\theta$ ($\theta$ in radians) and $360^\circ = 2\pi\text{ rad}$ ($180^\circ = \pi\text{ rad}$).

Now center a circle of radius $r$ at the origin and drop a vertical leg from $P(x, y)$ to the $x$-axis:

```text
            y
            |       P(x, y)
            |      /|
            |  r  / | y = r sin(θ)
            |    /θ |
      ------+---O---+--------- x
            | x = r cos(θ)
```

Right-triangle ratios give $\cos\theta = \frac{x}{r}$ and $\sin\theta = \frac{y}{r}$, so:

$$(x, y) = (r\cos\theta,\; r\sin\theta)$$

When $r = 1$ (the **unit circle**), $P$ is simply $(\cos\theta, \sin\theta)$ and $x^2 + y^2 = 1$ becomes $\cos^2\theta + \sin^2\theta = 1$.

### Worked example A: Completing the square on a circle

Find the center and radius of $x^2 + y^2 - 8x + 2y + 8 = 0$.
1. Group and move $8$: $(x^2 - 8x) + (y^2 + 2y) = -8$.
2. Complete each square: add $(-4)^2 = 16$ and $1^2 = 1$ to both sides:
   $$(x^2 - 8x + 16) + (y^2 + 2y + 1) = -8 + 16 + 1 = 9$$
3. Factor: $(x - 4)^2 + (y + 1)^2 = 3^2$. Center is $(4, -1)$ and radius is $r = 3$.

### Worked example B: Embedded right triangle

A point $P(x, y)$ lies on the circle $x^2 + y^2 = 10^2$ in Quadrant I with $x = 6$.
1. Find $y$: $6^2 + y^2 = 100 \implies y^2 = 64 \implies y = 8$ (positive in Quadrant I).
2. Read the trig ratios from the embedded right triangle:
   $$\cos\theta = \frac{x}{r} = \frac{6}{10} = \frac{3}{5}, \qquad \sin\theta = \frac{y}{r} = \frac{8}{10} = \frac{4}{5}$$
   Notice $\left(\frac{3}{5}\right)^2 + \left(\frac{4}{5}\right)^2 = \frac{9}{25} + \frac{16}{25} = 1$.

> **Why this bridges to Trigonometry and Calculus:**
> - **Trigonometry:** Extending $(x/r, y/r)$ to all four quadrants defines $\cos\theta$ and $\sin\theta$ for any angle, negative or larger than $90^\circ$.
> - **Calculus:** Measuring $\theta$ in radians ensures $s = r\theta$ has no messy $\frac{\pi}{180}$ factor, which is why $\lim_{\theta\to 0}\frac{\sin\theta}{\theta} = 1$ and $\frac{d}{d\theta}(\sin\theta) = \cos\theta$ work cleanly only in radians.

## Practice set (20 minutes)

Sketch diagrams and show all steps in your [student notebook](student-notebook.md).

### Core practice

1. Write the standard equation of the circle with center $(-3, 4)$ and radius $5$. Then test whether $(0, 0)$ lies **inside**, **on**, or **outside** the circle.
2. Complete the square in $x$ and $y$ to find the center and radius of each circle:
   - (a) $x^2 + y^2 - 10x + 4y + 20 = 0$
   - (b) $x^2 + y^2 + 6x - 8y = 0$
3. Apply circle theorems (draw a quick sketch for each):
   - (a) A circle centered at $O$ has radius $10\text{ cm}$ and a chord $AB$ of length $16\text{ cm}$. Find the perpendicular distance from $O$ to chord $AB$.
   - (b) Line $\ell$ is tangent to circle $O$ at point $P$. If $OP = 5\text{ cm}$ and point $Q$ lies on $\ell$ with $PQ = 12\text{ cm}$, find the distance $OQ$.
   - (c) Central angle $\angle AOB$ measures $110^\circ$. Find the measure of an inscribed angle $\angle ACB$ that intercepts the same minor arc $AB$.
4. Radians and arc length:
   - (a) Convert to exact radians (in terms of $\pi$): $30^\circ$, $135^\circ$, $240^\circ$.
   - (b) Convert to degrees: $\frac{\pi}{4}$, $\frac{5\pi}{6}$, $\frac{3\pi}{2}$.
   - (c) On a circle of radius $r = 9\text{ cm}$, find the exact arc length $s$ cut by a central angle of $\frac{2\pi}{3}\text{ rad}$, and then by a central angle of $40^\circ$.
5. **Embedded right triangle:** Point $P(x, y)$ lies on the circle $x^2 + y^2 = 13^2$ in Quadrant I with $x = 5$. Find $y$, $\cos\theta$, and $\sin\theta$.

### Bridge challenge

6. **Unit circle coordinates across quadrants:** On the unit circle ($r = 1$), the angle $\theta = \frac{3\pi}{4}$ lands in Quadrant II and forms a $45^\circ$ ($\frac{\pi}{4}$) reference right triangle with legs of length $\frac{\sqrt{2}}{2}$. Write the exact coordinates $(x, y) = \left(\cos\frac{3\pi}{4}, \sin\frac{3\pi}{4}\right)$ with the correct signs, and verify $x^2 + y^2 = 1$.
7. **Thales's theorem via coordinate slopes:** Points $A(-5, 0)$ and $B(5, 0)$ are endpoints of a diameter of $x^2 + y^2 = 25$, and point $C(3, 4)$ lies on the circle.
   - Verify algebraically that $C(3, 4)$ lies on the circle.
   - Compute the slopes of $AC$ and $BC$, and show their product is $-1$ ($AC \perp BC$), proving $\angle ACB = 90^\circ$.
8. **Why radians are size-independent:** Using $\theta = \frac{s}{r}$, explain why an arc length equal to the radius ($s = r$) produces the exact same angle ($1\text{ rad} \approx 57.3^\circ$) whether the circle has radius $2\text{ cm}$ or $200\text{ m}$, and explain how $C = 2\pi r$ gives $2\pi\text{ rad}$ for one full circle.

## Reflection / check (5 minutes)

In your [student notebook](student-notebook.md):
- Sketch a circle of radius $r$ at the origin with a Quadrant I point $P(x, y)$ and label $r$, $\theta$, $x = r\cos\theta$, and $y = r\sin\theta$ from memory.
- What is the most common mistake when completing the square on $x^2 + y^2 + Dx + Ey + F = 0$?

[Previous: Lesson 3](lesson-03-exponents-radicals-and-growth.md) · [Unit overview](README.md) · [Week 2 review quiz](quizzes/week-02_quiz.md)
