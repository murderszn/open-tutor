# Lesson 4: Graphing Sine, Cosine, and Tangent Waves

**Time:** 40–45 minutes. **Goal:** Unwrap unit-circle motion into the parent waves $y = \sin x$ and $y = \cos x$, connect $A, B, C, D$ in $y = A\sin(B(x - C)) + D$ to amplitude, period, frequency, phase shift, and midline, and explain vertical asymptotes on $y = \tan x$. **Materials:** Graph paper or lined paper, pencil, and the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: sinusoidal waves](../../../resources/intro-to-trigonometry.md#sinusoidal-waves-and-transformations)

## Start here — 5 minutes

Open the **Wave Unwrapper & Modeling** tab of the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html) and press **Play Sweep** with $\sin$ selected ($A = 1, B = 1, C = 0, D = 0$). Watch the red vertical segment on the unit circle on the left and the moving dot on the wave on the right. How does one full trip around the circle ($0 \to 2\pi$) trace one complete crest-and-trough cycle on the wave?

## Learn — 15 minutes

### 1. Parent sine and cosine waves

Every angle $x$ in radians gives a coordinate pair $(\cos x, \sin x)$ on the unit circle. Plotting the **angle $x$** along the horizontal axis and the **height $\sin x$** (or **horizontal position $\cos x$**) along the vertical axis produces smooth, repeating **sinusoidal waves**:

- **$y = \sin x$ (starts at midline, rising):** Five key quarter-period points over $[0, 2\pi]$:
  $$(0, 0) \to \left(\frac{\pi}{2}, 1\right) \to (\pi, 0) \to \left(\frac{3\pi}{2}, -1\right) \to (2\pi, 0)$$
- **$y = \cos x$ (starts at maximum):** Five key quarter-period points over $[0, 2\pi]$:
  $$(0, 1) \to \left(\frac{\pi}{2}, 0\right) \to (\pi, -1) \to \left(\frac{3\pi}{2}, 0\right) \to (2\pi, 1)$$

Both parent waves have **amplitude $= 1$**, **period $= 2\pi$**, **midline $y = 0$**, **domain $(-\infty, \infty)$**, and **range $[-1, 1]$**. Notice that $\cos x = \sin\left(x + \frac{\pi}{2}\right)$: cosine is simply a sine wave shifted $\frac{\pi}{2}$ units left!

### 2. Parameters $A, B, C, D$

The general transformed sinusoidal wave is written in **factored form**:

$$y = A\sin\bigl(B(x - C)\bigr) + D \qquad \text{or} \qquad y = A\cos\bigl(B(x - C)\bigr) + D$$

- **Amplitude ($|A|$):** Distance from the midline to a crest (maximum) or trough (minimum). If $A < 0$, the graph reflects vertically across the midline.
- **Period ($T = \dfrac{2\pi}{|B|}$) and Frequency ($f = \dfrac{1}{T} = \dfrac{|B|}{2\pi}$):** Larger $|B|$ compresses the wave horizontally, packing *more* cycles into $2\pi$ radians (shorter period, higher frequency). For example, $B = 2$ gives period $\frac{2\pi}{2} = \pi$ ($2$ full cycles in $2\pi$).
- **Phase shift ($C$):** Horizontal shift **right** by $C$ when $C > 0$, or **left** by $|C|$ when $C < 0$.
  > **Algebra trap:** If an equation is unfactored, like $y = \sin\left(2x - \frac{\pi}{2}\right)$, factor out $B = 2$ first: $y = \sin\left(2\left(x - \frac{\pi}{4}\right)\right)$. The true phase shift is **$\frac{\pi}{4}$ right**, not $\frac{\pi}{2}$!
- **Midline ($y = D$):** The horizontal center line balancing the wave, shifting the range to $[D - |A|,\, D + |A|]$.

