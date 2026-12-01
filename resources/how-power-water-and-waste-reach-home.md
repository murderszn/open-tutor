# How Power, Water, and Waste Reach Home

A grades 8–12 systems guide explaining how the electric grid generates and delivers power, how municipal water and wastewater systems protect health and watersheds, and what happens to household recycling, compost, and trash after curbside pickup.

[Five-lesson unit](../assignments/science/home-systems-grid-water-waste/README.md) · [Adult teaching guide](../assignments/science/home-systems-grid-water-waste/teacher-guide.md) · [Resource pack](../assignments/science/home-systems-grid-water-waste/resource-pack.md)

## From power plant to wall outlet

Electric power travels across a synchronized network called **the grid**, balancing supply and demand continuously in real time. Because power lines have electrical resistance (`R`), pushing large currents (`I`) over dozens or hundreds of miles wastes energy as heat at a rate of `P_loss = I² × R`. Raising the voltage (`V`) lets the grid carry the same power (`P = V × I`) with a much smaller current: multiplying voltage by 10 cuts current to one-tenth and reduces resistive line heating by a factor of `10² = 100`.

```text
+-----------------------+      +-------------------------+      +---------------------+
| Power Plant Generator | ---> |   Step-Up Transformer   | ---> | High-Voltage        |
| or Solar Inverter     |      | (e.g., 13 kV -> 230 kV) |      | Transmission Towers |
| (produces AC power)   |      | High V, Low I -> low    |      | (long-distance      |
+-----------------------+      | I²R line heat loss      |      |  regional corridor) |
                               +-------------------------+      +---------------------+
                                                                           |
                                                                           v
+-----------------------+      +-------------------------+      +---------------------+
| Household Wall Outlet | <--- | Exterior Meter &        | <--- | Local Substation    |
| 120 V / 240 V AC      |      | Main Breaker Panel      |      | Step-Down           |
| (parallel circuits;   |      | (tracks kWh used;       |      | (e.g., 230 kV ->    |
|  60 Hz in N. America) |      |  splits branch circuits)|      |  12 kV distribution)|
+-----------------------+      +-------------------------+      +---------------------+
                                            ^
                                            |
                               +-------------------------+
                               | Distribution Lines &    |
                               | Pole / Pad Transformer  |
                               | (12 kV -> 120/240 V AC) |
                               +-------------------------+
```

