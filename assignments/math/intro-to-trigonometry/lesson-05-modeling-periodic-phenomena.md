# Lesson 5: Modeling Periodic Phenomena

**Time:** 40–45 minutes. **Goal:** Build and interpret sinusoidal models $y = A\sin(B(t - C)) + D$ or $y = A\cos(B(t - C)) + D$ for Ferris wheels, ocean tides, seasonal daylight hours, and sound waves—attaching real-world units to every parameter. **Materials:** Paper, pencil, scientific calculator, and the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: modeling periodic phenomena](../../../resources/intro-to-trigonometry.md#modeling-periodic-phenomena)

## Start here — 5 minutes

Look back at Lesson 4's pure waves ($y = \sin x$, ranging from $-1$ to $1$ every $2\pi$ radians). Real life rarely runs from $-1$ to $+1$ over $6.28$ units! A Ferris wheel climbs from $2\text{ m}$ to $30\text{ m}$ every $4$ minutes; a coastal tide rises from $0.8\text{ m}$ to $4.4\text{ m}$ every $12.4$ hours; daylight swings between $9.2\text{ hours}$ and $15.1\text{ hours}$ over $12$ months. How do $A, B, C,$ and $D$ scale a pure unit-circle wave to match these real-world measurements?

## Learn — 15 minutes

### 1. The four-step modeling blueprint

Given a periodic scenario with a known **maximum**, **minimum**, **period ($T$)**, and timing of a key point:

1. **Midline ($D$):** Average of maximum and minimum (the equilibrium or center height):
   $$D = \frac{\max + \min}{2}$$
2. **Amplitude ($|A|$):** Half the vertical span (maximum distance from center):
   $$|A| = \frac{\max - \min}{2}$$
3. **Angular frequency ($B$):** Convert the cycle period $T$ into $2\pi$ radians per cycle:
   $$B = \frac{2\pi}{T}$$
   *(Notice why this works: when elapsed time $t$ increases by $T$, $B \cdot T = \frac{2\pi}{T} \cdot T = 2\pi$, completing one exact circle!)*
4. **Choose $\sin$ vs. $\cos$ and phase shift ($C$):**
   - Start at a **maximum** at $t = t_{\max}$? Use **$+\cos$**: $y = |A|\cos\bigl(B(t - t_{\max})\bigr) + D$.
   - Start at a **minimum** at $t = t_{\min}$ (e.g., boarding a Ferris wheel at the bottom at $t = 0$)? Use **$-\cos$**: $y = -|A|\cos\bigl(B(t - t_{\min})\bigr) + D$.
   - Cross the **midline rising** at $t = t_{\text{mid}}$? Use **$+\sin$**: $y = |A|\sin\bigl(B(t - t_{\text{mid}})\bigr) + D$.

### 2. Worked example: Ferris wheel height

A Ferris wheel has diameter $24\text{ m}$, its lowest cabin sits $2\text{ m}$ above the ground, and it completes one full revolution every $6\text{ minutes}$. A rider boards at the lowest point at $t = 0\text{ min}$.

- **Min & Max:** $\min = 2\text{ m}$, $\max = 2 + 24 = 26\text{ m}$.
- **Midline ($D$):** $D = \frac{26 + 2}{2} = 14\text{ m}$ (height of the wheel's central axle!).
- **Amplitude ($|A|$):** $|A| = \frac{26 - 2}{2} = 12\text{ m}$ (radius of the wheel!).
- **Parameter $B$:** $T = 6\text{ min} \implies B = \frac{2\pi}{6} = \frac{\pi}{3}\text{ rad/min}$ (angular speed!).
- **Model:** Because the rider starts at the minimum at $t = 0$, use $-\cos$ with $C = 0$:
  $$h(t) = -12\cos\left(\frac{\pi}{3}t\right) + 14$$
- **Predict height at $t = 2\text{ min}$:** $h(2) = -12\cos\left(\frac{2\pi}{3}\right) + 14 = -12\left(-\frac{1}{2}\right) + 14 = 6 + 14 = 20\text{ m}$.

### 3. Sound waves and musical pitch

In acoustics, pure musical tones are rapid sinusoidal oscillations in air pressure:
$$p(t) = A\sin(2\pi f t)$$
Here $f$ is the **frequency in Hertz ($\text{Hz}$, cycles per second)**—so $B = 2\pi f$.
- **Amplitude ($A$)** determines **loudness** (energy/pressure swing).
- **Frequency ($f$)** determines **pitch**: Concert A ($A_4$) vibrates at $440\text{ Hz}$ ($T = \frac{1}{440}\text{ s}$), while $A_5$ one octave higher vibrates at $880\text{ Hz}$ (twice $B$, half the period!).

## Try it — 10 minutes

Open the **Wave Unwrapper & Modeling** tab of the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html) and click each of the three **Real-World Presets**:

1. **Ferris Wheel:** Check the axle height ($D$), wheel radius ($|A|$), and rotation period ($T$). Watch the circle unwrapper on the left—the rotating dot literally *is* the Ferris wheel cabin!
2. **Ocean Tide:** Inspect high tide, low tide, and the $12.4\text{-hour}$ tidal period. Notice why two high tides occur slightly more than 24 hours apart.
3. **Daylight Hours:** Observe the June peak (summer solstice, month $6$) and December trough (winter solstice, month $0$ or $12$).

Record the parameters and physical meaning of $A, B, C, D$ for one preset in your [student notebook](student-notebook.md#5-modeling-periodic-phenomena).

## Practice by route — 10 minutes

Solve in your [student notebook](student-notebook.md#5-modeling-periodic-phenomena), always including **units** when interpreting parameters:

- **Explain route:**
  1. A Ferris wheel model is $h(t) = -15\cos\left(\frac{\pi}{4}t\right) + 17$, where $h$ is height in meters and $t$ is time in minutes.
     - (a) What are the minimum and maximum heights above the ground?
     - (b) What is the wheel's radius and axle height?
     - (c) How many minutes does one full revolution take ($T = 2\pi/B$)?
     - (d) Find $h(0)$ and $h(4)$, and explain where the rider is at those times.
  2. A bay's water depth follows $d(t) = 1.6\sin\left(\frac{\pi}{6}(t - 2)\right) + 3.0$ (depth in meters, $t$ in hours). State the midline depth, high-tide depth, low-tide depth, and time between high tides.
  3. Two musical notes have equations $p_1(t) = 0.4\sin(2\pi \cdot 220 t)$ and $p_2(t) = 0.8\sin(2\pi \cdot 440 t)$. Which note sounds louder, and which sounds higher in pitch?

- **Apply route:**
  1. **Ocean tide model:** A harbor reaches low tide of $1.1\text{ m}$ at $t = 3\text{ h}$ and high tide of $4.5\text{ m}$ six hours later at $t = 9\text{ h}$ (so full period $T = 12\text{ h}$).
     - (a) Build a cosine equation $d(t) = A\cos\bigl(B(t - C)\bigr) + D$ for water depth $d(t)$.
     - (b) Predict the water depth at $t = 5\text{ h}$ (to the nearest hundredth of a meter).
     - (c) At what exact times in $[0, 12]$ does the water depth equal the midline?
  2. **Daylight model:** In a northern city, shortest daylight is $9.0\text{ hours}$ on December 21 ($t = 0\text{ months}$) and longest daylight is $15.4\text{ hours}$ six months later ($t = 6\text{ months}$), with a $12\text{-month}$ period. Write a sinusoidal model $L(t)$ and interpret $A, B,$ and $D$ in context.
  3. **Wave synthesis check:** Complete all 8 questions in the **Trig Practice Challenge** tab of the [Unit Circle & Wave Explorer](resources/unit-circle-wave-explorer/index.html) and log your score in your notebook.

## Exit check — 5 minutes

1. If a real-world cycle repeats every $8\text{ hours}$, what value of $B$ goes inside $\sin(Bt)$ or $\cos(Bt)$?
2. How do you recover a cycle's **minimum** and **maximum** from its amplitude $|A|$ and midline $D$?
3. Complete the [Week 3 review quiz](quizzes/week-03_quiz.md) on paper when you finish reviewing your notebook.

[Unit overview](README.md) · [Week 3 review quiz](quizzes/week-03_quiz.md)
