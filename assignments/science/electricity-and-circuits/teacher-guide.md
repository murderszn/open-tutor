# Electricity Crash Course: Teaching Guide

An adult guide for the [six-lesson introduction](README.md). Teach a single learner at the selected grade level; keep responses and schedules private. The [crash-course reference](../../../resources/electricity-and-circuits.md) develops the supplied outline and includes the core safety rules.

## Choose pacing and support

Use six 35–45 minute sessions, plus 15–20 minutes for the final quiz. Each lesson divides time among retrieval, explicit teaching, a worked example, investigation, route-specific practice, and an exit check. Schedule two sessions per week for three weeks using relative weeks; choose actual dates privately.

- **Grades 5–6:** Read aloud as needed, explain atoms briefly without requiring an atomic diagram, emphasize complete paths and observations, and use whole-number power/runtime math. Supply a calculator or arrays. Do not require formula rearrangement, decimal Wh, or electron-flow conventions.
- **Grades 7–8:** Add mA/A conversions, guided Ohm's Law, decimal power, Wh, and evidence-based writing. Model one substitution before independent work.
- **Grades 9–12 and adult beginners:** Keep the introductory explanations, then require branch-current totals, power versus energy comparisons, equal-mAh comparisons, and stated assumptions. This is introductory enrichment, including in biology-focused grade tracks, not a replacement for those courses.

Offer large drawings, spoken responses, and adult scribing. Students can point to a path rather than manipulate clips. Paper modeling achieves the core outcomes; use provided fictional observations transparently. Do not require a video, purchase, login, photo, or public upload.

### Optional 90-minute overview

This is an overview, not time to complete all six investigations or the assessment. Prepare equipment first and use paper comparisons where time is short.

| Segment | Minutes | Teach or demonstrate |
|---|---:|---|
| Atoms and electrons | 10 | Chemical energy, mobile charge, energy transfer |
| Water analogy | 10 | Push, flow, restriction; one model limitation |
| Basic circuit | 20 | Safety briefing, adult check, complete/open loop |
| Series and parallel | 20 | Draw both paths, predict bulb removal, brief demonstration |
| Volts, amps, watts | 15 | 5 V × 2 A; DC and AC as a short explanation |
| Battery-life math | 15 | mAh ÷ mA; older learners add voltage and Wh |

## Prepare the equipment

Read [Safety before building](../../../resources/electricity-and-circuits.md#safety-before-building) before any physical work. The adult previews the build, manages battery connections, and checks each changed circuit. Never show a short circuit “to see what happens.”

**Core bulb setup:** Two matching, undamaged alkaline AA cells in a covered switched two-cell holder (about 3 V); insulated clip leads; two matching **3 V miniature incandescent bulbs** in suitable two-terminal holders; dry test samples and paper. Use bulb/holder combinations suitable for this pack and a brief classroom demonstration. Household lamps and unknown scavenged parts are unsuitable. Series bulbs may be faint; test beforehand or use the supplied model observations. Disconnect after every trial and allow warm bulbs to cool.

**Optional single LED setup:** Use the same 3 V pack, one standard red indicator LED rated for at least 10 mA, and a **330 Ω, ¼ W series resistor**. Confirm the LED's specifications; a different LED may need different parts. Connect, with power disconnected:

```text
Pack (+) -- switch -- 330 Ω resistor -- LED anode -- LED cathode -- Pack (−)
```

The anode is usually the longer lead; the cathode is often the shorter lead/flat side. Check the package rather than relying only on lead length. For a red LED with about 2 V forward drop, current is approximately (3 − 2) ÷ 330 = 0.003 A, about 3 mA. This is enough for many indicator LEDs and below the specified rating. The resistor limits current throughout the series path regardless of which side of the LED it occupies.

Do not remove the resistor to make it brighter. If dark, disconnect and check orientation and connections; do not add batteries. Each LED branch would need its own resistor. Use incandescent bulbs or the simulation for Lesson 4; two red LEDs in series may not light on 3 V.

**Kit option:** A classroom snap-together kit, including Snap Circuits, can substitute when an adult follows the exact manual, age guidance, approved batteries, and built-in protection. A kit is optional, not a required purchase. Do not improvise kit short circuits or bypass protective parts.

**Meter option:** No meter is needed. If used, the adult selects DC voltage mode, correct sockets, and range and places probes **across** the approved low-voltage source/load. Students must never put a meter in current mode across a battery; that can short it. Current measurements and mains measurements are outside this introductory activity.

## Optional lemon or potato cell demonstration

Allow another 25–35 minutes with adult preparation. This illustrates chemical reactions producing a voltage; it does not replace the more reliable AA bulb circuit. A single fruit cell usually cannot power an ordinary LED or clock. Treat measurable voltage as success, even if no light appears. The [ANU fruit-cell demonstration](https://science.anu.edu.au/engagement/science-lab-experiments-home-school/how-make-lemon-battery) shows why multiple cells can be needed.

**Materials:** A lemon or potato on a tray, a clean copper strip or copper wire, a zinc-coated galvanized nail, insulated leads, and optionally an adult-operated voltmeter. The adult handles sharp ends and prepares insertion points. Prefer known copper over a random penny: coin composition and coatings vary.

1. Keep commercial batteries and the AA circuit disconnected and away from the tray. Insert copper and zinc electrodes into the fruit so they do **not** touch inside or outside it.
2. Ask what might create a voltage. The two different electrodes and electrolyte enable chemical reactions; the fruit alone is not a ready-made supply of electricity.
3. The adult measures DC voltage across the electrodes; record the actual reading and polarity. Without a meter, draw and explain the model; do not invent a measurement.
4. Optional adult extension: prepare up to four separate fruit cells. Connect the zinc electrode of one to the copper electrode of the next, leaving the end copper and end zinc free. Measure the series voltage. Keep cells and exposed connections from touching accidentally.
5. Only if the adult has checked the circuit, try a suitable low-current red LED with a **330 Ω series resistor**, its anode toward free copper (+) and cathode toward free zinc (−). More open-circuit voltage does not guarantee useful current. A dim or dark LED can be a valid result. Do not add commercial batteries, charge the cells, or keep escalating the setup to force a light.
6. Disconnect, remove electrodes with adult help, discard the fruit without eating it, clean the tray, and wash hands. Keep juice away from electrical equipment and eyes.

For grades 5–6, ask “What materials were needed, and what energy change did we model?” For grades 7–8, distinguish observed voltage from evidence of sufficient current. For older beginners, explain internal resistance and why open-circuit voltage alone cannot predict performance. The experiment involves different metals and electrolyte; it is not proof that lemons contain electrons that other materials lack.

## What to listen for

- “The battery supplies energy; charges already exist in the wire.” Re-teach with a filled water loop if the learner says the battery sends a supply of new electrons.
- “An open circuit breaks a path.” Ask the learner to trace both terminals through a load.
- “Parallel branches each span the source.” Ask whether a plain-wire branch would create a short.
- “P = V × I uses amps; mAh ÷ mA gives hours.” Have the learner write units before calculating.
- “Runtime is an estimate.” Ask what would happen if the average current increased or usable capacity decreased.

Use the [answer key](answer-key.md) after practice and the [rubric](README.md#rubric) after the final design. A wrong safety answer means return to the paper route and re-teach before any build. Correct one misconception at a time, then ask for a new explanation without copying.