1. **Generation & Step-Up:** Power plants typically generate alternating current (AC) at several thousand volts (or solar farms invert DC to AC). A step-up transformer boosts voltage to tens or hundreds of thousands of volts (`kV`) so long-distance transmission loses far less energy as heat.
2. **Transmission:** Tall metal transmission towers carry three-phase high-voltage lines across regions, linking remote power plants, wind farms, and cities.
3. **Substation & Distribution:** Near towns and neighborhoods, a **local substation** steps voltage down to medium distribution levels (often 4–35 kV). Overhead wires on utility poles or buried cables carry power down streets to a cylindrical **pole transformer** or green metal **pad-mounted transformer**, which steps voltage down again to `120 V / 240 V AC` for homes.
4. **Meter, Breaker Panel & Outlets:** Power enters through an **exterior electric meter** (measuring cumulative energy in kilowatt-hours, `kWh`; see [Energy and the electric bill](electricity-and-circuits.md#energy-and-the-electric-bill)) and goes to the **main breaker panel**. From there, circuit breakers protect parallel branch circuits feeding wall outlets (`120 V` for lights and electronics; `240 V` for heavy appliances like clothes dryers and electric ovens).

> **Safety Warning:** **Never open electrical panels, breaker boxes, outdoor utility meters, green pad-mounted transformer boxes, or wall outlets.** Distribution and household voltages can cause fatal electric shock or severe arc-flash burns. All grid and home observations in this guide are strictly external and visual.

## Six ways to make electricity

Five of the six major electricity sources rely on the same core physics: spinning a turbine connected to an **electromagnetic generator**, where moving magnetic fields induce alternating current in copper coils. **Solar photovoltaics (PV)** is the key exception—it converts light directly into electricity with **no spinning turbine**.

| Source | Energy Input | Conversion Chain | Turbine? | Primary Grid Role & Tradeoffs |
|---|---|---|---|---|
| **Wind** | Kinetic energy of moving air | Aerodynamic blades → rotor shaft & gearbox → electromagnetic generator | Yes | Zero direct emissions; output varies with wind speed |
| **Hydropower** | Gravitational potential energy of elevated water | Reservoir water → penstock → hydro turbine → electromagnetic generator | Yes | Very fast ramping & storage potential; depends on precipitation and river siting |
| **Nuclear** | Nuclear fission of uranium atoms | Fission heat → closed primary loop → steam generator → steam turbine → generator + cooling condenser | Yes | High-output steady power, zero direct CO₂ during operation; radioactive waste & high capital cost |
| **Fossil Fuels (Coal & Natural Gas)** | Chemical energy in coal or methane | Coal: boiler → steam turbine → generator. Natural-gas combined-cycle: gas turbine + waste-heat steam turbine → generator | Yes | Dispatchable on demand; emits **CO₂** and combustion pollutants |
| **Solar PV** | Solar radiation (photons) | Photons free electrons at silicon p–n junction → **DC** → **inverter** → grid-synced **AC** | **No** | Zero direct emissions & modular; daytime only without storage |
| **Geothermal** | Deep subsurface thermal energy | Hot underground water/brine → steam → turbine → generator + cool water reinjection loop | Yes | Steady 24/7 low-carbon output; limited to geologically active sites |

### How each technology works

- **Wind:** Moving air creates lift across curved turbine blades, turning a central rotor shaft. In most utility-scale turbines, a gearbox increases rotational speed to drive an electromagnetic generator inside the nacelle, producing AC power.
- **Hydropower:** Water stored behind a dam holds gravitational potential energy. Released through an intake pipe called a **penstock**, rushing water spins the blades of a hydro turbine coupled to a generator.
- **Nuclear:** Controlled fission splits uranium nuclei inside a sealed reactor vessel, releasing heat. That heat circulates in a closed primary loop to a **steam generator**, boiling water in a separate secondary loop so **the water turning the turbine and flowing through the cooling condenser never touches the nuclear fuel**. After spinning the steam turbine, exhaust steam is cooled back into liquid water in a condenser and pumped back to repeat the loop.
- **Fossil Fuels (Coal & Natural Gas):** In a **coal plant**, burning coal heats water in a boiler to make high-pressure steam for a steam turbine. In a **natural-gas combined-cycle (NGCC)** plant, burning natural gas spins a jet-like **gas turbine** directly, *and* the hot exhaust gases boil water in a heat-recovery unit to drive a second **steam turbine**, extracting more electrical energy from the fuel. Both coal and natural gas release **carbon dioxide (CO₂)** into the atmosphere, with coal emitting roughly twice as much CO₂ per kilowatt-hour as modern combined-cycle gas.
- **Solar PV:** Solar panels contain layers of semiconductor silicon doped to form a **p–n junction**. When sunlight photons strike the cell, they knock electrons loose across the junction (**photovoltaic / photoelectric effect**), producing **direct current (DC)**. Because the grid uses alternating current, an **inverter** converts DC into grid-synchronized `60 Hz` AC. There are no boilers, steam loops, or spinning turbines.
- **Geothermal:** Wells tap deep underground reservoirs of hot water or steam. Steam flashes upward to spin a turbine and generator; cooled water is pumped back underground through a **reinjection loop** to maintain reservoir pressure and continue absorbing Earth's heat.

## Keeping the lights on: storage and the cloudy, windless evening

Unlike water in a tower, electricity on the grid cannot sit idle inside wires—total generation must match total demand every second to keep grid frequency steady (around `60 Hz` in North America). Utilities combine sources with different operating behaviors:

- **Intermittent (variable) sources** such as wind and solar PV have zero fuel cost and low emissions, but their output rises and falls with clouds, sunset, and calm air.
- **Baseload sources** such as nuclear, geothermal, and large run-of-river hydro are built to run steadily around the clock, though nuclear and coal plants cannot rapidly swing output up and down every few minutes.
- **Fast-ramping peaking sources** such as hydroelectric dams, open-cycle natural-gas turbines, and utility batteries can increase or decrease output within seconds to minutes to meet evening demand peaks.

### Solving the cloudy, windless evening

Suppose a town relies heavily on solar panels and wind turbines, and dusk arrives on a calm, overcast evening just as households turn on lights, stoves, and heat pumps. A town can bridge that gap using five complementary strategies:

1. **Utility battery banks:** Large grid-scale battery installations (such as lithium-ion or emerging long-duration iron-air batteries) charge during sunny, windy hours when wholesale electricity is cheap and discharge rapidly within milliseconds to cover evening peaks.
2. **Pumped-storage hydropower:** When midday electricity is abundant, reversible pump-turbines pump water uphill from a lower reservoir to an upper reservoir. During the evening peak, water flows back downhill through the penstock to generate electricity on demand.
3. **Thermal storage:** Concentrating solar plants can store heat in tanks of molten salt, while buildings and district energy systems can pre-chill water or make ice midday so air conditioners draw less grid power in the evening.
4. **Firm and dispatchable generation:** Geothermal, nuclear, reservoir hydro, and fast-ramping dispatchable natural gas operate independently of local cloud cover and wind speed.
5. **Regional grid interconnections:** High-voltage transmission lines tie towns into wide multi-state grids, importing electricity from regions hundreds of miles away where the wind is blowing, daylight lingers in a western time zone, or hydro reservoirs are full.

## From reservoir to tap and drain

Municipal water systems extend the natural water cycle described in [Where does rainwater go after it lands?](water-pathways-and-runoff.md): rainfall runoff fills surface **reservoirs** and rivers, while infiltration recharges underground **aquifers**. From there, two separate pipe networks bring clean water in and carry used water safely back out.

```text
DRINKING WATER PATH (Clean Water In)
[Reservoir / Aquifer] -> [Intake Screen] -> [Coagulation & Flocculation]
        -> [Sedimentation Basin] -> [Sand & Activated-Carbon Filtration]
        -> [Chlorine / UV Disinfection] -> [Water Tower (Hydrostatic Pressure)] -> [Home Faucet]

WASTEWATER PATH (Used Water Out)
[Sink / Shower / Toilet Drain] -> [Sanitary Sewer] -> [Bar Screens & Grit Chamber]
        -> [Primary Clarifier Settling] -> [Secondary Aerobic Bacteria Basin]
        -> [Tertiary Polishing & Disinfection] -> [Safe Return to River / Watershed]
```

### Drinking water: reservoir to tap

1. **Intake screening:** Metal screens at the river, reservoir, or well intake block leaves, sticks, trash, and fish from entering plant pumps.
2. **Coagulation & flocculation:** Operators mix in positively charged coagulant chemicals (such as alum) to neutralize negatively charged clay, dirt, and organic particles. Gentle stirring causes particles to collide and clump into heavier visible **flocs**.
3. **Sedimentation:** Water slows down in large settling basins so gravity pulls the heavy flocs to the bottom as sludge, leaving clearer water near the top.
4. **Sand & activated-carbon filtration:** Clarified water trickles through layered beds of sand, gravel, and **activated carbon**, trapping tiny remaining particles, parasites, and taste- or odor-causing compounds.
5. **Disinfection:** **Chlorine** (or chloramines), sometimes paired with **ultraviolet (UV) light**, destroys remaining bacteria and viruses. A small measured chlorine residual stays in the water to protect it inside underground mains.
6. **Water tower pressure:** Pumps lift treated water into elevated **water towers** or hilltop tanks. The height of the water column creates steady **hydrostatic pressure**, pushing water through neighborhood mains and up to upstairs home faucets even if a pump briefly loses power.

### Wastewater: drain to watershed

1. **Sanitary sewer:** Used water from sinks, showers, washers, and toilets flows by gravity (aided by lift stations) through **sanitary sewer** pipes. In modern cities, sanitary sewers are kept separate from street **storm drains**, which carry rainwater runoff directly to local creeks.
2. **Bar screens & grit chamber:** Preliminary treatment catches large debris (rags, plastics, wipes) on metal bar racks and slows flow in a grit chamber so heavy sand and gravel settle out before damaging pumps.
3. **Primary clarifier settling:** In quiet primary tanks, heavier organic solids sink to form primary sludge while lighter fats, oils, and grease float to the surface to be skimmed off.
4. **Secondary aerobic biological treatment:** Air is bubbled through aeration basins so naturally occurring **aerobic bacteria** and microbes consume dissolved organic waste, converting pollutants into harmless gases and settleable microbial biomass (which settles in a secondary clarifier).
5. **Tertiary disinfection & safe return:** Advanced treatment removes excess nitrogen or phosphorus where needed, and **UV light** or carefully neutralized chlorine disinfects the treated effluent before returning clean water to the river or watershed.

> **Drain Rule:** **Never pour cooking fats, oils, or grease (FOG) or flush "flushable" wipes down sinks or toilets.** Grease cools and solidifies inside pipes, and synthetic wipes do not break apart like toilet paper—together they form rock-hard blockages ("fatbergs") that back up home drains and jam municipal sewer pumps.

## What happens after the bin

Household items leave the curb in separate streams—**recycling**, **organics/compost**, and **trash**—and end up in very different facilities.

```text
                        +--> [MRF Sorting] ---> [Recycling Mill] (metals, paper, glass, #1/#2)
                        |     * Trommel screens (paper/cardboard)
                        |     * Magnets (steel cans)
                        |     * Eddy-current (repels aluminum)
[Curbside Collection] --+     * Optical NIR (sorts #1 PET & #2 HDPE)
                        |
                        +--> [Industrial Composting] ---> [Nutrient-Rich Soil Amendment]
                        |     (aerobic breakdown of food & yard waste)
                        |
                        +--> [Engineered Sanitary Landfill]
                              (clay + HDPE liner, leachate pipes, daily cover, methane capture)
```

### Materials Recovery Facility (MRF) and recycling mills

Single-stream recycling trucks dump mixed paper, cans, bottles, and jugs onto conveyors inside a **Materials Recovery Facility (MRF)**:

- **Trommel & disc screens:** Rotating perforated drums and spinning star-shaped discs separate flat **paper and cardboard** (which ride over the top) from three-dimensional containers (which drop through).
- **Overhead magnets:** Strong belt magnets lift ferromagnetic **steel and tin cans** off the line.
- **Eddy-current separators:** A rapidly spinning magnetic rotor induces temporary opposing electrical currents inside non-magnetic **aluminum cans**, creating a repulsive magnetic force that physically launches aluminum cans over a divider.
- **Optical near-infrared (NIR) sorters:** Light sensors identify plastic polymers by their infrared reflection signature and fire bursts of compressed air to sort **`#1` PET** (clear beverage bottles) from **`#2` HDPE** (milk jugs and detergent bottles). Glass is usually crushed or separated by density and color.

Sorted bales ship to **recycling mills**, where paper is pulped and pressed into new sheets, metals and glass are melted, and `#1`/`#2` plastics are washed, shredded, and pelletized.

### Industrial composting

Yard trimmings and accepted food scraps go to **industrial composting** facilities, where operators manage moisture, carbon-to-nitrogen ratios, and airflow. Oxygen-loving microbes break down organic matter **aerobically**, generating heat that kills weed seeds and pathogens and turning scraps into stable **soil amendment (compost)** instead of generating methane inside a landfill.

### Engineered sanitary landfills

Items that cannot be recycled or composted go to an **engineered sanitary landfill**—not an open dump. Modern landfills isolate waste from groundwater and air using:

- **Composite bottom liner:** Layers of low-permeability **compacted clay** topped with a heavy-duty **HDPE plastic geomembrane**.
- **Leachate collection pipes:** Perforated pipes above the liner collect rainwater that trickles through buried waste (**leachate**) and pump it out for wastewater treatment.
- **Daily soil or tarped cover:** Crews cover compacted trash at the end of each day to block windblown litter, odors, and scavenging animals.
- **Methane gas capture:** Because buried organics decompose without oxygen (**anaerobically**), landfills produce methane gas. Extraction wells collect this landfill gas to fuel generators for electricity/heat or flare it into less-potent CO₂.

### Why "wish-cycling" hurts the stream

**"Wish-cycling"** means putting something in the recycling bin hoping it might be recyclable—such as **greasy pizza boxes**, food-coated containers, plastic grocery bags, or garden hoses. Oil and cheese soak into paper fibers and cannot be washed out during pulping, which can **contaminate an entire paper bale** and send it to the landfill. Plastic film and hoses wrap around spinning MRF disc screens, forcing workers to shut down the entire facility to cut tangles free.

## Safety and home observation boundaries

Home infrastructure is built with high voltages, pressurized mains, fast-moving machinery, and biological hazards. Keep every investigation in this unit **strictly observation-only**:

- **Safe, approved observations:**
  - Read **sample or adult-provided utility bills** (`kWh` electricity use, gallons or cubic feet of water, monthly tiers).
  - Inspect **exterior electric or water meters visually** from behind property lines or with an adult—never touch, pry, or open meter covers.
  - Sort **clean, dry, empty household recyclables** by resin identification code (`#1`–`#7`) and local curbside rules.
  - Trace local watershed maps, utility service maps, and run approved browser simulations (such as PhET).
- **Strictly off-limits:**
  - **Never** open main breaker panels, fuse boxes, or wall outlets.
  - **Never** touch overhead or underground service drops, utility poles, or green pad-mounted transformer cabinets.
  - **Never** pour test chemicals, oils, paints, or unknown substances down sinks, toilets, or street storm drains.
  - **Never** enter alleys near utility equipment, open construction trenches, power plants, water/wastewater plants, MRFs, or landfills (outside an official public tour supervised by an adult).
