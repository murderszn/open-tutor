# Probability models and evidence — grades 11–12

## Summary

Build a discrete distribution and use a stated chance model to assess a sample; intended for high-school learners studying probability and inference.

## Try it offline

**Build the model.** Suppose a fair coin is tossed independently three times, and X counts heads. The eight equally likely sequences are HHH, HHT, HTH, THH, HTT, THT, TTH, TTT. Group them by X:

| Heads X | 0 | 1 | 2 | 3 |
|---|---:|---:|---:|---:|
| Probability | 1/8 | 3/8 | 3/8 | 1/8 |

All probabilities are between 0 and 1 and sum to 1. The expected count is 0(1/8) + 1(3/8) + 2(3/8) + 3(1/8) = **1.5 heads**. That is the long-run average count per three-toss experiment, not a possible count in a single experiment.

**Ask what evidence means.** Suppose before testing a coin we decide to investigate whether it favors heads. The null model says each toss has probability 1/2 of heads and tosses are independent; the one-sided alternative is a higher probability of heads. With three tosses, getting 3 heads has probability 1/8 = 12.5% under the null. This is the one-sided probability of the observed count *or more* (there is no count above 3). At a prechosen 5% threshold, 12.5% is not small enough to reject the null. This does not prove the coin is fair: three tosses provide little information. The probability describes results assuming the model, not the probability that the model itself is true.

A binomial model for a count requires a fixed number of trials, two outcomes per trial, independent trials, and the same success probability each time. Changes in the coin or toss process can undermine the model. For surveys, random sampling supports generalization to the sampled population; it does not by itself establish cause and effect. Random assignment in an experiment helps support causal comparisons.

## Practice and check

1. For the three-toss model, what is P(X ≥ 2)? **4/8 = 1/2**, adding 3/8 and 1/8.
2. What is the expected number of tails in three independent fair tosses? **1.5**, by symmetry or 3 × 1/2.
3. If a test gives p = 0.12 against a prechosen 0.05 threshold, reject? **No**; insufficient evidence at that threshold is not proof of the null.
4. A bag has red and blue balls drawn without replacement. Is the success probability necessarily constant? **No**; removing a ball changes the contents and generally changes subsequent probabilities.

## Focused queries

- discrete probability distribution expected value examples
- binomial conditions independent fixed probability
- p value observed or more extreme null hypothesis
- random sampling versus random assignment inference

## YouTube searches

Open searches, not reviewed videos; preview before use.

- [Expected value distributions](https://www.youtube.com/results?search_query=expected+value+discrete+probability+distribution+examples)
- [Binomial conditions](https://www.youtube.com/results?search_query=binomial+distribution+four+conditions)
- [P-values explained](https://www.youtube.com/results?search_query=p+value+null+hypothesis+observed+or+more+extreme)

## Web references

These OpenStax textbook sections were opened 2026-11-29; web text was readable without sign-in.

- [Expected value and standard deviation](https://openstax.org/books/introductory-statistics-2e/pages/4-2-mean-or-expected-value-and-standard-deviation) — expected value as a long-run mean.
- [Binomial distribution](https://openstax.org/books/introductory-statistics-2e/pages/4-3-binomial-distribution) — conditions and probability models.
- [Null and alternative hypotheses](https://openstax.org/books/introductory-statistics-2e/pages/9-1-null-and-alternative-hypotheses) — framing a test and decisions.
- [Type I and Type II errors](https://openstax.org/books/introductory-statistics-2e/pages/9-2-outcomes-and-the-type-i-and-type-ii-errors) — why a test decision can be wrong.

## Task-to-resource mapping

- Create and check a distribution and its expected value: [grade 12 probability and inference](../curriculum/grade-12/math/units/unit-05-probability-distributions-inference/README.md) and OpenStax expected value.
- Check a binomial model: the same unit's binomial lesson and OpenStax binomial distribution.
- Judge a claim under a model: the same unit's inference lesson and OpenStax hypotheses and errors.
