# 🏎️ Learner — Forces & Motion Design Lab (Grade 7 STEM)

**Subject:** STEM & Physical Science · **Grade:** 7 · **Time:** 60 minutes  
**Core Reference:** [Physics & Classical Mechanics Fundamentals](../../../../resources/physical_science_chemistry_fundamentals.md)

---

## 🎯 Learning Goal
Apply Newton's Three Laws of Motion, kinetic energy ($KE = rac{1}{2}mv^2$), and the Impulse-Momentum theorem ($J = FDelta t = Delta p$) to design an engineering crumple zone that minimizes impact force during a collision.

---

## 📚 Physics Concepts

- **Newton's First Law (Inertia):** An object in motion continues at constant velocity unless acted upon by an unbalanced net external force.
- **Newton's Second Law:** Force equals mass times acceleration:
  $$F = ma = mrac{Delta v}{Delta t}$$
- **Newton's Third Law:** When body A exerts a force on body B, body B exerts an equal and opposite force on body A.
- **Impulse-Momentum Theorem:**
  $$	ext{Impulse } J = F_{avg} cdot Delta t = m(v_f - v_i) = Delta p$$
  *Key Takeaway: To reduce peak impact force ($F_{avg}$), you must increase the collision duration ($Delta t$).*

---

## 📊 Crash Test Data Table: Vehicle Impact at $20	ext{ m/s}$ ($45	ext{ mph}$)

*Vehicle mass $m = 1,500	ext{ kg}$; initial velocity $v_i = 20	ext{ m/s}$; final velocity $v_f = 0	ext{ m/s}$.*

| Barrier Type | Stopping Distance ($d$) | Impact Duration ($Delta t$) | Average Deceleration ($a$) | Average Impact Force ($F_{avg}$) | Impact Force in G's ($a / 9.8$) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Rigid Concrete Wall** | $0.10	ext{ m}$ ($10	ext{ cm}$) | $0.010	ext{ s}$ ($10	ext{ ms}$) | $-2,000	ext{ m/s}^2$ | **$3,000,000	ext{ N}$** | $204	ext{ G}$ (Fatal) |
| **Standard Steel Bumper**| $0.40	ext{ m}$ ($40	ext{ cm}$) | $0.040	ext{ s}$ ($40	ext{ ms}$) | $-500	ext{ m/s}^2$ | **$750,000	ext{ N}$** | $51	ext{ G}$ (Severe) |
| **Engineered Crumple Zone**| $1.00	ext{ m}$ ($100	ext{ cm}$) | $0.100	ext{ s}$ ($100	ext{ ms}$) | $-200	ext{ m/s}^2$ | **$300,000	ext{ N}$** | $20.4	ext{ G}$ (Survivable) |
| **Crumple Zone + Airbag** | $1.40	ext{ m}$ | $0.140	ext{ s}$ ($140	ext{ ms}$) | $-143	ext{ m/s}^2$ | **$214,000	ext{ N}$** | $14.6	ext{ G}$ (Minor Injury) |

---

## ✍️ Questions & Calculations

1. **Initial Kinetic Energy ($KE$):**
   Calculate the kinetic energy of the $1,500	ext{ kg}$ car traveling at $20	ext{ m/s}$ before impact:
   $$KE = rac{1}{2} m v^2$$
   Express your answer in Joules ($J$) and kilojoules ($kJ$).

2. **Impact Force Comparison:**
   - Look at the table above. How many times greater is the impact force of hitting a rigid concrete wall ($3,000,000	ext{ N}$) compared to hitting a barrier with an engineered crumple zone ($300,000	ext{ N}$)?
   - Explain how increasing stopping time ($Delta t$) from $0.01	ext{ s}$ to $0.10	ext{ s}$ accomplishes this, even though the car's initial momentum was identical in both crashes.

3. **Inertia & Passenger Restraints:**
   Use **Newton's First Law** to explain what happens to an unbelted passenger when the car rapidly decelerates from $20	ext{ m/s}$ to $0	ext{ m/s}$ in $0.04	ext{ s}$. Why does the passenger continue flying forward?

4. **Action-Reaction Forces:**
   According to **Newton's Third Law**, when a car collides with a barrier with $300,000	ext{ N}$ of force:
   - What force does the barrier exert back on the car?
   - In what direction?

5. **Engineering Design Challenge (Egg Crash / Bumper Lab):**
   Design a crumple zone for an egg passenger car rolling down a 1-meter ramp into a wall:
   - Sketch your design with labeled materials (cardboard accordion ribs, bubble wrap, cotton, rubber bands).
   - Identify the component responsible for **increasing impact time ($Delta t$)**.
   - Identify how your passenger cabin remains rigid while the front crumple zone deforms.

---

## 🔍 Self-Check Answer Key

<details>
<summary><strong>Click to view the Answer Key & Model Answers</strong></summary>

1. **Kinetic Energy:**
   $$KE = rac{1}{2} (1500) (20)^2 = rac{1}{2} (1500) (400) = mathbf{300,000	ext{ Joules}} = mathbf{300	ext{ kJ}}$$
   All 300 kJ of kinetic energy must be dissipated through metal deformation, friction, and heat during the collision.
2. **Force & Impulse:**
   - $rac{3,000,000}{300,000} = mathbf{10	imes	ext{ greater force}}$.
   - Since impulse $Delta p = F cdot Delta t$ is constant ($1500 	imes 20 = 30,000	ext{ kg}cdot	ext{m/s}$), force is inversely proportional to time: $F = rac{Delta p}{Delta t}$. Multiplying the collision duration by 10 divides the average force on the occupants by 10!
3. **Inertia:** Newton's First Law states that an object in motion maintains its velocity unless an external force acts on it. When the brakes or barrier stop the car, no force is yet acting on an unbelted passenger. The passenger continues traveling forward at $20	ext{ m/s}$ ($45	ext{ mph}$) until striking the dashboard or windshield. Seatbelts apply the necessary restraining force over the same deceleration distance as the car.
4. **Third Law:** The barrier exerts exactly **$300,000	ext{ N}$** of force in the **opposite direction** (backward against the front of the vehicle).
5. **Design Rubric:** Clear passenger cell that resists deformation, accordion/crush structure in front that collapses smoothly to absorb energy over distance, and labeled shock-absorbing materials.

</details>

---

## 📋 Deliverable Checklist
- [ ] Kinetic energy calculation shown with correct units ($J$ and $kJ$).
- [ ] Impact force comparison and impulse theorem explanation.
- [ ] Explanation of passenger inertia using Newton's First Law.
- [ ] Labeled crumple zone sketch with deform zone vs rigid safety cell.