**Worked example:** Find amplitude, period, frequency, phase shift, midline, and range for $y = -3\cos\left(2\left(x - \frac{\pi}{4}\right)\right) + 1$.
- **Amplitude:** $|-3| = 3$ (the minus sign reflects the wave upside down, starting at a *minimum* when $x = \frac{\pi}{4}$).
- **Period:** $T = \dfrac{2\pi}{2} = \pi$. **Frequency:** $f = \dfrac{1}{\pi}$ cycles per radian.
- **Phase shift:** $\dfrac{\pi}{4}$ units right.
- **Midline:** $y = 1$. **Range:** $[1 - 3,\, 1 + 3] = [-2, 4]$.

### 3. Tangent curves and vertical asymptotes

Switch the function selector to **`tan`** in the interactive explorer. Because $\tan x = \dfrac{\sin x}{\cos x}$:
- $\tan x = 0$ wherever $\sin x = 0$ ($x = 0, \pm\pi, \pm 2\pi, \dots$).
- $\tan x$ is **undefined** wherever $\cos x = 0$ ($x = \pm\frac{\pi}{2}, \pm\frac{3\pi}{2}, \dots$), creating **vertical asymptotes** where the curve shoots toward $+\infty$ or $-\infty$.
- Unlike sine and cosine, tangent repeats every **$\pi$** radians (**period $= \frac{\pi}{|B|}$**), has range $(-\infty, \infty)$, and has **no amplitude** (stretching $A$ makes the S-curve steeper without bounding its height).

## Try it — 10 minutes

In the **Wave Unwrapper & Modeling** tab of the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html):

1. Select **`sin`**, set $A = 2$, $B = 2$, $C = 0$, $D = 1$. Record the new period, midline, and range in your [student notebook](student-notebook.md#4-graphing-sine-and-cosine-waves). Count how many complete cycles appear between $0$ and $2\pi$.
2. Change $A$ from $+2$ to $-2$. Describe how the crest and trough swap positions while the midline and intercepts stay fixed.
3. Switch to **`cos`** with $A = 1, B = 1, D = 0$ and slide $C$ to $+\frac{\pi}{2}$ ($\approx 1.57$). Compare the resulting graph to $y = \sin x$!
4. Switch to **`tan`** and inspect where the dashed red vertical asymptotes appear for $B = 1$ versus $B = 2$.

## Practice by route — 10 minutes

Record graphs, five-point tables, and parameter values in your [student notebook](student-notebook.md#4-graphing-sine-and-cosine-waves):

- **Explain route:**
  1. Sketch one complete cycle ($[0, 2\pi]$) of $y = \sin x$ and $y = \cos x$ on paper, labeling the 5 key points (intercepts, crests, and troughs) on each.
  2. State the amplitude, period, midline, and range of: (a) $y = 3\sin(x) - 2$, (b) $y = 2\cos(2x) + 1$.
  3. Explain in two sentences why $y = \tan x$ has vertical asymptotes at $x = \frac{\pi}{2}$ and $x = \frac{3\pi}{2}$ while $y = \sin x$ does not.

- **Apply route:**
  1. For $y = -2\sin\left(3x + \frac{\pi}{2}\right) + 4$: factor the inside, then state amplitude, period, frequency, phase shift, midline, and range.
  2. Write a sine equation and an equivalent cosine equation for a wave with amplitude $2.5$, period $\pi$, midline $y = -1$, and a crest at $x = 0$.
  3. Sketch two full periods of $y = \tan(2x)$ on $\left(-\frac{\pi}{2}, \frac{\pi}{2}\right)$, labeling all vertical asymptotes and $x$-intercepts.

## Exit check — 5 minutes

1. In $y = A\sin(B(x - C)) + D$, which letter controls the **period** and which controls the **midline**?
2. What is the period and range of $y = 4\cos(2x) - 1$?
3. What is the fundamental period of $y = \tan x$?

[Next: Modeling periodic phenomena](lesson-05-modeling-periodic-phenomena.md)
