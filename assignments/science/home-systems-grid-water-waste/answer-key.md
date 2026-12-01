# How Your Home Works: Teacher Answer Key

Adult review for the [five lessons](README.md), [student notebook](student-notebook.md), and [review quiz](quizzes/week-03_quiz.md). Accept equivalent clear wording, labeled diagrams, and spoken explanations. Assess only the assigned route (`Explain` or `Apply`).

## Lesson checks and practice

### Lesson 1: How electricity gets to your home

- **Six stages & voltages:**
  1. Generator / Inverter (~13–24 kV for thermal/hydro generators; ~690 V for wind; DC → AC inverter for solar PV).
  2. Step-up transformer (steps **up** to ~230–500 kV).
  3. High-voltage transmission lines (~230–500 kV; carries power long distances with low current).
  4. Regional substation (steps **down** to ~12–34 kV local distribution).
  5. Neighborhood pole or pad-mounted transformer (steps **down** to 120 V / 240 V).
  6. Home meter, main breaker panel & wall outlet (120 V standard outlets / 240 V heavy appliances).
- **`Explain` summary:** High voltage reduces current for the same delivered power, which sharply reduces resistive heat loss in long cables; transformers step voltage back down to 120 V / 240 V near homes for insulation safety and appliance compatibility.
- **`Apply` calculation ($12\ \text{MW}$ over $5\ \Omega$):**
  - At **$12\ \text{kV}$** ($12,000\ \text{V}$): $I = 12,000,000 / 12,000 = \mathbf{1,000\ \text{A}}$; $P_{\text{loss}} = (1,000)^2 \times 5 = \mathbf{5,000,000\ \text{W} = 5\ \text{MW}}$ (**41.7%** of $12\ \text{MW}$ lost as heat).
  - At **$120\ \text{kV}$** ($120,000\ \text{V}$): $I = 12,000,000 / 120,000 = \mathbf{100\ \text{A}}$; $P_{\text{loss}} = (100)^2 \times 5 = \mathbf{50,000\ \text{W} = 0.05\ \text{MW}\ (50\ \text{kW})}$ (**0.42%** lost — a **100× reduction**).
- **Exit check:** (1) Step-up transformer. (2) Higher voltage means lower current $I$ for the same power ($P = V \times I$), and heat loss drops with the square of current ($P_{\text{loss}} = I^2R$). (3) Automatically trips open the circuit if current gets dangerously high (overload or short circuit).

### Lesson 2: Comparing six power sources

- **Classification:**
  - *Spinning turbine + generator (5):* **Wind** (air rotor), **Hydropower** (falling water), **Nuclear** (fission heat → steam), **Coal / Gas** (combustion → steam and/or gas turbine), **Geothermal** (underground heat → steam/binary fluid).
  - *Solid-state PV + inverter (1):* **Solar PV** (sunlight → DC in silicon semiconductor → inverter converts DC to grid-synchronized AC; no spinning turbine).
- **`Explain` comparison:** Hydropower uses falling water to spin a water turbine + generator (no fuel burned); combined-cycle natural gas burns fuel to spin a gas turbine and uses exhaust heat to make steam for a second turbine; solar PV has no moving turbine and makes DC that an inverter converts to AC.
- **`Apply` calculations & efficiency:**
  1. $100\ \text{MW}$ solar at 25% capacity factor: $100\ \text{MW} \times 24\ \text{h} \times 0.25 = \mathbf{600\ \text{MWh/day}}$. $100\ \text{MW}$ geothermal at 90% capacity factor: $100\ \text{MW} \times 24\ \text{h} \times 0.90 = \mathbf{2,160\ \text{MWh/day}}$.
  2. Combined-cycle gas captures hot exhaust gas from the Brayton-cycle gas turbine to boil water for a second Rankine-cycle steam turbine, converting waste heat into extra electrical work (~55–60% efficiency vs. ~33–40% for a single boiler).
- **Exit check:** (1) Solar PV. (2) Converts DC from PV panels into synchronized grid AC. (3) Any two of: nuclear, geothermal, hydropower (when reservoir water is available).

### Lesson 3: Cloudy, windless evening & grid storage

- **Simulator Plans A & B (Demand = 420 MW, Solar = 0 MW, Wind ≤ 15 MW):**
  - *Plan A example:* Solar 0 + Wind 0 + Hydro 50 + Nuclear/Geo 120 + Natural Gas 220 + Storage 30 = **420 MW** (higher $\text{CO}_2\ \text{kg/MWh}$).
  - *Plan B example:* Solar 0 + Wind 10 + Hydro 110 + Nuclear/Geo 180 + Natural Gas 20 + Storage 100 = **420 MW** (low $\text{CO}_2\ \text{kg/MWh}$; 480 MWh bank lasts **4.8 hours** at 100 MW discharge). Accept any combination totaling $410$–$430\ \text{MW}$ within the simulator's scenario caps.
