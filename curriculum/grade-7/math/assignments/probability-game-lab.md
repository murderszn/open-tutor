# Probability Game Lab: Carnival Game Design (Grade 7)

## Overview & Mathematical Goals
Carnival and board games rely on theoretical probability and expected value to ensure exciting gameplay while guaranteeing that game organizers do not lose money over time. In this lab, you will calculate theoretical probabilities of simple and compound events, conduct experimental simulations, analyze sample spaces using tree diagrams and tables, and evaluate whether a carnival game is mathematically "fair."

**Core Standards**: CCSS.MATH.CONTENT.7.SP.C.5, 7.SP.C.6, 7.SP.C.7, 7.SP.C.8

**Fundamental Probability Formula**:
$$P(\text{Event}) = \frac{\text{Number of Favorable Outcomes}}{\text{Total Number of Possible Equal Outcomes}}$$

---

## Game Setup: "The Triple Spinner & Dice Sprint"
At the school carnival, a player pays **$\$2.00 to play** a game consisting of two stages:
1. **Stage 1 (Spinner)**: A spinner has 4 equal sections colored **Red, Blue, Green, Yellow**.
2. **Stage 2 (Standard 6-Sided Die)**: Roll a fair 6-sided die with faces $1, 2, 3, 4, 5, 6$.

### Prize Rules:
- **Grand Prize (Stuffed Mascot, worth $\$10.00$)**: Spin Green AND roll a 6.
- **Minor Prize (School Pennant, worth $\$3.00$)**: Spin any color AND roll an odd prime number ($3$ or $5$).
- **No Prize**: All other combinations.

---

## Part 1: Sample Space & Compound Probability
1. **Determine Sample Space Size**:
   - How many outcomes are on the spinner?
   - How many outcomes are on the die?
   - Use the Fundamental Counting Principle to find the total number of compound outcomes: $N = \text{Spinner Outcomes} \times \text{Die Outcomes}$.
2. **List Outcomes in a Grid**:
   - Construct a $4 \times 6$ table listing all possible pairs (e.g., $(R, 1), (R, 2) \dots (Y, 6)$).
3. **Calculate Grand Prize Theoretical Probability**:
   - How many combinations win the Grand Prize?
   - Write $P(\text{Grand Prize})$ as a fraction, a decimal (rounded to 3 places), and a percentage.
4. **Calculate Minor Prize Theoretical Probability**:
   - Which die rolls count as odd prime numbers?
   - How many total combinations in the sample space win the Minor Prize?
   - Write $P(\text{Minor Prize})$ as a simplified fraction and percentage.

---

## Part 2: Experimental Simulation (50 Trials)
A student runs a computer simulation of 50 plays of the carnival game with these recorded outcomes:
- Grand Prize won: **2 times**
- Minor Prize won: **18 times**
- No Prize: **30 times**

5. Calculate the **experimental probability** of winning the Minor Prize from these 50 trials: $\frac{18}{50}$.
6. Compare the experimental probability with your theoretical probability from Question 4. Are they close? Explain what would happen to the experimental probability if you ran 5,000 trials instead of 50 (Law of Large Numbers).

---

## Part 3: Expected Value & Carnival Profitability
7. Calculate the financial balance sheet for the carnival booth over 100 typical plays:
   - **Revenue**: 100 players pay $\$2.00$ each $= \text{?}$
   - **Grand Prize Costs**: Expected wins $= 100 \times P(\text{Grand Prize}) \approx 4.17$ wins (assume 4 prizes awarded at $\$10.00$ each).
   - **Minor Prize Costs**: Expected wins $= 100 \times P(\text{Minor Prize}) \approx 33.3$ wins (assume 33 prizes awarded at $\$3.00$ each).
   - Calculate total expected prize payouts.
   - Calculate the carnival booth's expected net profit.
   - Is the game fair to the player, or is the edge in favor of the carnival? Explain.

---

## Self-Check Answer Key & Worked Solutions

### Part 1 Solutions
1.
   - Spinner outcomes $= 4$.
   - Die outcomes $= 6$.
   - Total sample space $= 4 \times 6 = \mathbf{24\text{ possible outcomes}}$.
2. **Sample Space Grid (24 pairs)**:
   - $(R,1), (R,2), (R,3), (R,4), (R,5), (R,6)$
   - $(B,1), (B,2), (B,3), (B,4), (B,5), (B,6)$
   - $(G,1), (G,2), (G,3), (G,4), (G,5), (G,6)$
   - $(Y,1), (Y,2), (Y,3), (Y,4), (Y,5), (Y,6)$
3. **Grand Prize**:
   - Favorable outcome: only $(G, 6)$ (1 outcome).
   - $P(\text{Grand Prize}) = \mathbf{\frac{1}{24}} \approx \mathbf{0.042} = \mathbf{4.17\%}$.
4. **Minor Prize**:
   - Odd primes on a die: **3 and 5** (2 numbers).
   - Favorable outcomes: 4 colors $\times 2$ numbers $= \mathbf{8\text{ outcomes}}$:
     $(R,3), (R,5), (B,3), (B,5), (G,3), (G,5), (Y,3), (Y,5)$.
   - $P(\text{Minor Prize}) = \frac{8}{24} = \mathbf{\frac{1}{3}} \approx \mathbf{33.33\%}$.

### Part 2 Simulation Solutions
5. Experimental probability:
   $$\frac{18}{50} = \frac{36}{100} = \mathbf{36.0\%}$$
6. Comparison:
   - Theoretical $= 33.3\%$; Experimental $= 36.0\%$.
   - The values are close (difference of only $2.7\%$). By the **Law of Large Numbers**, as the number of trials increases toward 5,000, the experimental relative frequency will converge even closer to the exact theoretical probability of $33.3\%$.

### Part 3 Profitability Solutions
7.
   - **Revenue**: $100 \times \$2.00 = \mathbf{\$200.00}$.
   - **Grand Prize Payouts**: $4 \times \$10.00 = \mathbf{\$40.00}$.
   - **Minor Prize Payouts**: $33 \times \$3.00 = \mathbf{\$99.00}$.
   - **Total Payouts**: $\$40.00 + \$99.00 = \mathbf{\$139.00}$.
   - **Net Profit**: $\$200.00 - \$139.00 = \mathbf{+\$61.00\text{ profit for carnival}}$.
   - **Fairness Assessment**: The game is not mathematically "fair" (expected value is negative for the player: $-\$0.61$ per play). The house has a built-in mathematical edge of $\approx 30.5\%$, ensuring the carnival raises money for the school.

---

## Deliverables Checklist
- [ ] Part 1 sample space 24-outcome grid and theoretical probabilities.
- [ ] Part 2 experimental vs. theoretical probability analysis with Law of Large Numbers.
- [ ] Part 3 carnival booth 100-trial balance sheet and expected value conclusion.
