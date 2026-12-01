# Lesson 1: Radians, Arc Length, and Standard-Position Angles

**Time:** 40–45 minutes. **Goal:** Bridge right-triangle ratios to standard-position angles, understand radians geometrically, convert fluently between degrees and radians, and solve arc-length and sector-area problems. **Materials:** Paper, pencil, string or flexible ruler (optional), and the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: angles & radians](../../../resources/intro-to-trigonometry.md#angles-in-standard-position-and-radians)

## Start here — 5 minutes

Right-triangle trigonometry (**SOH-CAH-TOA**) works well for acute angles between $0^\circ$ and $90^\circ$. Now imagine a Ferris wheel turning through $150^\circ$, $270^\circ$, or $540^\circ$, or rotating backward by $-45^\circ$. A single right triangle cannot hold a $270^\circ$ interior angle!

Complete the quick **Readiness check** in your [student notebook](student-notebook.md#1-radians-arc-length-and-angles): write $\sin 30^\circ$, $\cos 45^\circ$, and $\tan 60^\circ$ from the $30^\circ\text{-}60^\circ\text{-}90^\circ$ and $45^\circ\text{-}45^\circ\text{-}90^\circ$ special triangles.

## Learn — 15 minutes

### 1. Angles in standard position

To measure rotation of any size, place the angle on the $(x, y)$ coordinate plane in **standard position**:

- **Vertex** at the origin $(0, 0)$.
- **Initial side** fixed along the positive $x$-axis.
- **Terminal side** rotates **counterclockwise** for positive angles and **clockwise** for negative angles.

Two key angle relationships come directly from standard position:

- **Coterminal angles** end on the exact same ray because they differ by full revolutions ($360^\circ$ or $2\pi$):
  $$\theta_{\text{coterminal}} = \theta + 360^\circ k \quad (\text{or } \theta + 2\pi k), \qquad k \in \mathbb{Z}$$
  For example, $40^\circ$, $400^\circ$, and $-320^\circ$ all point in the exact same direction.
- **Reference angle ($\theta_{\text{ref}}$):** the acute angle ($0^\circ \le \theta_{\text{ref}} \le 90^\circ$) between the terminal ray and the **nearest $x$-axis** (never the $y$-axis). For $150^\circ$ (in Quadrant II), the nearest $x$-axis is $180^\circ$, so $\theta_{\text{ref}} = 180^\circ - 150^\circ = 30^\circ$.

### 2. Why radians exist

Degrees are an arbitrary human choice ($360$ parts in a circle). A **radian** comes directly from the circle's own geometry:

> **Definition:** $1\text{ radian}$ is the central angle that intercepts an arc equal in length to the circle's radius ($s = r$).

Because a full circle's circumference is $C = 2\pi r$, exactly $2\pi$ radii fit around one full turn:

$$360^\circ = 2\pi\text{ rad} \implies 180^\circ = \pi\text{ rad}$$

- **Degrees $\to$ Radians:** multiply by $\dfrac{\pi}{180^\circ}$.
- **Radians $\to$ Degrees:** multiply by $\dfrac{180^\circ}{\pi}$.

**Worked example A (Conversions):**
- Convert $135^\circ$ to radians: $135^\circ \cdot \dfrac{\pi}{180^\circ} = \dfrac{135}{180}\pi = \dfrac{3\pi}{4}\text{ rad}$.
- Convert $\dfrac{5\pi}{6}$ to degrees: $\dfrac{5\pi}{6} \cdot \dfrac{180^\circ}{\pi} = 5 \cdot 30^\circ = 150^\circ$.

### 3. Arc length and sector area

Because radians measure arc length *in units of the radius*, arc length is simply the radius multiplied by the radian angle:

$$s = r\theta \qquad (\theta\text{ in radians})$$

Similarly, a sector is a fraction $\frac{\theta}{2\pi}$ of the circle's full area $\pi r^2$, giving:

$$A = \frac{\theta}{2\pi} \cdot \pi r^2 = \frac{1}{2}r^2\theta \qquad (\theta\text{ in radians})$$

**Worked example B (Arc & sector):** A windshield wiper blade sweeps an arc of $120^\circ$ with radius $r = 18\text{ cm}$.
1. Convert $120^\circ$ to radians first: $\theta = 120^\circ \cdot \frac{\pi}{180^\circ} = \frac{2\pi}{3}\text{ rad}$.
2. Arc length: $s = 18 \cdot \frac{2\pi}{3} = 12\pi \approx 37.7\text{ cm}$.
3. Sector area swept: $A = \frac{1}{2}(18)^2\left(\frac{2\pi}{3}\right) = \frac{1}{2}(324)\left(\frac{2\pi}{3}\right) = 108\pi \approx 339.3\text{ cm}^2$.

## Try it — 10 minutes

Open the **Unit Circle & Triangle** tab in the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html) and test these motions:

1. Slide the angle from $0^\circ$ to $360^\circ$ and watch how the **decimal radians** climb from $0$ to $6.2832$ ($2\pi$). Pause near $57^\circ$: observe that $57^\circ \approx 0.995\text{ rad}$ (nearly $1$ full radius along the circumference!).
2. Click **`π/6`**, **`5π/6`**, **`7π/6`**, and **`11π/6`**. Look at the green **Reference Angle** indicator in the SVG and telemetry panel: what stays identical for all four angles?
3. Drag the slider past $360^\circ$ to $405^\circ$, and then down to $-315^\circ$. Record in your [student notebook](student-notebook.md#1-radians-arc-length-and-angles) why $45^\circ$, $405^\circ$, and $-315^\circ$ are coterminal.

*(Optional hands-on check: trace a circular lid on paper, cut a piece of string equal to its radius, and wrap the string along the rim 3 times. Notice it stops just short of halfway around—because $\pi \approx 3.1416$ radii make a semicircle!)*

## Practice by route — 10 minutes

Record full steps in your [student notebook](student-notebook.md#1-radians-arc-length-and-angles):

- **Explain route:**
  1. Convert $60^\circ$, $225^\circ$, and $300^\circ$ to exact radians in terms of $\pi$.
  2. Convert $\frac{\pi}{4}$, $\frac{4\pi}{3}$, and $\frac{11\pi}{6}$ to degrees.
  3. Find one positive and one negative angle coterminal with $75^\circ$, and state the reference angle for $210^\circ$.
  4. A circular bicycle wheel has radius $0.35\text{ m}$ and rotates through $\theta = 4\text{ radians}$. How far forward does a point on the rim travel ($s = r\theta$)?

- **Apply route:**
  1. Convert $-150^\circ$, $315^\circ$, and $420^\circ$ to exact radians, and convert $\frac{7\pi}{12}$ and $-\frac{5\pi}{4}$ to degrees.
  2. Find the coterminal angle in $[0, 2\pi)$ and the reference angle (in radians) for $\frac{17\pi}{6}$ and $-\frac{3\pi}{4}$.
  3. A pizza slice has radius $16\text{ cm}$ and central angle $45^\circ$. Find its exact crust arc length ($s$) and exact slice area ($A$) in terms of $\pi$.
  4. A pendulum of length $1.2\text{ m}$ swings along an arc of $0.9\text{ m}$. What angle does it sweep in radians and in degrees (to the nearest tenth)?

## Exit check — 5 minutes

1. How many radians equal $180^\circ$?
2. What is the reference angle (in degrees and radians) for $240^\circ$?
3. Why must $\theta$ be in radians before using $s = r\theta$?

[Next: The unit circle and trig values](lesson-02-the-unit-circle-and-trig-values.md)
