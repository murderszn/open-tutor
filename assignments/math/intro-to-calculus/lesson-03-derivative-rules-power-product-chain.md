# Lesson 3: Derivative Rules — Power, Product, Quotient, and Chain

**Time:** 50 minutes. **Goal:** Differentiate polynomials, rational functions, roots, $\sin x$, $\cos x$, $e^x$, products, quotients, and composite functions reliably, and write equations of tangent lines. **Materials:** Paper, pencil, calculator in radian mode, and the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html).

[Unit overview](README.md) · [Student notebook](student-notebook.md) · [Reference: derivative rules](../../../resources/intro-to-calculus.md#5-derivative-rules-quick-reference)

---

## Start here — 5 minutes

Using the difference quotient $\lim_{h\to 0}\frac{f(x+h)-f(x)}{h}$ works every time, yet expanding $(x+h)^7$ by hand would be exhausting. Notice the pattern from Lesson 2:
- $(x^1)' = 1$
- $(x^2)' = 2x$
- $(x^3)' = 3x^2$

What do you predict $(x^7)'$ equals? Derivative rules turn that pattern into fast, exact algebra.

---

## Learn — 20 minutes

### 1. Core building-block rules

- **Constant Rule:** $\frac{d}{dx}[c] = 0$ (a flat horizontal line has slope $0$).
- **Power Rule:** $\frac{d}{dx}[x^n] = n x^{n-1}$ for *any* real exponent $n$ (positive, negative, or fractional!).
  - *Rewrite before differentiating:* $\sqrt{x} = x^{1/2} \implies \frac{1}{2}x^{-1/2} = \frac{1}{2\sqrt{x}}$; $\frac{1}{x^2} = x^{-2} \implies -2x^{-3} = -\frac{2}{x^3}$.
- **Constant Multiple & Sum/Difference Rules:** $\frac{d}{dx}[c\,f(x) \pm g(x)] = c\,f'(x) \pm g'(x)$.
- **Trig and Exponential Rules (radians required!):**
  - $\frac{d}{dx}[\sin x] = \cos x$
  - $\frac{d}{dx}[\cos x] = -\sin x$ *(note the negative sign!)*
  - $\frac{d}{dx}[e^x] = e^x$ *(the unique function equal to its own slope at every point)*

### 2. Product, Quotient, and Chain Rules (crucial for products, fractions, and nested functions)

> **Warning:** $(fg)'$ is **not** $f'g'$, and $(f/g)'$ is **not** $f'/g'$. Always use the exact rules below:

- **Product Rule:**
  $$\frac{d}{dx}[f(x)\,g(x)] = f'(x)g(x) + f(x)g'(x)$$
  *Example:* $\frac{d}{dx}[x^3 \sin x] = (3x^2)(\sin x) + (x^3)(\cos x)$.

- **Quotient Rule** ("low d-high minus high d-low, over low squared"):
  $$\frac{d}{dx}\left[\frac{f(x)}{g(x)}\right] = \frac{f'(x)g(x) - f(x)g'(x)}{[g(x)]^2}$$
  *Example:* $\frac{d}{dx}\left[\frac{e^x}{x^2 + 1}\right] = \frac{e^x(x^2 + 1) - e^x(2x)}{(x^2 + 1)^2} = \frac{e^x(x^2 - 2x + 1)}{(x^2 + 1)^2}$.

- **Chain Rule** (for nested outer-inner compositions $f(g(x))$):
  $$\frac{d}{dx}[f(g(x))] = f'(g(x)) \cdot g'(x)$$
  Think: *"Differentiate the outer layer keeping the inside untouched, then multiply by the derivative of the inside."*
  *Example:* For $y = (4x^2 + 1)^5$, outer is $(\text{inside})^5$, inner is $4x^2 + 1$:
  $$y' = 5(4x^2 + 1)^4 \cdot (8x) = 40x(4x^2 + 1)^4$$

### 3. Tangent line equation at $x = x_0$

To write the tangent line to $y = f(x)$ at $x = x_0$:
1. Find the point $(x_0, f(x_0))$.
2. Find the slope $m = f'(x_0)$.
3. Substitute into point-slope form: $y - f(x_0) = f'(x_0)(x - x_0)$.

---

## Try it with the lab — 5 minutes

Open **Tab 1** in the [Calculus Tangent & Area Lab](resources/calculus-tangent-area-lab/index.html) and select **`sin(x)`**:

1. Set `x₀ = 0`. Check the displayed tangent slope. Does it match $\cos(0) = 1$?
2. Move `x₀` to `1.57` ($\approx \pi/2$). Why does the tangent line go nearly flat?
3. Switch to **Tab 2** (**Curve & Derivative Stack**), choose **`x² − 2x`**, and move the `x` probe across the curve to verify that the bottom graph plots the exact Power Rule derivative $f'(x) = 2x - 2$.

---

## Practice by route — 15 minutes

Record full steps in your [student notebook](student-notebook.md#3-derivative-rules-power-product-quotient-chain).

### Explain route (complete 1–4)

1. Differentiate each function using Power, Constant Multiple, and Sum/Difference rules:
   - (a) $f(x) = 4x^3 - 7x^2 + 5x - 9$
   - (b) $g(x) = 6\sqrt{x} + \frac{2}{x}$
2. Differentiate:
   - (a) $h(x) = 3\sin x - 2\cos x$
   - (b) $p(x) = 5e^x + x^4$
3. Find the equation of the tangent line to $y = x^3 - 2x + 1$ at $x_0 = 2$.
4. Check with the Chain Rule idea: what is the derivative of $y = (x + 5)^4$? (Outer $(\cdot)^4$, inner $x+5$.)

### Apply route (complete 1–4 above, plus 5–8)

5. Differentiate using the **Product Rule**: $f(x) = (x^2 + 3)\cos x$.
6. Differentiate using the **Quotient Rule**: $g(x) = \frac{2x - 1}{x^2 + 4}$ (simplify the numerator).
7. Differentiate using the **Chain Rule**:
   - (a) $y = \sin(5x^2)$
   - (b) $y = e^{-2x} \cdot (3x + 1)^4$ *(combine Product + Chain Rules!)*
8. Find the tangent line to $y = e^{2x} + \sin x$ at $x_0 = 0$.

---

## Exit check — 5 minutes

1. What is $\frac{d}{dx}\left[\frac{1}{x^4}\right]$?
2. What is $\frac{d}{dx}[\cos(3x)]$?
3. If $f(2) = 5$ and $f'(2) = -3$, write the equation of the tangent line to $y = f(x)$ at $x = 2$.

[Previous: Secant to tangent and derivatives](lesson-02-secant-to-tangent-and-derivatives.md) · [Next: Curve sketching and optimization](lesson-04-curve-sketching-and-optimization.md)
