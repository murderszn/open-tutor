# Data Story Mini Lab: Statistical Measures & Outliers (Grade 7)

## Overview & Mathematical Goals
In this investigation, you will explore statistical distributions, measures of center (mean, median), measures of variation (range, interquartile range / IQR), and the impact of extreme outliers. You will evaluate municipal bike-share station usage during an autumn commuting study.

**Core Standards**: CCSS.MATH.CONTENT.7.SP.B.3, 7.SP.B.4

---

## Dataset: Daily Bike-Share Rentals at Station #42
A city transit department recorded the number of bicycles checked out at Station #42 (Downtown Plaza) over 12 consecutive weekdays:

$$\text{Rentals}: 45,\; 52,\; 48,\; 56,\; 50,\; 118,\; 47,\; 53,\; 49,\; 51,\; 54,\; 46$$

*Context Note: Day 6 (118 checkouts) coincided with the annual City Marathon and transit detour.*

---

## Part 1: Five-Number Summary & Measures of Center
Calculate the following metrics for the full 12-day dataset:

1. **Sort the Data**: Arrange all 12 values in ascending order.
2. **Mean**: Compute the arithmetic mean of all 12 days (round to one decimal place).
3. **Median ($Q_2$)**: Identify the median rental count.
4. **Quartiles**:
   - Find the First Quartile ($Q_1$, median of the lower half).
   - Find the Third Quartile ($Q_3$, median of the upper half).
5. **Interquartile Range (IQR)**: Calculate $\text{IQR} = Q_3 - Q_1$.
6. **Outlier Test**: A data point is a mathematical outlier if it is greater than $Q_3 + (1.5 \times \text{IQR})$. Test whether 118 meets this mathematical definition.

---

## Part 2: Sensitivity Analysis (Removing the Outlier)
Recalculate the statistics **excluding** the marathon outlier (118):
7. New sample size: $n = 11$.
8. Compute the new **mean** without 118.
9. Compute the new **median** without 118.
10. Which measure of center shifted more when the outlier was removed: the mean or the median? Explain why mathematically.

---

## Part 3: Executive Transit Brief
Draft an 80-120 word briefing to the City Transit Manager:
- State typical daily demand and suggest how many bikes Station #42 should routinely stock.
- Explain whether transit planners should base routine re-stocking on the mean or the median, referencing the outlier experiment.

---

## Self-Check Answer Key & Step-by-Step Solutions

### Part 1 Solutions
1. **Sorted Data**:
   $$45,\; 46,\; 47,\; 48,\; 49,\; 50,\; |\; 51,\; 52,\; 53,\; 54,\; 56,\; 118$$
2. **Mean**:
   $$\text{Sum} = 45+46+47+48+49+50+51+52+53+54+56+118 = 669$$
   $$\text{Mean} = \frac{669}{12} = \mathbf{55.75\text{ rentals}}$$
3. **Median ($Q_2$)**:
   $$\text{Average of 6th and 7th values} = \frac{50 + 51}{2} = \mathbf{50.5\text{ rentals}}$$
4. **Quartiles**:
   - Lower half: $45, 46, 47, 48, 49, 50 \implies Q_1 = \frac{47 + 48}{2} = \mathbf{47.5}$
   - Upper half: $51, 52, 53, 54, 56, 118 \implies Q_3 = \frac{53 + 54}{2} = \mathbf{53.5}$
5. **IQR**:
   $$\text{IQR} = 53.5 - 47.5 = \mathbf{6.0}$$
6. **Outlier Threshold**:
   $$\text{Threshold} = Q_3 + (1.5 \times \text{IQR}) = 53.5 + (1.5 \times 6) = 53.5 + 9.0 = \mathbf{62.5}$$
   Since $118 > 62.5$, **118 is a confirmed statistical outlier**.

### Part 2 Solutions
7. $n = 11$. Sum without 118: $669 - 118 = 551$.
8. **New Mean**:
   $$\frac{551}{11} = \mathbf{50.09\text{ rentals}}$$
9. **New Median**: Middle value of the 11 sorted values ($6^{\text{th}}$ item) = **50.0 rentals**.
10. **Comparison**:
    - The mean dropped by $55.75 - 50.09 = 5.66$ rentals (a $\sim 10\%$ change).
    - The median changed by only $50.5 - 50.0 = 0.5$ rentals (a $<1\%$ change).
    - **Explanation**: The mean includes every value in its summation numerator, so extreme magnitudes pull it sharply in the direction of the outlier. The median is resistant (non-parametric) because it depends solely on rank order.

---

## Deliverables Checklist
- [ ] Complete Five-Number summary calculations with steps.
- [ ] Outlier formal 1.5x IQR verification work.
- [ ] Sensitivity comparison between mean and median.
- [ ] Transit briefing paragraph.
