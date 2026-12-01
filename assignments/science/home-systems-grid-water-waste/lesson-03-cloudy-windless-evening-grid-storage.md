# Lesson 3: Cloudy, Windless Evening & Grid Storage

**Time:** 40–45 minutes. **Goal:** Solve the "cloudy, windless evening" grid problem by balancing real-time town electricity demand with baseload generation, dispatchable power, energy storage, and regional grid interconnections. **Materials:** Paper, calculator (for `Apply`), and the [Town Systems Simulator](resources/town-systems-simulator/index.html).

[Unit and route choices](README.md) · [Notebook](student-notebook.md) · [Reference: keeping the lights on](../../../resources/how-power-water-and-waste-reach-home.md#keeping-the-lights-on-storage-and-the-cloudy-windless-evening)

## Start here — 5 minutes

It is 7:00 PM on a calm, overcast Tuesday. Everyone is home cooking dinner, running lights, and charging devices—so town electricity demand is high. Meanwhile, the sun has set (solar = 0) and the air is dead still (wind ≈ 0). Unlike water in a tank, electricity on AC wires cannot simply wait in the cable. What happens if total supply drops below demand—and what sources can a town actually use right now?

## Learn — 15 minutes

On an AC power grid, **generation must match demand every single second**. If supply falls behind demand, grid frequency drops and utilities face brownouts or blackouts. If supply exceeds demand, generators must curtail output or push extra energy into storage.

To keep lights on during a **cloudy, windless evening**, grid operators rely on four complementary tools:

1. **Baseload power (always-on plants):** **Nuclear** and **geothermal** plants run steadily day and night regardless of weather, covering a large share of baseline demand with near-zero $\text{CO}_2$.
2. **Dispatchable generation (ramped on command):**
   - **Hydropower:** Opening dam sluice gates increases flow through turbines within minutes—fast, flexible, and low-carbon when water is available.
   - **Natural gas turbines (peaking or combined-cycle):** Can ramp up quickly when evening demand spikes, providing firm capacity at the cost of fuel and $\text{CO}_2$ emissions.
3. **Utility-scale energy storage (moving noon energy to evening):**
   - **Lithium-ion / grid battery banks:** Charge during sunny/windy midday hours and discharge silently in milliseconds during evening peaks (usually 2–4 hours of rated power).
   - **Pumped hydro storage:** Uses surplus midday electricity to pump water uphill into an upper reservoir, then releases it back through turbines at night.
4. **Regional grid interconnections & demand response:** High-voltage transmission lines link distant regions—so a calm town can import wind power from a storm 400 km away, while smart thermostats and flexible EV chargers temporarily trim peak demand.

**Worked example (`Apply` — sizing storage for a cloudy, windless night):**
Suppose a town needs **$50\ \text{MW}$** of extra power from storage for **$8\ \text{hours}$** overnight.
- Energy delivered to the grid: $E_{\text{delivered}} = 50\ \text{MW} \times 8\ \text{h} = 400\ \text{MWh}$.
- Nothing is 100% efficient: if a pumped-hydro or battery system has an **80% round-trip efficiency** ($\eta = 0.80$), how much energy must be charged earlier in the day?
  $$E_{\text{stored}} = \frac{400\ \text{MWh}}{0.80} = 500\ \text{MWh}$$
  The extra $100\ \text{MWh}$ is lost as heat in inverters, batteries, pumps, and pipes.

## Try it — 15 minutes

Open the [Town Systems Simulator](resources/town-systems-simulator/index.html) to **Tab 2: Cloudy, Windless Evening Grid Challenge**.

1. Make sure the scenario is set to **Cloudy, Windless Evening** (Town Demand = `420 MW`). Notice that **Solar PV is locked at `0 MW`** and **Wind is capped near `0 MW`** (`15 MW` max).
2. Adjust the remaining sliders (**Hydropower**, **Nuclear & Geothermal**, **Natural Gas**, and **Grid Storage**) until the Grid Status badge reads **`Balanced ✓`** (supply within ±10 MW of 420 MW).
3. Test two different solutions:
   - **Plan A (Fossil-heavy):** Balance the grid using lower storage/hydro and higher Natural Gas. Record your `CO₂ kg/MWh` reading and Storage Reserve duration.
   - **Plan B (Low-carbon):** Maximize Nuclear/Geothermal, Hydro, and Grid Storage while keeping Natural Gas as low as possible—and watch how long the `480 MWh` storage bank lasts at your chosen discharge rate!
4. Switch briefly to **Sunny, Windy Noon** (`340 MW` demand) to see why midday grids sometimes have an **oversupply** that can charge storage for the evening.

## Practice by route — 10 minutes

- **Grade 8 (`Explain`):** Record your balanced Plan A and Plan B dispatch tables (in MW) in Section 3 of your [student notebook](student-notebook.md). Explain why Solar PV and Wind cannot solve this evening alone, and compare one benefit and one trade-off of **Grid Storage** versus **Natural Gas peaking**.
- **Grades 9–12 (`Apply`):** Complete the `Explain` dispatch comparison, then solve:
  1. A town faces a **$60\ \text{MW}$** shortfall for **$6\ \text{hours}$** on a windless night. Calculate the delivered $\text{MWh}$ needed. If a battery bank has an **85% round-trip efficiency**, how many $\text{MWh}$ must be charged earlier (round to the nearest whole MWh)?
  2. Explain why **regional high-voltage interconnections** reduce how much local storage a town must build.

## Exit check — 5 minutes

1. What happens to an AC grid if demand exceeds total supply?
2. Give two ways a town can keep lights on during a cloudy, windless evening without burning coal.
3. Why does charging and discharging a battery or pumped-hydro reservoir always require *more* $\text{MWh}$ in than it delivers back out?

[Next: from reservoir to tap and drain](lesson-04-from-reservoir-to-tap-and-drain.md)
