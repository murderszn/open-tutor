# Lesson 3: Pythagorean and Core Trigonometric Identities

**Time:** 40–45 minutes. **Goal:** Derive the three Pythagorean identities from the unit circle, connect reciprocal, quotient, even/odd, and cofunction identities, find all six trig values given one ratio and a quadrant, and simplify basic trigonometric expressions. **Materials:** Paper, pencil, and the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: core identities](../../../resources/intro-to-trigonometry.md#core-trigonometric-identities)

## Start here — 5 minutes

Choose any non-axis angle on the **Unit Circle & Triangle** tab of the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html), such as $\frac{2\pi}{3}$ or $215^\circ$. Look at the **Pythagorean Identity Proof Meter** near the bottom of the telemetry card. Even as $\sin\theta$ and $\cos\theta$ change signs and magnitudes, what happens to $\sin^2\theta + \cos^2\theta$? Why must it always equal $1$?

## Learn — 15 minutes

### 1. Deriving the three Pythagorean identities

Every point $(x, y)$ on the unit circle satisfies $x^2 + y^2 = 1$. Since $x = \cos\theta$ and $y = \sin\theta$, substituting gives the **primary Pythagorean identity** (writing $\sin^2\theta$ for $(\sin\theta)^2$):

$$\sin^2\theta + \cos^2\theta = 1$$

From this single equation, two algebraic divisions create the companion identities:

- **Divide every term by $\cos^2\theta$** (assuming $\cos\theta \ne 0$):
  $$\frac{\sin^2\theta}{\cos^2\theta} + \frac{\cos^2\theta}{\cos^2\theta} = \frac{1}{\cos^2\theta} \implies \tan^2\theta + 1 = \sec^2\theta$$
- **Divide every term by $\sin^2\theta$** (assuming $\sin\theta \ne 0$):
  $$\frac{\sin^2\theta}{\sin^2\theta} + \frac{\cos^2\theta}{\sin^2\theta} = \frac{1}{\sin^2\theta} \implies 1 + \cot^2\theta = \csc^2\theta$$

*(Memory check: "$\mathbf{1} + \mathbf{t}\text{an}^2 = \mathbf{s}\text{ec}^2$" and the "co-" partner "$\mathbf{1} + \mathbf{cot}^2 = \mathbf{csc}^2$".)*

### 2. Reciprocal, quotient, even/odd, and cofunction identities

- **Quotient:** $\tan\theta = \dfrac{\sin\theta}{\cos\theta}$, $\quad \cot\theta = \dfrac{\cos\theta}{\sin\theta}$.
- **Reciprocal:** $\csc\theta = \dfrac{1}{\sin\theta}$, $\quad \sec\theta = \dfrac{1}{\cos\theta}$, $\quad \cot\theta = \dfrac{1}{\tan\theta}$.
- **Even / Odd (reflection across $x$-axis, $\theta \mapsto -\theta$):**
  Rotating clockwise by $-\theta$ sends $(x, y) \mapsto (x, -y)$. The $x$-coordinate does not change, while the $y$-coordinate flips sign:
  - **Even:** $\cos(-\theta) = \cos\theta$, $\quad \sec(-\theta) = \sec\theta$.
  - **Odd:** $\sin(-\theta) = -\sin\theta$, $\quad \tan(-\theta) = -\tan\theta$, $\quad \csc(-\theta) = -\csc\theta$, $\quad \cot(-\theta) = -\cot\theta$.
- **Cofunction ($\frac{\pi}{2} - \theta$):** In a right triangle, the complementary acute angle $\frac{\pi}{2} - \theta$ swaps opposite and adjacent legs, so **"co-sine"** literally means *"sine of the complement"*:
  $$\sin\left(\frac{\pi}{2} - \theta\right) = \cos\theta, \qquad \cos\left(\frac{\pi}{2} - \theta\right) = \sin\theta, \qquad \tan\left(\frac{\pi}{2} - \theta\right) = \cot\theta$$

### 3. Worked examples

