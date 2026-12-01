# Lesson 2: The Unit Circle and Trigonometric Values

**Time:** 40–45 minutes. **Goal:** Define $\cos\theta = x$, $\sin\theta = y$, and $\tan\theta = y/x$ on the unit circle $x^2 + y^2 = 1$, determine signs by quadrant (`ASTC`), and evaluate exact values for all 16 standard angles using reference-angle symmetry. **Materials:** Paper, pencil, and the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: the unit circle](../../../resources/intro-to-trigonometry.md#the-unit-circle)

## Start here — 5 minutes

Draw a right triangle in Quadrant I whose hypotenuse has length $1$ (lying along the radius from $(0,0)$ to a point $(x, y)$ on the circle $x^2 + y^2 = 1$). Because $\text{hyp} = 1$:

$$\cos\theta = \frac{\text{adj}}{\text{hyp}} = \frac{x}{1} = x, \qquad \sin\theta = \frac{\text{opp}}{\text{hyp}} = \frac{y}{1} = y$$

That single simplification—setting radius $r = 1$—transforms right-triangle ratios into **coordinates** on a circle, so they work smoothly for every angle, even obtuse, straight, reflex, and negative angles!

## Learn — 15 minutes

### 1. Defining all six trigonometric values on $x^2 + y^2 = 1$

For any angle $\theta$ in standard position whose terminal ray crosses the unit circle at $(x, y)$:

$$\cos\theta = x, \qquad \sin\theta = y, \qquad \tan\theta = \frac{y}{x} \ (x \ne 0)$$
$$\sec\theta = \frac{1}{x} \ (x \ne 0), \qquad \csc\theta = \frac{1}{y} \ (y \ne 0), \qquad \cot\theta = \frac{x}{y} \ (y \ne 0)$$

When the terminal ray lies straight along the $y$-axis ($\theta = \frac{\pi}{2}$ or $\frac{3\pi}{2}$), $x = 0$. Dividing by zero is impossible, so $\tan\theta$ and $\sec\theta$ are **undefined** there. Similarly, along the $x$-axis ($\theta = 0$ or $\pi$), $y = 0$, so $\csc\theta$ and $\cot\theta$ are **undefined**.

### 2. Quadrant signs: ASTC

Because $\cos\theta = x$ and $\sin\theta = y$, the signs of all six ratios come straight from the $(x, y)$ signs of the four quadrants:

| Quadrant | Angle range | $(x, y)$ signs | Positive ratios (**ASTC**) |
|---|---|---|---|
| **I** | $0 < \theta < \frac{\pi}{2}$ | $(+, +)$ | **A**ll six ($\sin, \cos, \tan, \csc, \sec, \cot$) |
| **II** | $\frac{\pi}{2} < \theta < \pi$ | $(-, +)$ | **S**ine and $\csc$ |
| **III** | $\pi < \theta < \frac{3\pi}{2}$ | $(-, -)$ | **T**angent and $\cot$ (since $-/- = +$) |
| **IV** | $\frac{3\pi}{2} < \theta < 2\pi$ | $(+, -)$ | **C**osine and $\sec$ |

Remember the phrase **All Students Take Calculus** moving counterclockwise through Quadrants I $\to$ II $\to$ III $\to$ IV.

### 3. Reference-angle symmetry: 3 values build all 16 angles

You do **not** need to memorize 16 unrelated points. Notice the three Quadrant I special triangles scaled to hypotenuse $1$:

- **$\frac{\pi}{6}$ ($30^\circ$):** $\left(\frac{\sqrt{3}}{2},\, \frac{1}{2}\right)$ — long horizontal leg, short vertical leg.
- **$\frac{\pi}{4}$ ($45^\circ$):** $\left(\frac{\sqrt{2}}{2},\, \frac{\sqrt{2}}{2}\right)$ — equal legs.
- **$\frac{\pi}{3}$ ($60^\circ$):** $\left(\frac{1}{2},\, \frac{\sqrt{3}}{2}\right)$ — short horizontal leg, tall vertical leg.

Plus the four axis points: $(1,0)$, $(0,1)$, $(-1,0)$, $(0,-1)$.

For **any** multiple of $\frac{\pi}{6}$, $\frac{\pi}{4}$, or $\frac{\pi}{3}$ in Quadrants II, III, or IV:
1. Identify the **reference angle** (same denominator in reduced form: $/6 \to \frac{\pi}{6}$, $/4 \to \frac{\pi}{4}$, $/3 \to \frac{\pi}{3}$!).
2. Copy the Quadrant I coordinate magnitudes.
3. Apply the quadrant's $(x, y)$ signs.

**Worked example:** Find exact values of $\cos\left(\frac{5\pi}{4}\right)$, $\sin\left(\frac{5\pi}{4}\right)$, and $\tan\left(\frac{5\pi}{4}\right)$.
- $\frac{5\pi}{4}$ is slightly larger than $\pi = \frac{4\pi}{4}$, placing it in **Quadrant III**, where $(x, y)$ are $(-, -)$.
- Reference angle: $\frac{5\pi}{4} - \pi = \frac{\pi}{4}$, whose Quadrant I magnitudes are $\left(\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2}\right)$.
- Apply Quadrant III signs: $\cos\left(\frac{5\pi}{4}\right) = -\frac{\sqrt{2}}{2}$, $\sin\left(\frac{5\pi}{4}\right) = -\frac{\sqrt{2}}{2}$, and $\tan\left(\frac{5\pi}{4}\right) = \frac{-\sqrt{2}/2}{-\sqrt{2}/2} = 1$.

