# Lesson 2: Comparing Six Power Sources

**Time:** 40–45 minutes. **Goal:** Explain how six major power sources convert primary energy into electricity, clearly separating spinning turbine + generator plants from solar PV + inverter systems. **Materials:** Paper and the [Town Systems Simulator](resources/town-systems-simulator/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: six ways to make electricity](../../../resources/how-power-water-and-waste-reach-home.md#six-ways-to-make-electricity)

## Start here — 5 minutes

How is a wind turbine similar to a coal or nuclear power plant, and how is a rooftop solar panel completely different from both? Before reading, write one guess about what spins inside a power plant—and whether anything spins inside a solar panel.

## Learn — 15 minutes

Almost every large power plant on Earth makes electricity the same final way: **a fluid pushes blades on a turbine, spinning a magnet inside coils of copper wire (a generator)** to induce AC voltage via electromagnetic induction. **Solar photovoltaics (PV)** are the major exception—they use solid-state semiconductors with **no moving turbine**.

### Five turbine + generator sources

1. **Wind:** Moving air turns large aerodynamic rotor blades → gearbox/shaft spins a generator (~690 V AC) → transformer steps it up. *Fuel:* wind (zero fuel cost, zero direct $\text{CO}_2$), variable output.
2. **Hydropower:** Water stored behind a dam falls through a penstock → gravitational potential energy becomes kinetic energy → water turbine spins a generator (~13.8 kV AC). *Fuel:* falling water, fast-responding and dispatchable when reservoirs hold water.
3. **Nuclear:** Uranium fission splits atomic nuclei inside a reactor → thermal energy boils water into high-pressure steam → steam turbine spins a generator (~22 kV AC). *Traits:* steady high-output baseload, zero combustion $\text{CO}_2$, requires strict radioactive waste management.
4. **Fossil fuels (coal boilers & gas combined-cycle):**
   - *Coal:* Burning coal boils water into steam → steam turbine + generator. Highest $\text{CO}_2$ per MWh.
   - *Natural gas combined-cycle (CCGT):* Burned gas spins a **gas turbine** directly, and hot exhaust boils water to spin a **second steam turbine**—boosting thermal efficiency (~55–60%) and roughly halving $\text{CO}_2$ compared with coal, while ramping quickly up or down.
5. **Geothermal:** Underground steam or hot brine pumped from deep rock flashes to steam (or heats a secondary working fluid in a binary cycle) → spins a turbine + generator (~13.8 kV AC). *Traits:* steady 24/7 low-carbon baseload where underground heat reservoirs exist.

### One solid-state exception: Solar PV + inverter

6. **Solar Photovoltaics (PV):** Photons in sunlight strike silicon semiconductor cells, knocking electrons across a p-n junction to produce **direct current (DC)** directly—no boiler, no steam, no spinning turbine. Because the power grid runs on **alternating current (AC)**, an **inverter** converts PV DC into synchronized grid AC before a step-up transformer sends it out.

| Power source | Primary energy input | Conversion mechanism | Direct CO₂? | Can it run steady at night? |
|---|---|---|---|---|
| Wind | Kinetic energy of air | Rotor → turbine + generator | No | Only if wind is blowing |
| Hydropower | Gravitational potential energy | Falling water → turbine + generator | No | Yes, if reservoir has water |
| Nuclear | Nuclear binding energy (fission) | Heat → steam turbine + generator | No | Yes (continuous baseload) |
| Coal / Gas | Chemical energy in fossil fuels | Combustion → steam/gas turbine + generator | Yes | Yes (dispatchable fuel) |
| Solar PV | Electromagnetic sunlight | Semiconductor PV (DC) → inverter (AC) | No | No (0 output after sunset) |
| Geothermal | Earth's internal thermal energy | Underground heat → steam/binary turbine + generator | Very low / near zero | Yes (continuous baseload) |

## Try it — 10 minutes

In the [Town Systems Simulator](resources/town-systems-simulator/index.html) (**Tab 1: Source-to-Outlet Grid Tracer**), switch through **all 6 power sources** (`Wind`, `Hydropower`, `Nuclear`, `Coal / Gas Fossil Fuels`, `Solar PV`, `Geothermal`) and click Stage 1 (`Generation`) for each. Notice how the mechanism badge switches between **Spinning Turbine + Generator** and **Semiconductor PV + Inverter**. Record each source's energy chain in Section 2 of your [student notebook](student-notebook.md).

## Practice by route — 10 minutes

- **Grade 8 (`Explain`):** Complete the six-source comparison table in your notebook. Write a short explanation comparing a **hydropower plant**, a **natural gas combined-cycle plant**, and a **solar PV array**—clearly stating which parts spin and why solar PV requires an inverter.
- **Grades 9–12 (`Apply`):** Complete the `Explain` comparison, then analyze two engineering metrics:
  1. **Capacity factor vs. nameplate capacity:** If a $100\ \text{MW}$ solar farm operates at a 25% capacity factor over a 24-hour day, how many $\text{MWh}$ does it generate compared with a $100\ \text{MW}$ geothermal plant at a 90% capacity factor?
  2. Why does a combined-cycle natural gas plant achieve higher efficiency than a single-cycle steam boiler?

## Exit check — 5 minutes

1. Which of the six sources does **not** use a spinning turbine and generator?
2. What job does an inverter perform at a solar PV plant?
3. Name two low-carbon power sources that can generate electricity continuously at night without sunlight or wind.

[Next: cloudy, windless evening and grid storage](lesson-03-cloudy-windless-evening-grid-storage.md)