- **`Explain` analysis:** Solar is 0 MW after sunset and wind is near 0 MW in calm weather, while electricity demand cannot wait. Grid storage produces zero direct emissions and responds in milliseconds, but runs out after a few hours (finite MWh); natural gas can run as long as fuel arrives, but burns fossil fuel and emits $\text{CO}_2$.
- **`Apply` calculation & interconnections:**
  1. $E_{\text{delivered}} = 60\ \text{MW} \times 6\ \text{h} = \mathbf{360\ \text{MWh}}$. At $\eta = 0.85$: $E_{\text{stored}} = 360 / 0.85 = 423.53 \approx \mathbf{424\ \text{MWh}}$.
  2. Regional high-voltage interconnections pool weather diversity across hundreds of kilometers (importing surplus wind/hydro/nuclear from neighboring regions) and smooth peak loads, shrinking the required local battery bank.
- **Exit check:** (1) Frequency drops, risking brownouts or blackouts unless demand is shed or supply increases. (2) Any two of: nuclear/geothermal baseload, hydropower, utility batteries/pumped hydro, natural gas peaking, regional grid imports. (3) Round-trip conversion and mechanical/electrical losses (inverter heat, battery internal resistance, pump/pipe friction) mean output energy is always less than input energy.

### Lesson 4: From reservoir to tap and drain

- **Seven stages:** (1) Watershed / Reservoir (raw supply) → (2) Water Treatment Plant (coagulation, sedimentation, filtration, disinfection) → (3) Water Tower & Mains (elevated gravity storage, ~40–80 psi pressure) → (4) Home Tap (clean potable use) → (5) Drain & Sanitary Sewer (sloped pipes separate from street storm drains) → (6) Wastewater Treatment Plant (primary physical, secondary aerobic microbial, tertiary polishing/disinfection) → (7) Clean River / Watershed Return.
- **`Explain` summary:** Water towers use gravity to stabilize pressure and hold emergency buffer volume; sanitary sewers carry indoor wastewater to treatment whereas storm drains carry street runoff straight to waterways; primary treatment physically screens/settles solids, while secondary treatment uses microbes and oxygen to digest dissolved organic matter.
- **`Apply` mechanisms:**
  1. Clay/organic colloids carry negative surface charges and repel one another, remaining suspended. Positively charged $\text{Al}^{3+}$ or $\text{Fe}^{3+}$ ions from alum/ferric coagulants neutralize those charges so particles aggregate into settleable floc.
  2. High-BOD sewage feeds rapid aerobic bacterial growth in the river, depleting dissolved $\text{O}_2$ until fish and aquatic invertebrates suffocate. Secondary aeration tanks supply controlled $\text{O}_2$ so microbes consume that BOD *inside* the plant before discharge.
- **Exit check:** (1) Coagulation/flocculation, sedimentation, filtration, disinfection. (2) Elevation creates steady gravity water pressure and buffers peak demand. (3) Dissolved organic waste (lowering BOD).

### Lesson 5: What happens after the bin

- **Six items:**
  - *Aluminum Can:* Eddy current separator → remelted recycling.
  - *PET #1 Bottle:* Optical NIR scanner + air jet → shredded/pelletized recycling.
  - *Clean Cardboard:* Disc/trommel screen + manual QC → pulped paper recycling.
  - *Food Scraps:* Organics bin → aerobic compost windrow → soil compost.
  - *Greasy Pizza Box:* Contamination audit (grease ruins paper pulp) → compost (if accepted) or sanitary landfill, *not* recycling.
  - *Foil Chip Bag:* Multi-layer composite (plastic + aluminum) cannot be separated economically → engineered sanitary landfill.
