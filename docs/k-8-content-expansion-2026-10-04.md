# K–8 content expansion — 2026-10-04

This dated delivery inventory covers the K–8 subset. OpenTutor’s overall scope is Kindergarten through Grade 12; see the [K–12 planning hub](../resources/k-12/README.md) for all grade tracks and current high-school coverage.

This delivery stays within Kindergarten through Grade 8. It adds 36 continuing lesson packs: one each in math, science, language arts, and social studies for all nine grades. Each pack contains instruction, two worked examples, guided/independent practice, an applied product, an exit check, a three-item formative quiz, and a separate teacher key with scoring and targeted reteaching.

## Review of what existed

The pre-delivery working-tree inventory below counts Markdown files, including indexes, audits, and quizzes. Counts measure presence, not instructional completeness. Existing work in the app and Kindergarten math unit was preserved.

| Grade | Math | Science | Language arts | Social studies | Legacy STEM |
|---|---:|---:|---:|---:|---:|
| K | 17 | 3 | 3 | 3 | 0 |
| 1 | 3 | 3 | 3 | 3 | 0 |
| 2 | 3 | 3 | 3 | 3 | 0 |
| 3 | 3 | 3 | 3 | 3 | 0 |
| 4 | 28 | 0 | 21 | 22 | 33 |
| 5 | 19 | 0 | 22 | 20 | 21 |
| 6 | 2 | 2 | 2 | 2 | 0 |
| 7 | 27 | 0 | 18 | 24 | 43 |
| 8 | 20 | 0 | 22 | 21 | 20 |

Grades 4, 5, 7, and 8 had the largest legacy collections, primarily assignment briefs and quizzes. Grades K, 1, 2, 3, and 6 had subject starters; K–3 had audit documents, and Kindergarten math had one substantive unit. Dedicated core science was absent in Grades 4, 5, 7, and 8, with science combined with technology in legacy STEM. Existing higher-grade math/reading topics were reviewed by title and sampled content to select targeted additions; this is not a full file-by-file instructional audit or a new A00 delivery.

## New lesson coverage

| Grade | Math | Science | Language arts | Social studies |
|---|---|---|---|---|
| [K](../curriculum/grade-k/continuing-learning.md) | Put together and take apart numbers to five | Observe pushes and pulls | Retell a story in order | Explain a rule that supports fair turns |
| [1](../curriculum/grade-1/continuing-learning.md) | Find a missing part and check with subtraction | Use evidence to connect sound and vibration | Explain a character’s action and feeling | Make a choice when resources are limited |
| [2](../curriculum/grade-2/continuing-learning.md) | Trade a ten to subtract within one hundred | Choose a material using its properties | Connect a story problem to a character’s response | Use a timeline and a source to make a claim |
| [3](../curriculum/grade-3/continuing-learning.md) | Place fractions on a number line | Compare life-cycle patterns | Distinguish narrator, character, and your own viewpoint | Compare two records about a community decision |
| [4](../curriculum/grade-4/continuing-learning.md) | Multiply a fraction by a whole number | Use temperature evidence to explain energy transfer | Build a theme claim from changing actions | Use geographic evidence to compare routes |
| [5](../curriculum/grade-5/continuing-learning.md) | Divide whole numbers and unit fractions with models | Track mass when materials change | Compare how narrators shape an event | Analyze a founding document’s claim and limits |
| [6](../curriculum/grade-6/continuing-learning.md) | Use structure to build equivalent expressions | Explain temperature and state with particle models | Paraphrase two informational sources | Investigate a water-allocation decision |
| [7](../curriculum/grade-7/continuing-learning.md) | Compare successive percent changes | Trace energy and matter through a food web | Compare claims and test evidence relevance | Compare policy options under a budget constraint |
| [8](../curriculum/grade-8/continuing-learning.md) | Track rigid motions on a coordinate plane | Conserve atoms in a chemical reaction model | Evaluate a causal argument and revise its claim | Distinguish Reconstruction law from implementation evidence |

## Delivery boundaries and verification

There are 36 lesson pages, 36 review quizzes, 36 teacher keys, nine continuation plans, nine Resource Packs, and four new core-science indexes. Grade/subject indexes, existing starter next-step links, and the curriculum manifest are updated. All learner-facing evidence is supplied locally; no account, paid text, or video is required. Fictional data and model sources are labeled. Historical source claims use linked National Archives documents; framework connections use official Common Core, NGSS, and C3 pages checked 2026-10-04. Videos are explicitly unverified preferred-publisher topic searches.

The packs are bounded supplements, not completed eight-unit tracks, validated assessments, a complete systematic reading program, or educator-approved courses. They do not advance GitHub backlog checkboxes or activate an automation. Full-unit delivery would additionally require the complete lesson sequence, assessments, generated teaching assets, and review described in [unit requirements](curriculum-expansion/unit-requirements.md).

Verification completed:

- Library validator: passed across 791 public content files, including local links, grade boundaries, manifest coverage, and structured data.
- All 36 lesson/quiz/key structures checked, including six practice tasks for K–2, eight for Grades 3–8, and specific extension solutions or acceptance criteria.
- 31 numerical checks plus atom-conservation checks passed. Open-response keys were reviewed for acceptable variation and source limitations.
- Generated app catalog contains all 36 new lessons and 36 quizzes. All 36 teacher keys are excluded from learner tasks and recognized as teacher-only documents.
- Frontend tests: 41 passed; production build passed. The only catalog behavior change adds standalone grade/subject lesson discovery.
- Representative Markdown rendered with React Markdown/GFM, inspected for headings, lists, tables, and readable layout: Kindergarten math, Grade 2 science, Grade 6 math, and Grade 8 language arts. Desktop and 390-pixel phone checks showed no document-width overflow in the inspected pages. This was content render review, not a full app browser-flow test.
- Whitespace/diff check passed for touched content paths.

External video results remain unverified searches. These checks do not constitute comprehensive whole-library instructional validation or educator approval.

[Curriculum index](../curriculum/README.md) · [K–8 coverage](../resources/k-8/coverage.md)
