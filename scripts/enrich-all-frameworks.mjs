import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');

const ASSIGNMENTS = {};

/* =========================================================================
   1. STEM ASSIGNMENTS
   ========================================================================= */

ASSIGNMENTS['curriculum/grade-4/stem/assignments/custom-pc-build.md'] = `# 🖥️ Build a Custom PC — Grade 4

**Subject:** STEM & Technology · **Grade:** 4 · **Time:** 45 minutes  
**Core Reference:** [Computer Hardware & Custom PC Guide](../../../../resources/computer-parts-custom-pc.md)

---

## 🎯 Learning Goal
Understand the core hardware components that make a personal computer work, how they connect together, and how to stay within a given budget while planning a balanced computer.

---

## 📚 Component Reference & Background

Inside every desktop computer, six essential parts work together like an orchestra:
1. **CPU (Central Processing Unit):** The "brain" that runs all instructions and math calculations.
2. **Motherboard:** The "nervous system" circuit board connecting every part together.
3. **RAM (Memory):** Fast, short-term workspace holding currently open games and apps.
4. **SSD / Storage:** Long-term storage library that saves all your photos, games, and files when turned off.
5. **GPU (Graphics Processing Unit):** Special processor dedicated to drawing pixels, 3D games, and video.
6. **PSU (Power Supply Unit):** Converts wall AC power into steady DC electricity for every component.

### Sample $600 Family Learning PC Budget
| Component | Selected Part | Function | Wattage | Price |
| :--- | :--- | :--- | :--- | :--- |
| **CPU** | AMD Ryzen 5 5600G (6 cores with built-in graphics) | System calculations | 65W | $125 |
| **Motherboard** | B550M Micro-ATX Motherboard | Connects parts | 30W | $85 |
| **RAM** | 16 GB (2 × 8 GB) DDR4-3200 | Fast multitasking memory | 10W | $45 |
| **Storage** | 1 TB NVMe Solid State Drive (SSD) | Saves files & games | 5W | $60 |
| **Case + Fans** | Micro-ATX Mini Tower with 2 Fans | Houses & cools parts | 10W | $55 |
| **Power Supply** | 500W 80+ Bronze Certified PSU | Provides clean power | N/A | $55 |
| **Monitor & Gear**| 24" 1080p Monitor + Keyboard/Mouse | Display and controls | 25W | $140 |
| **Total** | | | **145W** | **$565** |

---

## ✍️ Questions & Exercises

Answer each question in your own words.

1. **The Brain & The Desk:**
   Explain the difference between **RAM** and an **SSD**. Use the analogy of a school desk and a backpack.

2. **Power Calculation:**
   Look at the Component Table above.
   - What is the total wattage used by the computer components (excluding monitor)?
   - If our Power Supply is rated for **500 Watts**, how many extra watts of headroom do we have left over for safety and upgrades?

3. **Budget Balancing:**
   You have a total budget of **$600**. Your current build costs **$565**.
   - How much money is left over?
   - If you want to upgrade the RAM from 16 GB ($45) to 32 GB ($75), can you afford it within the $600 budget? Show your math.

4. **Component Matching:**
   Match each computer symptom to the part most likely responsible:
   - A) Computer turns completely black and will not power on at all.
   - B) The computer is slow when you have 15 internet browser tabs open at once.
   - C) You run out of room to install a new 50 GB game.
   *(Choose from: RAM, Storage SSD, Power Supply)*

5. **Cooling & Maintenance:**
   Why do computers have fans and metal heat sinks? What happens to silicon computer chips if they get too hot?

6. **Hands-On Component List:**
   Visit [PCPartPicker.com](https://pcpartpicker.com/list/) with an adult, or sketch a diagram of your dream computer case. List 3 parts you would choose and explain why you picked them.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **RAM vs. SSD:** RAM is like the top of your school desk—it holds the books and papers you are actively working on right now. When you clear the desk (shut down), it empties. An SSD is like your backpack or bookshelf—it safely stores all your books long-term even when you go home.
2. **Power Math:**
   - Computer parts wattage = 65W + 30W + 10W + 5W + 10W = **120W** (or 145W including monitor).
   - Headroom = 500W - 120W = **380 Watts of safety headroom**. This means the power supply will run cool and quiet.
3. **Budget Math:**
   - Money left over = $600 - $565 = **$35**.
   - RAM upgrade difference = $75 - $45 = **$30 extra**.
   - Yes! Since you have $35 remaining and the upgrade costs $30, the new total is $565 + $30 = $595, which is safely under $600 with $5 to spare.
4. **Matching:**
   - A → Power Supply (PSU)
   - B → RAM (short-term memory capacity)
   - C → Storage SSD (hard drive capacity)
5. **Cooling:** Computer chips run on electricity, which creates heat as billions of microscopic transistors switch on and off. If chips overheat, they slow down ("thermal throttling") or shut off to prevent melting. Fans pull in cool air and push out hot air.
6. **Project:** Completed sketch or PCPartPicker link showing compatible parts within budget.

</details>

---

## 📋 Deliverable Checklist
- [ ] Answers to Questions 1–5 written in full sentences with math shown.
- [ ] Part 6 PCPartPicker link or sketched diagram with labeled parts.
`;