- **`Explain` summary:** Magnet pulls steel; eddy current launches non-magnetic conductive aluminum; NIR optical sensors identify PET polymer reflectance and trigger air jets. Sanitary landfill safeguards: clay + HDPE bottom liner, leachate collection pipes, daily soil cover, and methane gas collection wells.
- **`Apply` analysis:**
  1. Aerobic composting releases biogenic $\text{CO}_2$ rather than trapping organics underground without oxygen, where anaerobic decay produces methane ($\text{CH}_4$)—a far stronger short-term greenhouse gas; landfills capture $\text{CH}_4$ with wells to flare or burn for power.
  2. Baseline landfill cost: $1,000 \times \$70 = \mathbf{\$70,000/month}$. Clean diversion of $350\ \text{tons}$: $(650 \times \$70) + (350 \times \$30) = \$45,500 + \$10,500 = \$56,000/month$ → saves **$\$14,000/\text{month}$**. With 15% of the $350\ \text{tons}$ ($52.5\ \text{tons}$) rejected to landfill (assuming processing was still attempted or re-hauled at $\$70/\text{ton}$ extra tipping fee): $52.5 \times \$70 = \$3,675$ added disposal cost (or if net diversion drops to $297.5\ \text{tons}$ saving $\$40/\text{ton}$, savings fall to $297.5 \times \$40 = \mathbf{\$11,900/\text{month}}$, or lower if MRF processing fee was already paid on the rejected $52.5\ \text{tons}$: $\$14,000 - \$3,675 = \mathbf{\$10,325/\text{month}}$). Accept either clear accounting assumption if the student states it explicitly!
- **Exit check:** (1) Eddy current separator. (2) Blocks contaminated rainwater (leachate) from seeping into soil and aquifers and drains it to treatment. (3) Putting non-recyclable or dirty items in recycling hoping they get recycled; it contaminates clean bales or jams machinery, sending good recyclables to the landfill.

## Review quiz answers

1. Generator/inverter → **step-up transformer (UP)** → high-voltage transmission lines → **regional substation (DOWN)** → **neighborhood transformer (DOWN)** → home breaker panel & outlet.
2. Raising voltage lowers current ($I = P/V$), which drastically cuts resistive heat waste ($P_{\text{loss}} = I^2R$) over long lines.
3. *Turbine + generator:* wind, hydropower, nuclear, coal/gas, geothermal. *PV + inverter:* solar PV. The inverter converts PV direct current (DC) into grid-synchronized alternating current (AC).
4. $400 - (0 + 10 + 160 + 90 + 80) = \mathbf{60\ \text{MW}}$.
5. Coagulation/flocculation → sedimentation → filtration → disinfection. A water tower uses gravity to provide steady water pressure and emergency/peak storage.
6. Primary treatment physically screens and settles solids/grease; secondary treatment uses oxygen and aerobic microbes to digest dissolved organic waste. Storm drains generally flow directly to local waterways without wastewater treatment.
7. Overhead magnet → steel cans; eddy current separator → aluminum cans; disc/trommel screen → flat cardboard/paper; optical NIR scanner → PET #1 plastic bottles.
8. Grease ruins paper pulp fibers and composite foil/plastic film cannot be separated (and can jam rollers). Landfill safeguards (any two): clay + HDPE geomembrane liner, leachate collection & treatment pipes, daily soil cover, methane gas collection wells.
9. At **$18\ \text{kV}$**: $I = 18,000,000 / 18,000 = \mathbf{1,000\ \text{A}}$; $P_{\text{loss}} = (1,000)^2 \times 3 = \mathbf{3,000,000\ \text{W} = 3\ \text{MW}}$. At **$180\ \text{kV}$**: $I = 18,000,000 / 180,000 = \mathbf{100\ \text{A}}$; $P_{\text{loss}} = (100)^2 \times 3 = \mathbf{30,000\ \text{W} = 0.03\ \text{MW}\ (30\ \text{kW})}$. Line losses drop by a factor of **$100\times$**.
10. Delivered: $45\ \text{MW} \times 8\ \text{h} = \mathbf{360\ \text{MWh}}$. Required input at 75% efficiency: $360 / 0.75 = \mathbf{480\ \text{MWh}}$.
11. Alum provides positively charged ions ($\text{Al}^{3+}$) that neutralize negatively charged suspended clay/organic particles so they clump into settleable floc. High-BOD sewage fuels rapid microbial respiration that consumes dissolved oxygen in the river, suffocating fish.
12. Landfill-only cost would be $200 \times \$65 = \$13,000$; net MRF cost is $200 \times \$25 = \$5,000$ → saves **$\$8,000/\text{month}$** ($\$40/\text{ton}$ saved). Bottle deposits keep clean, single-resin PET/glass out of mixed bins, raising bale purity/commodity value and lowering MRF sorting/rejection costs.

## Feedback and scoring

Give each assigned quiz question 0–2 points (2 = accurate with required units/reasoning; 1 = partial understanding or minor arithmetic slip; 0 = needs re-teaching). **`Explain` maximum: 16 points** (Q1–Q8); **`Apply` maximum: 24 points** (Q1–Q12). Apply the separate 12-point [project rubric](README.md#rubric) to the notebook and simulator work.