## Try it — 10 minutes

Open the **Unit Circle & Triangle** tab of the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html):

1. Click the four $\frac{\pi}{3}$-family pills in order: **`π/3`**, **`2π/3`**, **`4π/3`**, **`5π/3`**. Watch the right-triangle rectangle reflect across the $y$-axis and $x$-axis. Notice the leg lengths stay $\frac{1}{2}$ and $\frac{\sqrt{3}}{2}$ while only the signs flip!
2. Turn on the **Tangent Line** toggle and click **`π/4`**, **`π/2`**, and **`3π/4`**. Observe how $\tan\theta$ equals the vertical segment where the extended radius hits $x = 1$ (and why it becomes parallel—never intersecting, hence `undefined`—at $\frac{\pi}{2}$!).
3. Complete the **16-Angle Unit Circle Map** in your [student notebook](student-notebook.md#2-the-unit-circle-and-trig-values) from symmetry before checking the [reference table](../../../resources/intro-to-trigonometry.md#complete-reference-table-16-standard-unit-circle-angles).

## Practice by route — 10 minutes

Evaluate **without a calculator** and record your quadrant + reference-angle reasoning in your [student notebook](student-notebook.md#2-the-unit-circle-and-trig-values):

- **Explain route:**
  1. Find exact values for: (a) $\sin\left(\frac{2\pi}{3}\right)$, (b) $\cos\left(\frac{5\pi}{6}\right)$, (c) $\tan\left(\frac{3\pi}{4}\right)$, (d) $\cos(\pi)$.
  2. Find exact values for: (a) $\sin(330^\circ)$, (b) $\cos(240^\circ)$, (c) $\tan(180^\circ)$, (d) $\sin(270^\circ)$.
  3. In which quadrant(s) is $\sin\theta < 0$ AND $\cos\theta > 0$? Explain using $(x, y)$ coordinates.

- **Apply route:**
  1. Evaluate all 6 trig ratios for $\theta = \frac{5\pi}{3}$ and for $\theta = -\frac{3\pi}{4}$ (rationalize denominators where needed).
  2. Find all angles $\theta \in [0, 2\pi)$ satisfying: (a) $\sin\theta = -\frac{\sqrt{2}}{2}$, (b) $\cos\theta = \frac{1}{2}$, (c) $\tan\theta = -\sqrt{3}$.
  3. Explain geometrically why $\tan\left(\frac{\pi}{2}\right)$ is undefined while $\cot\left(\frac{\pi}{2}\right) = 0$.

## Exit check — 5 minutes

1. On the unit circle, which coordinate represents $\cos\theta$, and which represents $\sin\theta$?
2. What is the exact value of $\cos\left(\frac{7\pi}{6}\right)$?
3. At which two angles in $[0, 2\pi)$ is $\tan\theta$ undefined?

[Next: Pythagorean and core identities](lesson-03-pythagorean-and-core-identities.md)
