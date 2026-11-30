# Electricity Crash Course for Middle Schoolers

A first look at circuits, volts, amps, watts, and battery capacity, with a drawing-first route for grades 5–6 and extensions for older beginners. No previous electronics knowledge is needed.

[Six-lesson unit](../assignments/science/electricity-and-circuits/README.md) · [Adult teaching guide](../assignments/science/electricity-and-circuits/teacher-guide.md) · [Resource pack](../assignments/science/electricity-and-circuits/resource-pack.md)

## The big idea

Ordinary materials are made of atoms. Atoms contain negatively charged electrons and positively charged protons. In a metal such as copper, some electrons can move throughout the material. A battery transfers energy to charges through an electric field; a conducting loop gives them a route.

**Electric current is the rate of flow of electric charge.** In metal wires, electrons carry that charge. Electricity also includes other effects of charge, such as static electricity: a balloon can have a charge without a steady current. Inside a battery, moving ions help complete the circuit.

A battery stores **chemical energy**. A bulb changes electrical energy into light and heat. Charges keep moving around the circuit; they are not fuel that the bulb uses up.

## The water-pipe analogy

Imagine a pump and pipes that already contain water, with a water wheel in the loop.

| Electrical quantity | Water model | Unit |
|---|---|---|
| Voltage, V | Pressure difference supplied by a pump: the push | Volt, V |
| Current, I | Amount of water passing a point each second | Ampere or amp, A |
| Resistance, R | A narrow section that restricts flow | Ohm, Ω |
| Power, P | How quickly the water wheel receives energy | Watt, W |

With the same pipe, a bigger pressure difference gives more flow. With the same pressure difference, more restriction gives less flow. In an electrical circuit, changing voltage or resistance changes current in a similar way.

**Model limit:** Water is a comparison, not something to put near an electrical experiment. Voltage is a difference between two points, not an amount of liquid. The wire is already full of mobile charges; a battery does not fill an empty wire with electrons.

## Two useful formulas

For a resistor whose resistance stays approximately constant:

**Ohm's Law: V = I × R.** Also, **I = V ÷ R** and **R = V ÷ I**.

Example: a simulated 3 V source across a 150 Ω resistor produces 3 ÷ 150 = 0.02 A, or 20 mA. Doubling the resistance to 300 Ω gives 0.01 A at the same voltage. Doubling the voltage at fixed resistance doubles the current. Use simulations or given data for these changes; do not add physical batteries to experiment.

The “magic triangle” is a memory aid:

```text
       V
     -----
     I | R
```

Cover V to get I × R; cover I to get V ÷ R; cover R to get V ÷ I. Still write the units and check whether the answer makes sense. LEDs and warming bulb filaments do not have constant resistance across all operating conditions.

**Electrical power: P = V × I.** Watts = volts × amps for our steady DC examples.

Example: a charger delivering 5 V and 2 A supplies 10 W. A 2 A label normally states a maximum available current, not what every connected device draws. Higher-power chargers can use different negotiated voltages and currents.

## Circuits: a complete loop

A working circuit needs:

1. A **source**, such as a battery, that supplies energy.
2. A conducting **path** connecting both terminals through the load.
3. A **load**, such as a bulb, motor, or speaker, that transfers energy.

A switch opens or closes the path. An **open** circuit has a gap, so there is no steady current around that path. A **closed** circuit has a complete path. A closed circuit still needs a working source, sound connections, and a suitable load to work.

```text
Battery (+) -- switch -- bulb -- Battery (−)
      Both battery terminals belong to the SAME battery.
```

In metal wires, electrons drift from the negative terminal toward the positive terminal through the external circuit. Circuit diagrams usually show **conventional current** in the opposite direction, from + toward − outside the source. Choose one arrow convention and label it.

## Series and parallel

| Feature | Series | Parallel |
|---|---|---|
| Paths | One path through all loads | A separate path through each branch |
| Current | Same current through each load | Branch currents add to the total |
| Voltage | Voltage drops across loads add to the supply | Each branch connects across the same supply voltage |
| Remove one bulb, leaving a gap | All bulbs in that path go out | Other intact branches can stay lit |

Two identical small incandescent bulbs in series on the same battery are usually dimmer than one alone. They share the supply voltage equally when their conditions match. Different loads do not necessarily share voltage equally.

Identical bulbs in parallel each receive approximately the supply voltage. The battery must supply more total current than for one bulb, so it may run down sooner. Real batteries can sag under load. Brightness comparisons assume appropriate, matched components and a source that can supply them.

Household loads are arranged in parallel so appliances can operate independently. This is a reading example only; all our building uses a small battery pack. Some older decorative light strings illustrate series paths, but modern strings may contain extra circuitry.

## Conductors and insulators

A **conductor** allows charge to move relatively easily: copper wire, metal coins, and aluminum foil are examples. An **insulator** strongly resists current under ordinary classroom conditions: dry plastic, rubber, and paper are examples. Pencil “lead” is graphite mixed with clay; graphite conducts, but a pencil mark can have too much resistance to light a bulb.

“The bulb stayed off” means the tester did not detect enough current. Poor contact, coatings, or high resistance can cause that result. Do not conclude that an object is a perfect insulator from one test.

## Volts, amps, and watts in everyday life

These are illustrative values, not specifications for every product. Use a supplied label or adult-provided photo; do not open devices or test outlets.

