# Constructing and proving a perpendicular bisector — grade 10

## Summary

Construct a segment's perpendicular bisector and justify it with triangle congruence; intended for grade 10 geometry learners using a compass, straightedge, and pencil.

## Construct it offline

Draw a nonzero segment AB. Set the compass to a radius greater than half the length of AB. With center A, draw arcs above and below AB. Without changing the width, repeat from B so the arcs cross at P and Q, one on each side of AB. Draw the line PQ with a straightedge; call its intersection with AB M. Keep your arc marks visible. For a physical drawing, imperfect pencil width and compass placement introduce error; measurement can check the result approximately but cannot prove it.

```text
          P
         /|\
        / | \
       A--M--B
        \ | /
         \|/
          Q
```

## Why it works

In the ideal construction, PA = PB because P lies on both equal-radius circles. Likewise QA = QB. Also PQ = QP, a shared side. Therefore triangles APQ and BPQ are congruent by **SSS**, with A corresponding to B, P to P, and Q to Q. Their corresponding angles APM and BPM are equal because M lies on ray PQ.

Now triangles APM and BPM have PA = PB, PM = PM, and the included angles APM and BPM equal. They are congruent by **SAS**. Thus AM = BM, and angles AMP and BMP are equal. These adjacent angles form a straight angle, so each is 90°. Therefore PQ both bisects AB and is perpendicular to AB.

This argument uses the construction facts and congruence; it does not assume the line is perpendicular because it looks perpendicular. The diagram represents the two arc intersections on opposite sides of AB; it is not a scale measurement.

## Practice and check

1. If AB = 12 cm and M is its midpoint, what are AM and MB? **6 cm each**, by the midpoint definition.
2. If ∠AMP and ∠BMP are equal and form a straight angle, what is each measure? **90°**, since they sum to 180°.
3. Why is PA = PB? **P lies on circles centered at A and B drawn with the same compass radius.**
4. If only PA = PB is known, can you conclude PQ bisects AB? **No**: Q's position is not yet established; one equidistant point alone does not determine the claimed line.

## Focused queries

- compass straightedge perpendicular bisector construction
- SSS SAS proof perpendicular bisector
- geometric proof given reason conclusion

## YouTube searches

Open searches, not reviewed videos; preview before use.

- [Perpendicular bisector construction](https://www.youtube.com/results?search_query=compass+straightedge+perpendicular+bisector+construction)
- [SSS and SAS triangle proof](https://www.youtube.com/results?search_query=SSS+SAS+triangle+congruence+proof)
- [Perpendicular bisector proof](https://www.youtube.com/results?search_query=perpendicular+bisector+construction+proof+congruent+triangles)

## Web references

Opened 2026-11-29; text was readable without sign-in. Animations were not tested.

- [Math Open Reference: bisect a segment](https://www.mathopenref.com/constbisectline.html) — construction and triangle proof.
- [Math Is Fun: segment bisector](https://www.mathsisfun.com/geometry/construct-linebisect.html) — concise compass steps.
- [OpenStax: triangles](https://openstax.org/books/contemporary-mathematics/pages/10-3-triangles) — congruence criteria and examples.
- [High-school congruence standards](https://www.thecorestandards.org/assets/CCSSI_Math%20Standards.pdf#page=76) — adult reference for construction and proof objectives.

## Task-to-resource mapping

- Construct and document the arcs: [grade 10 geometry foundations](../curriculum/grade-10/math/units/unit-01-geometry-foundations/README.md) and Math Open Reference.
- Explain SSS, SAS, and corresponding parts: [grade 10 congruence](../curriculum/grade-10/math/units/unit-02-congruence-and-triangle-reasoning/README.md) and OpenStax triangles.
