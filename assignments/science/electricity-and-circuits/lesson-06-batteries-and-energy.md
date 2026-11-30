# Lesson 6: Battery Life and an Energy Challenge

**Time:** 40–45 minutes. **Goal:** Estimate runtime, compare energy, and justify a reading-light design. **Materials:** Paper and calculator; no battery discharge experiment.

[Unit](README.md) · [Notebook](student-notebook.md) · [Reference: batteries and mAh](../../../resources/electricity-and-circuits.md#batteries-and-mah)

## Readiness — 5 minutes

Calculate 2,000 ÷ 20 with support. Explain why watts describe how quickly energy transfers. For the Explain/Apply routes, check that 1,000 mAh = 1 Ah and practice 4,000 ÷ 1,000 = 4.

## Learn and work examples — 10 minutes

**mAh** means milliamp-hours: charge capacity, not current or power. Estimate runtime using **hours ≈ mAh ÷ average mA** when the capacity and load refer to the same battery setup.

**Worked example 1:** A hypothetical 2,000 mAh pack supplies a constant 20 mA: 2,000 ÷ 20 = 100 hours ideally. At 500 mA the same capacity gives 4 hours. Real runtimes can be lower; capacity, temperature, cutoff voltage, and changing current matter.

**Worked example 2:** A 3.7 V, 4,000 mAh battery has about 3.7 × 4 = 14.8 Wh. A 7.4 V, 2,000 mAh battery also has about 7.4 × 2 = 14.8 Wh. Different mAh can mean similar energy. These are label calculations; never handle or build lithium packs.

**Wh = watts × hours.** **kWh = Wh ÷ 1,000.** A 100 W bulb on for 10 hours uses 1 kWh. Power is the rate; energy includes time.

## Design challenge — 15 minutes

Design a small battery-powered reading light on paper. Use a hypothetical 3 V, 2,000 mAh pack. A compatible protected lamp module draws 100 mA; two identical modules in parallel draw 200 mA total. These are supplied planning values, not measurements or instructions to connect unknown parts.

The light must have a switch, run **at least 8 hours ideally**, and let a remaining lamp operate if another lamp is removed when two lamps are used.

1. Draw the pack, switch, and one or two lamp modules. Trace every path through a load. If using two, choose the arrangement that meets the removal requirement.
2. Predict what happens when the switch opens and when one module is removed.
3. Estimate ideal runtime for one module and for two in parallel. Choose a design and explain one benefit and one tradeoff.
4. Explain why the estimate is not a guarantee. Describe the adult inspection needed before building a version with approved parts. You do not need to build it.

## Practice by route — 5–10 minutes

- **Explore:** Use whole-number division and the design drawing. Read mAh as “capacity” and explain why two lamps use it faster; Wh calculations are optional.
- **Explain:** Also calculate Wh for the design pack (3 V × 2 Ah) and kWh for a 10 W lamp running 10 hours. Include units.
- **Apply:** Also compare hypothetical packs A, 3.7 V/2,000 mAh, and B, 7.4 V/2,000 mAh. Calculate each energy and ideal runtime for a compatible 2 W load, assuming lossless conversion. Explain why voltage compatibility and conversion losses matter. Never physically substitute these packs.

## Exit check and review — 5 minutes, then quiz separately

1. A 1,200 mAh pack supplies 100 mA. Estimate runtime.
2. Does the larger mAh number always mean more energy? What else matters?
3. Name one reason a real battery might not last as long as an ideal estimate.

Complete the [review quiz](quizzes/week-03_quiz.md) in an additional 15–20 minutes. An adult reviews the work using the separate key; revise one explanation afterward.