ASSIGNMENTS['curriculum/grade-7/stem/assignments/custom-pc-build.md'] = `# 🖥️ Build a Custom PC — Grade 7

**Subject:** STEM & Technology · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Computer Hardware & System Architecture](../../../../resources/computer-parts-custom-pc.md)

---

## 🎯 Learning Goal
Analyze system architecture, thermal design power (TDP), bus bandwidth, component compatibility (sockets, form factors, PCIe lanes), and design a high-efficiency workstation within an $850 budget.

---

## 📚 Technical Concepts

- **CPU Socket & Chipset:** The physical pin layout (e.g., AMD AM4/AM5, Intel LGA1700) determines motherboard and memory generation compatibility.
- **TDP (Thermal Design Power):** The maximum amount of heat generated by a chip under load, measured in Watts. System cooling and PSU must handle this reliably.
- **Dual-Channel Memory:** Running two matched memory sticks (e.g. 2×8 GB) across two independent 64-bit memory channels doubles the memory bus bandwidth compared to a single stick (1×16 GB).
- **PCIe Generations & NVMe:** Gen 3 NVMe transfers up to ~3,500 MB/s; Gen 4 transfers up to ~7,000 MB/s. Traditional SATA SSDs are capped at ~550 MB/s.
- **80+ Efficiency Rating:** Measures how efficiently the PSU converts 120V wall AC power to 12V/5V/3.3V DC power at 20%, 50%, and 100% loads (e.g., Bronze $\ge 85\%$, Gold $\ge 90\%$).

---

## 📊 Workstation Component Specifications Table

| Component | Part Description | Specs / Bus | TDP | Cost |
| :--- | :--- | :--- | :--- | :--- |
| **CPU** | Intel Core i5-12400F | 6 cores / 12 threads, 4.4 GHz Turbo | 65W (Base) / 117W (Peak) | $135 |
| **Cooler** | Thermalright Peerless Assassin | Dual-tower 120mm air cooler | Supports up to 220W | $35 |
| **Motherboard** | MSI B660M-A WiFi DDR4 | Micro-ATX, Dual M.2 PCIe 4.0 | 25W | $110 |
| **RAM** | 32 GB (2 × 16 GB) DDR4-3200 CL16 | Dual-channel, 25.6 GB/s bandwidth | 12W | $65 |
| **Storage** | 1 TB Crucial P3 Plus M.2 NVMe | PCIe 4.0 x4 (5000 MB/s Read) | 5W | $65 |
| **GPU** | AMD Radeon RX 6600 (8 GB GDDR6) | PCIe 4.0 x8, 1080p Ultra | 132W | $199 |
| **Case** | Montech AIR 100 ARGB Micro-ATX | Mesh front, 4 pre-installed fans | 10W | $60 |
| **PSU** | Seasonic Focus 650W 80+ Gold | Fully modular, 90% efficiency | N/A | $85 |
| **Total** | | | **366W (Peak)** | **$754** |

---

## ✍️ Questions & Exercises

1. **PSU Headroom & Efficiency Calculation:**
   - Calculate total peak system wattage from the table: $117W + 25W + 12W + 5W + 132W + 10W$.
   - Recommended engineering practice dictates sizing a PSU so that peak draw is between **50% and 65%** of rated capacity (where power supplies operate at peak efficiency and lowest noise).
   - Show why a **650W PSU** is the optimal choice for this 301W load. What percentage of 650W is 301W?

2. **Memory Architecture Analysis:**
   A builder considers saving $10 by buying one 32 GB stick instead of two 16 GB sticks.
   - Explain why two sticks configured in dual-channel mode provide substantially better frame rates and render times than a single stick.
   - Calculate the theoretical data transfer rate of DDR4-3200 in single channel vs dual channel:
     $$\text{Bandwidth (MB/s)} = \text{Clock (MHz)} \times \text{Bytes per transfer (8)} \times \text{Channels}$$

3. **Storage Bottlenecks:**
   - How many times faster is the 5,000 MB/s PCIe 4.0 NVMe SSD compared to a standard 500 MB/s SATA SSD?
   - How does fast sequential read speed benefit video editing and game load times?

4. **Thermal Flow & Pressure:**
   The selected case has 3 intake fans on the front mesh panel and 1 exhaust fan on the rear.
   - Does this configuration create **positive** or **negative** air pressure inside the case?
   - Why is positive pressure advantageous for preventing dust buildup over months of use?

5. **Workstation Design Challenge ($850 Budget):**
   You have $850 total. The current build costs **$754**.
   - You have **$96 remaining**.
   - Would you spend the remaining $96 to upgrade the GPU to an RX 6650 XT ($240, +$41) and add a 2 TB HDD for backup ($50)? Calculate the new total cost and justify your decision.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **PSU Calculation:**
   - Peak system wattage = $117 + 25 + 12 + 5 + 132 + 10 = \mathbf{301\text{ Watts}}$.
   - Load percentage = $\frac{301}{650} \times 100\% \approx \mathbf{46.3\%}$.
   - This sits right at the optimal 50% sweet spot where 80+ Gold power supplies achieve maximum electrical conversion efficiency (over 90%) with virtually silent fan operation.
2. **Memory Architecture:**
   - Dual-channel mode allows the memory controller to read and write across two 64-bit buses simultaneously (128-bit total).
   - Single channel DDR4-3200: $3200 \times 8 \times 1 = \mathbf{25,600\text{ MB/s}}$ (25.6 GB/s).
   - Dual channel DDR4-3200: $3200 \times 8 \times 2 = \mathbf{51,200\text{ MB/s}}$ (51.2 GB/s).
   - Using 1 stick cuts memory bandwidth in half, creating a CPU bottleneck during multitasking and 3D rendering.
3. **Storage Math:**
   - $\frac{5000\text{ MB/s}}{500\text{ MB/s}} = \mathbf{10\times\text{ faster}}$.
   - Loading game assets and large 4K video clips happens 10 times faster, preventing asset pop-in and playback stutter.
4. **Thermal Flow:**
   - 3 intake vs 1 exhaust creates **positive air pressure** (more air being forced in through filters than sucked out).
   - Positive pressure ensures air exits through unfiltered seams and cracks, preventing dust from being drawn inside.
5. **Workstation Budget:**
   - GPU upgrade: $+\$41$. Secondary HDD: $+\$50$. Total added: $\$91$.
   - New total: $\$754 + \$91 = \mathbf{\$845}$, leaving $\$5$ under the $\$850$ budget. This gives ~15% higher graphics performance and triple the total storage.

</details>

---

## 📋 Deliverable Checklist
- [ ] Worked math for Questions 1, 2, 3, and 5.
- [ ] Clear written explanation of positive air pressure and dual-channel memory.
- [ ] Final component budget breakdown.
`;