| Example | What the numbers mean |
|---|---|
| Alkaline AA cell | About 1.5 V; two in series give about 3 V |
| Typical single-cell phone battery | Nominally about 3.7 V; chemistry and charge level change the actual voltage |
| Small indicator LED | May be rated for about 20 mA = 0.02 A; many work at lower currents; needs current limiting |
| Example charger output | 5 V × 2 A = 10 W at that output operating point |
| US household outlet | Nominally 120 V AC; never an experiment supply |
| Example hair dryer | At 1,500 W and 120 V, about 12.5 A for a mainly resistive load; paper calculation only |

**Milli means one-thousandth:** 1,000 mA = 1 A. Use amps in P = V × I: 3 V × 20 mA means 3 × 0.020 = 0.060 W, not 60 W. General AC power calculations require more care than our DC rule; the hair-dryer example is an approximation.

## Batteries and mAh

**mAh means milliamp-hours.** It is a measure of charge capacity, a little like a tank's size. It is not a current rating or a direct measure of energy.

**Estimated runtime in hours ≈ capacity in mAh ÷ average current in mA.**

- 2,000 mAh ÷ 20 mA = 100 hours.
- 2,000 mAh ÷ 500 mA = 4 hours.

These are ideal estimates, not promised results. Usable capacity depends on chemistry, current, age, temperature, and the device's cutoff voltage. Motor starting current can be much higher than its average current. Do not build these examples by connecting a bare LED or motor straight to a battery.

For a fair **energy** comparison, include voltage:

**Ah = mAh ÷ 1,000.** **Approximate Wh = nominal volts × Ah.**

A 4,000 mAh battery at 3.7 V stores approximately 3.7 × 4 = 14.8 Wh, roughly 15 Wh. A hypothetical laptop battery labeled 60 Wh stores about four times as much energy. The larger-energy battery will not necessarily run a different device for longer; power demand matters too.

A 2,000 mAh battery at 3.7 V has about 7.4 Wh. One rated 2,000 mAh at 7.4 V has about 14.8 Wh. Equal mAh does not mean equal energy. Charger output voltage and a power bank's internal cell voltage may differ, and conversion uses some energy.

For two identical 1.5 V, 2,000 mAh cells in series, the nominal pack is 3 V and about 2,000 mAh, or 6 Wh. Their voltages add; their mAh ratings do not double. Do not build homemade parallel battery packs.

## Energy and the electric bill

Power tells how quickly energy is transferred. Energy tells the total transferred over time.

**Wh = watts × hours.** **kWh = watts × hours ÷ 1,000.**

A 100 W bulb running for 10 hours uses 1,000 Wh = 1 kWh. A 10 W lamp running for 10 hours uses 100 Wh = 0.1 kWh. The bill measures energy in kWh; it does not measure “watts per hour.”

## AC and DC

**DC (direct current)** flows in one direction. Our battery circuits use DC. A phone charger converts outlet power to a suitable DC output.

**AC (alternating current)** periodically reverses direction. US grid electricity runs at **60 Hz: 60 complete cycles per second**, with two direction reversals during each cycle. A sketch of AC therefore goes above and below a zero line.

AC became common in grids partly because transformers make voltage changes convenient. Transmitting the same power at higher voltage permits lower current and reduces wire heating losses. Both AC and high-voltage DC are used in transmission; AC is not automatically more efficient just because it alternates.

## Safety before building

- An adult supervises and checks every physical circuit before connecting power. Use a switched holder with **two alkaline AA cells (about 3 V total)** and suitable components, or a classroom kit following its instructions. Older beginners use the same limits.
- Never use outlets, chargers, USB power banks, appliance wiring, car batteries, 9 V batteries, coin/button cells, or lithium/rechargeable cells for these builds. Do not take devices apart or recharge alkaline cells. Household voltage can cause fatal injury.
- Never join battery + directly to − with wire or metal. This is a **short circuit**; even AA cells can make wires or batteries dangerously hot. Do not demonstrate a short.
- Disconnect the battery before changing connections. Use insulated leads and keep exposed ends apart. Remove jewelry that could bridge terminals. Keep loose cells away from metal objects.
- Use matching low-voltage bulbs or a suitable LED with its own series resistor. Never substitute a bare LED for a bulb without following the LED directions in the teaching guide.
- Keep the battery work area and hands dry. If a part warms, smells unusual, leaks, or is damaged, stop and tell the adult; do not handle hot or leaking parts.
- The fruit-cell demonstration is separate from commercial batteries. Adults handle sharp electrodes, keep juice away from powered equipment, and discard experimental fruit without eating it.
- A paper model or simulation meets the goals if parts or supervision are unavailable. Never connect a person or animal to a circuit.

## Misconceptions to revisit

- **“Batteries store electrons.”** Batteries store chemical energy. Metal wires already contain mobile electrons.
- **“Current gets used up.”** In a steady series circuit, the same current passes through each component. The load transfers energy; it does not consume charge.
- **“Electrons travel instantly from the battery to the bulb.”** Individual electrons drift slowly; changes in the electric field spread much faster through the circuit. This is like a water-filled pipe responding when a pump starts, with a small delay rather than literally instant action.
- **“More mAh always means more energy.”** Include voltage and compare Wh.
- **“Higher voltage always means higher power.”** Current and the load also matter. Use both V and I.

## Source notes

This guide develops the supplied crash-course outline with corrected terminology and classroom limits. For further reading: [EIA's science of electricity](https://www.eia.gov/kids/energy-sources/electricity/science-of-electricity.php), [EIA's measuring electricity](https://www.eia.gov/energyexplained/electricity/measuring-electricity.php), and [OpenStax on AC and DC](https://openstax.org/books/college-physics-2e/pages/20-5-alternating-current-versus-direct-current). The [resource pack](../assignments/science/electricity-and-circuits/resource-pack.md) separates learner references from adult background.
