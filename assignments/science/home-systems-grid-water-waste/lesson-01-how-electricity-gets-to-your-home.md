# Lesson 1: How Electricity Gets to Your Home

**Time:** 40–45 minutes. **Goal:** Trace AC electricity from a power plant to a wall outlet and explain why the grid steps voltage up for long-distance travel and back down near your home. **Materials:** Paper, calculator (for `Apply`), and the [Town Systems Simulator](resources/town-systems-simulator/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: power plant to wall outlet](../../../resources/how-power-water-and-waste-reach-home.md#from-power-plant-to-wall-outlet)

## Start here — 5 minutes

Plug in a lamp or look at a wall outlet from across the room (do not probe or open anything). You know from circuits that charges move when a complete path and voltage difference exist. Where does that electrical push originate if there is no battery inside your wall, and why do tall transmission towers carry wires high overhead at hundreds of thousands of volts when a home outlet uses 120 V?

## Learn — 15 minutes

Most utility power travels across a regional **AC grid** through six connected stages:

```text
Generator / Inverter (~13–24 kV or ~690 V)
   ──▶ Step-Up Transformer (raises to 230–500 kV)
   ──▶ High-Voltage Transmission Lines (low current, low heat loss)
   ──▶ Regional Substation (steps down to 12–34 kV distribution)
   ──▶ Neighborhood Transformer (pole or green pad box: 120/240 V)
   ──▶ Home Meter, Main Breaker Panel & Wall Outlet (120 V / 240 V)
```

### Why transformers step voltage up and back down

1. **Power delivered equals voltage times current:** $P = V \times I$. To deliver a fixed amount of power $P$, raising voltage $V$ lets the grid push **less current** $I$.
2. **Wires waste energy as heat:** Every kilometer of aluminum or copper cable has electrical resistance $R$. The power wasted as heat along the line follows $P_{\text{loss}} = I^2R$.
3. **Why AC won the grid:** Transformers rely on changing magnetic fields to step AC voltage up or down efficiently with no moving parts. Raising voltage 10× cuts current by 10×—and because current is squared in $I^2R$, line heat losses drop by **$10^2 = 100\times$**.
4. **Inside your home (look only, never open):** Electricity enters through a **utility meter** (which records energy in kilowatt-hours, $\text{kWh}$) and a **main breaker panel** (which splits power into parallel branch circuits and automatically trips open if current gets too high). Standard outlets supply **120 V** for lamps and chargers, while large appliances such as electric dryers or ovens use **240 V**.

**Worked example (`Apply`):** A town needs $P = 24\ \text{MW}$ ($24,000,000\ \text{W}$) sent over a transmission line with total resistance $R = 4\ \Omega$.

- **At $24\ \text{kV}$ ($24,000\ \text{V}$):**
  $$I = \frac{P}{V} = \frac{24,000,000\ \text{W}}{24,000\ \text{V}} = 1,000\ \text{A}$$
  $$P_{\text{loss}} = I^2R = (1,000\ \text{A})^2 \times 4\ \Omega = 4,000,000\ \text{W} = 4\ \text{MW}$$
  One-sixth (16.7%) of the power turns into waste heat in the wires!
- **Stepped up 10× to $240\ \text{kV}$ ($240,000\ \text{V}$):**
  $$I = \frac{24,000,000\ \text{W}}{240,000\ \text{V}} = 100\ \text{A}$$
  $$P_{\text{loss}} = I^2R = (100\ \text{A})^2 \times 4\ \Omega = 40,000\ \text{W} = 0.04\ \text{MW}$$
  Line loss drops 100×, to just 0.17% of delivered power.

## Try it — 10 minutes

Open the [Town Systems Simulator](resources/town-systems-simulator/index.html) to **Tab 1: Source-to-Outlet Grid Tracer**.

1. Select a power source and click through all six stages from generation to home breaker & outlet. Record the voltage range at each stage in Section 1 of your [student notebook](student-notebook.md).
2. Test the **$I^2R$ Step-Up Comparison** control in Tab 1 to observe how changing voltage changes current and wire heating.
3. Optional non-contact outdoor observation (with an adult, from the sidewalk): spot whether your street has overhead pole transformers or green pad-mounted boxes, and locate your home's outdoor electric meter without touching any equipment.

## Practice by route — 10 minutes

- **Grade 8 (`Explain`):** Sketch the six-stage grid path from power plant to wall outlet and label where voltage goes **up** and where it goes **down**. In 2–3 sentences, explain why power lines carry high voltage between cities but homes receive 120 V / 240 V.
- **Grades 9–12 (`Apply`):** Complete the `Explain` diagram, then calculate $I$ and $P_{\text{loss}}$ when delivering $12\ \text{MW}$ over a $5\ \Omega$ transmission line at **$12\ \text{kV}$** versus **$120\ \text{kV}$**. State the percent of delivered power lost as heat in each case.

## Exit check — 5 minutes

1. Which device raises generator voltage for long-distance lines?
2. Why does raising voltage reduce wasted heat in transmission cables?
3. What safety job does a circuit breaker perform in a home panel?

[Next: comparing six power sources](lesson-02-comparing-six-power-sources.md)