ASSIGNMENTS['curriculum/grade-4/stem/assignments/solar-system-tour.md'] = `# 🚀 Grade 4 — Solar System Travel Brochure

**Subject:** STEM & Science · **Grade:** 4 · **Time:** 45 minutes  
**Core Reference:** [Solar System & Earth Science Guide](../../../../resources/earth_space_science_fundamentals.md)

---

## 🎯 Learning Goal
Compare the physical properties of rocky terrestrial planets versus outer gas giants, calculate planetary distances from the Sun using Astronomical Units (AU), and create an illustrated informational travel brochure for visitors.

---

## 📚 Solar System Exploration Facts

Our solar system has 8 planets divided into two distinct neighborhoods:
1. **Inner Terrestrial Planets (Rocky & Solid):**
   - **Mercury:** Nearest to the Sun ($0.39\text{ AU}$). No true atmosphere; cratered surface swings between $800^\circ\text{F}$ and $-290^\circ\text{F}$.
   - **Venus:** Thick carbon dioxide atmosphere trapping intense heat ($867^\circ\text{F}$ surface); covered in acid clouds.
   - **Earth:** Only known planet with liquid surface water, breathable oxygen-nitrogen atmosphere, and living organisms.
   - **Mars:** The "Red Planet" ($1.52\text{ AU}$); thin $CO_2$ atmosphere, giant Olympus Mons volcano, and frozen water ice caps.
2. **Outer Gas & Ice Giants (Huge & Gaseous):**
   - **Jupiter:** Largest planet ($5.2\text{ AU}$); famous swirling Great Red Spot storm; 95 known moons.
   - **Saturn:** Spectacular ring system made of billions of ice chunks, dust, and rock ($9.5\text{ AU}$).
   - **Uranus:** Tilted on its side ($19.2\text{ AU}$); cold methane-rich atmosphere gives it an icy blue color.
   - **Neptune:** Farthest planet ($30.1\text{ AU}$); supersonic winds up to $1,200\text{ mph}$.

*Note: 1 Astronomical Unit (AU) = distance from Earth to the Sun ($\approx 93\text{ million miles}$).*

---

## ✍️ Questions & Travel Brochure Project

1. **Order & Classification:**
   List all 8 planets in order starting from the Sun. Group them into **Inner Terrestrial** and **Outer Giants**.

2. **Atmosphere Investigation:**
   Why is **Venus** hotter than **Mercury**, even though Mercury is much closer to the Sun? What greenhouse gas causes this?

3. **Space Travel Time:**
   Imagine an exploratory rocket cruises at $1\text{ AU}$ per year:
   - How many years would it take to reach Mars ($1.52\text{ AU}$ from the Sun, which is $0.52\text{ AU}$ from Earth)?
   - How many years would it take to reach Neptune ($30.1\text{ AU}$ from Sun, or $\approx 29.1\text{ AU}$ from Earth)?

4. **Gravity Comparison:**
   Because Mars is smaller than Earth, its gravity is only about **$38\%$** of Earth's gravity.
   - If an astronaut weighs **$100\text{ pounds}$** on Earth, how much would they weigh on Mars?
   - If you can jump $2\text{ feet}$ high on Earth, approximately how high could you jump on Mars?

5. **Creative Project: The 3-Panel Space Visitor Brochure:**
   Choose **one** planet (e.g. Mars, Jupiter, or Saturn). Create an illustrated brochure for intergalactic travelers with:
   - **Panel 1 (Cover):** Planet name, catchy slogan, and colorful drawing.
   - **Panel 2 (Planet Facts):** Distance from Sun (in AU), diameter, temperature range, and number of moons.
   - **Panel 3 (Visitor Advisory):** What special spacesuit or equipment must travelers pack to survive the atmosphere and gravity?

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Planetary Order:**
   - *Inner Terrestrial:* Mercury, Venus, Earth, Mars.
   - *Outer Giants:* Jupiter, Saturn, Uranus, Neptune.
2. **Venus Temperature:** Venus has a dense, crushing atmosphere composed of over 96% carbon dioxide ($CO_2$). This creates a powerful runaway greenhouse effect that traps infrared heat like a thick thermal blanket, raising surface temperatures to $867^\circ\text{F}$. Mercury has almost no atmosphere, so heat quickly escapes into space at night.
3. **Travel Time Math:**
   - From Earth to Mars: $0.52\text{ AU} \div 1\text{ AU/year} = \mathbf{0.52\text{ years}}$ (about 6 months).
   - From Earth to Neptune: $29.1\text{ AU} \div 1\text{ AU/year} = \mathbf{29.1\text{ years}}$.
4. **Mars Gravity:**
   - Weight: $100\text{ lbs} \times 0.38 = \mathbf{38\text{ pounds}}$.
   - Jump: With ~2.6 times less gravity, a 2-foot jump becomes approximately $2 \div 0.38 \approx \mathbf{5.3\text{ feet}}$ high!
5. **Brochure Rubric:** Contains accurate AU distance, temperature, atmosphere safety gear, and neat illustrations.

</details>

---

## 📋 Deliverable Checklist
- [ ] Questions 1–4 answered with complete explanations and math.
- [ ] Illustrated 3-panel planetary visitor brochure completed.
`;