**Worked example A (Missing values given one ratio + quadrant):** Suppose $\sin\theta = -\frac{3}{5}$ and $\theta$ is in **Quadrant III**. Find $\cos\theta$ and $\tan\theta$.
1. Apply $\sin^2\theta + \cos^2\theta = 1$:
   $$\left(-\frac{3}{5}\right)^2 + \cos^2\theta = 1 \implies \frac{9}{25} + \cos^2\theta = 1 \implies \cos^2\theta = \frac{16}{25} \implies \cos\theta = \pm\frac{4}{5}$$
2. Check Quadrant III signs ($x < 0, y < 0$): $\cos\theta$ must be negative, so $\cos\theta = -\dfrac{4}{5}$.
3. Quotient identity: $\tan\theta = \dfrac{\sin\theta}{\cos\theta} = \dfrac{-3/5}{-4/5} = \dfrac{3}{4}$. (Matches ASTC: tangent is positive in Quadrant III!)

**Worked example B (Simplifying by rewriting in sine and cosine):** Simplify $\sec\theta \cdot \cot\theta \cdot \sin\theta$.
$$\left(\frac{1}{\cos\theta}\right)\left(\frac{\cos\theta}{\sin\theta}\right)(\sin\theta) = 1 \qquad (\text{where }\sin\theta \ne 0,\ \cos\theta \ne 0)$$

## Try it — 10 minutes

1. In the **Unit Circle & Triangle** tab of the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html), compare **`π/6`** ($30^\circ$) and **`-30°`** (using the slider). Record $(\cos\theta, \sin\theta)$ and $\tan\theta$ for both angles in your [student notebook](student-notebook.md#3-pythagorean-and-core-identities) to verify the even/odd identities visually.
2. Compare **`π/6`** ($30^\circ$) and **`π/3`** ($60^\circ = \frac{\pi}{2} - \frac{\pi}{6}$). Notice how the blue horizontal leg and red vertical leg trade lengths, confirming the cofunction identity $\sin\left(\frac{\pi}{2} - \theta\right) = \cos\theta$.

## Practice by route — 10 minutes

Show full algebraic steps in your [student notebook](student-notebook.md#3-pythagorean-and-core-identities):

- **Explain route:**
  1. Verify $\sin^2\theta + \cos^2\theta = 1$ numerically using exact values at $\theta = \frac{\pi}{6}$ and $\theta = \frac{3\pi}{4}$.
  2. Given $\cos\theta = \frac{5}{13}$ and $\theta$ is in Quadrant I, find $\sin\theta$ and $\tan\theta$.
  3. Given $\sin\theta = \frac{4}{5}$ and $\theta$ is in Quadrant II, find $\cos\theta$ and $\tan\theta$.
  4. Use even/odd and cofunction identities to evaluate: (a) $\cos\left(-\frac{\pi}{3}\right)$, (b) $\sin\left(-\frac{\pi}{6}\right)$, (c) $\sin\left(\frac{\pi}{2} - 25^\circ\right)$ in terms of $\cos$.

- **Apply route:**
  1. Write the full algebraic derivation of $1 + \tan^2\theta = \sec^2\theta$ and $1 + \cot^2\theta = \csc^2\theta$ starting from $\sin^2\theta + \cos^2\theta = 1$.
  2. Given $\tan\theta = -\frac{12}{5}$ and $\cos\theta > 0$, identify the quadrant and find the exact values of all six trigonometric functions.
  3. Simplify each expression to a single trig function or constant:
     - (a) $\dfrac{1 - \cos^2\theta}{\sin\theta}$
     - (b) $\cos\theta(\tan\theta + \cot\theta)$
     - (c) $\dfrac{\sec^2\theta - 1}{\sec^2\theta}$
  4. Prove the identity: $\dfrac{\sin(-\theta)}{\cos(-\theta)} \cdot \cot\theta = -1$ (for defined angles).

## Exit check — 5 minutes

1. Which two Pythagorean identities come from dividing $\sin^2\theta + \cos^2\theta = 1$ by $\cos^2\theta$ and $\sin^2\theta$?
2. Why is $\cos(-\theta) = \cos\theta$ (even) while $\sin(-\theta) = -\sin\theta$ (odd)?
3. If $\cos\theta = -\frac{1}{2}$ in Quadrant II, what is $\sin\theta$?

[Next: Graphing sine and cosine waves](lesson-04-graphing-sine-and-cosine-waves.md)