ASSIGNMENTS['curriculum/grade-7/stem/assignments/solar-system-tour.md'] = `# 🚀 Grade 7 — Comparative Planet Field Guide

**Subject:** STEM & Physics · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Planetary Astronomy & Space Science](../../../../resources/earth_space_science_fundamentals.md)

---

## 🎯 Learning Goal
Apply physical laws (gravitational acceleration, inverse-square law of solar irradiance, and escape velocity) to evaluate planetary environments and formulate an evidence-based recommendation for a robotic exploration probe.

---

## 📊 Planetary Physical Data Table

| Body | Semi-Major Axis ($AU$) | Mass ($10^{24}\text{ kg}$) | Radius ($km$) | Surface Gravity ($m/s^2$) | Escape Velocity ($km/s$) | Mean Surface Temp ($K$) | Atmospheric Pressure ($atm$) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Mercury** | 0.39 | 0.330 | 2,440 | 3.70 | 4.3 | 440 K | $10^{-14}$ |
| **Venus** | 0.72 | 4.87 | 6,052 | 8.87 | 10.4 | 737 K | 92.0 |
| **Earth** | 1.00 | 5.97 | 6,371 | 9.81 | 11.2 | 288 K | 1.00 |
| **Mars** | 1.52 | 0.642 | 3,390 | 3.71 | 5.0 | 210 K | 0.006 |
| **Jupiter** | 5.20 | 1898 | 69,911 | 24.79 | 59.5 | 165 K | $>1000$ (core) |
| **Titan (Moon)**| 9.54 (around Saturn)| 0.135 | 2,575 | 1.35 | 2.6 | 94 K | 1.45 |

---

## ✍️ Questions & Calculations

1. **Surface Gravity & Weight ($F = mg$):**
   Calculate the weight in Newtons ($N$) of a $65\text{ kg}$ astronaut on:
   - Earth ($g = 9.81\text{ m/s}^2$)
   - Mars ($g = 3.71\text{ m/s}^2$)
   - Jupiter's cloud tops ($g = 24.79\text{ m/s}^2$)

2. **Solar Irradiance & Inverse-Square Law:**
   Solar radiation intensity drops with the square of the distance from the Sun:
   $$I = \frac{I_0}{d^2} \quad (\text{where } I_0 \approx 1361\text{ W/m}^2 \text{ at Earth, } d = 1.0\text{ AU})$$
   - Calculate solar irradiance available for solar panels at **Mars** ($d = 1.52\text{ AU}$).
   - Calculate solar irradiance available at **Jupiter** ($d = 5.20\text{ AU}$).
   - Why do deep space missions beyond the asteroid belt (like Voyager, Cassini, and New Horizons) use Radioisotope Thermoelectric Generators (RTGs) instead of solar panels?

3. **Atmospheric Escape Velocity & Gas Retention:**
   Gas molecules have an average thermal velocity depending on temperature:
   $$v_{th} \propto \sqrt{\frac{T}{M}}$$
   - Compare **Mercury** ($v_{esc} = 4.3\text{ km/s}$, $T = 440\text{ K}$) and **Titan** ($v_{esc} = 2.6\text{ km/s}$, $T = 94\text{ K}$).
   - Why does Titan retain a thick atmosphere of nitrogen ($1.45\text{ atm}$) while Mercury has virtually none, even though Mercury has higher surface gravity and higher escape velocity?

4. **Atmospheric Entry Engineering:**
   A lander enters an atmosphere at high hypersonic velocity ($>10\text{ km/s}$).
   - Contrast the engineering challenges of landing on **Mars** ($0.006\text{ atm}$) versus **Venus** ($92\text{ atm}$).
   - Which requires a massive supersonic parachute and retro-rockets because the air is too thin to brake completely? Which requires a heavy titanium pressure hull to resist crushing heat and acid?

5. **Robotic Mission Destination Proposal (250 Words):**
   Write a scientific proposal for NASA's next Discovery Program probe.
   - Choose one target body: **Mars (Jezero Crater)**, **Titan (methane lakes)**, or **Europa (subsurface ocean)**.
   - Specify: 1) Scientific objective, 2) Power source (Solar vs RTG), 3) Scientific sensor payload (spectrometer, radar, drill), and 4) Planetary protection protocol.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Gravity Calculations ($W = m \cdot g$):**
   - Earth: $65\text{ kg} \times 9.81\text{ m/s}^2 = \mathbf{637.65\text{ N}}$.
   - Mars: $65\text{ kg} \times 3.71\text{ m/s}^2 = \mathbf{241.15\text{ N}}$ ($\approx 38\%$ of Earth weight).
   - Jupiter: $65\text{ kg} \times 24.79\text{ m/s}^2 = \mathbf{1611.35\text{ N}}$ ($\approx 2.53\times$ heavier).
2. **Solar Irradiance:**
   - Mars: $I = \frac{1361}{(1.52)^2} = \frac{1361}{2.31} \approx \mathbf{589.2\text{ W/m}^2}$ (about 43% of Earth).
   - Jupiter: $I = \frac{1361}{(5.20)^2} = \frac{1361}{27.04} \approx \mathbf{50.3\text{ W/m}^2}$ (less than 4% of Earth).
   - At Jupiter and beyond, solar flux is so weak that a spacecraft would require giant solar arrays the size of tennis courts just to generate a few hundred watts. Nuclear RTGs (plutonium-238 decay heat) provide steady, reliable power regardless of solar distance.
3. **Atmospheric Retention:** Gas retention requires escape velocity to be at least $5\text{ to }6$ times greater than the root-mean-square thermal speed of the gas molecules ($v_{esc} > 6 v_{th}$). Mercury's high temperature ($440\text{ K}$) causes gas molecules to bounce at high thermal velocities that exceed escape velocity, boiling its atmosphere into space. Titan's cryogenic temperature ($94\text{ K}$) makes gas molecules move very sluggishly, so even modest gravity ($2.6\text{ km/s}$) permanently holds dense nitrogen.
4. **Entry Physics:**
   - Mars ($0.006\text{ atm}$): Atmosphere is too thin for parachutes alone to slow a heavy rover below terminal velocity; requires heat shield + supersonic parachute + powered rocket descent stage ("sky crane").
   - Venus ($92\text{ atm}$): Atmospheric density is so high that parachute descent is rapid at first, but near the surface the atmosphere is thick like a liquid. Extreme heat ($460^\circ\text{C}$) and pressure require armored titanium spheres that survive only a few hours.
5. **Mission Proposal Rubric:** Clear target selection, justified power source using inverse square law, identified scientific instruments, and addressed biological contamination prevention.

</details>

---

## 📋 Deliverable Checklist
- [ ] Physics and gravity calculations shown with SI units ($N$, $W/m^2$, $km/s$).
- [ ] Complete comparative table analysis for Mercury vs Titan.
- [ ] Written robotic mission proposal (200–300 words).
`;

console.log('Template loaded. Writing all files...');

async function main() {
  for (const [relPath, content] of Object.entries(ASSIGNMENTS)) {
    const fullPath = path.resolve(repoRoot, relPath);
    await writeFile(fullPath, content.trim() + '\n', 'utf8');
    console.log(`✓ Enriched: ${relPath} (${content.split(/\s+/).filter(Boolean).length} words)`);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
