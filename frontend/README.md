# OpenTutor frontend

Vite + React 19 + Tailwind CSS app for educator-led classroom planning and student learning from Kindergarten through Grade 12.

Hosted at [open-tutor.pages.dev/app/](https://open-tutor.pages.dev/app/), alongside the [splash page](https://open-tutor.pages.dev/). The [Cloudflare deployment guide](../scripts/cloudflare/README.md) covers the combined build and deployment.

Learner setup and settings offer [32 illustrated avatars](public/assets/avatars/README.md), cropped from the supplied character sheets. Selected images appear in learner profiles, the active learner chooser, learner access, and printable badges. Existing emoji profiles and classroom backups remain compatible.

## Run

```bash
cd frontend
npm install
npm run dev
```

Open the development server at `http://localhost:5173/site/`. Vite defaults to `/site/` for local development; the Cloudflare build overrides the public base to `/app/` so the app and splash can share one hostname.

Build and preview the static app with `npm run build` and `npm run preview`; the preview URL is `http://localhost:4173/site/`. Use `npm run dev -- --host 127.0.0.1` to limit access to this computer.

### Private learning-center import

The app supports a private source snapshot in `.local/jfd-source/`. Run `npm run import:learning-center`, then `npm run dev` and open **http://127.0.0.1:5173/site/**. A fresh browser loads the imported learners automatically; an existing classroom can add missing plans in Settings without replacing saved work. Current-week views keep historical schedules available, and optional OpenTutor extensions have their own schedule group.

[The local learning-center guide](../docs/local-learning-center.md) explains source reconciliation, content coverage, learner PINs, refreshes, and backups. Private files remain ignored and are served only by the local development server; production builds contain the public library.

## What works

The `predev` and `prebuild` hooks run `scripts/prepare-content.mjs`. It copies supported lesson and resource files into `public/content/` and refreshes generated assignment/resource indexes in `src/data/`. New and edited lessons appear after restarting the dev server or rebuilding. Source Markdown stays in the repository folders; generated copies and indexes are disposable.

- Set up nickname-only learner profiles, grade tracks, and a printable local PIN badge.
- Edit or remove learner profiles while keeping IDs and the learner's existing work.
- Create, edit, reorder, filter, and import or export learner schedules.
- Assign grade-appropriate lessons and read Markdown in the app. Students can use **Study ahead** to add their own grade’s lessons to a chosen calendar week.
- Upload assignment files (photos, documents, code, or other work), submit files with or without a written answer, and download them from student or teacher views.
- Save drafts and submissions, review work with written feedback and a score, request a revision, and retain earlier submissions and reviews.
- View progress reports, search and bookmark resources, and back up or restore the classroom.
- Use the seven-tool learning workshop: focus timer, keypad calculator, fraction explorer, unit converter, flashcards, math practice, and an autosaving scratchpad.

Learner profiles, PINs, work, and notes are stored in this browser. Settings offers a downloadable backup. Educator and learner views organize a shared device; they are not authentication or security boundaries. The app does not have cloud accounts, cross-device sync, or a connected AI model. Assistants prepare prompts for an AI service the educator chooses; responses remain outside the app.

Persistence validates saved records and compares the current localStorage snapshot before each write. Storage events refresh clean open editors when another tab saves. If an editor has unsaved text, the app preserves it beside the latest saved version and offers retry-over-latest or discard; navigation and leaving a view also guard preserved text. The read-then-write pair is not atomic, so two truly simultaneous tab writes can still race. Use one active classroom tab when records matter and keep a recent backup.

The [Cloudflare D1 backend foundation](../scripts/cloudflare/backend.md) has starter classroom tables and a live database health API. Secure accounts and cross-device sync still require authentication, authorized data APIs, and frontend synchronization. Cloud file sharing requires a storage service and access controls. Local uploads use IndexedDB, with 10 MB per file, 8 files per assignment turn, and 100 MB per classroom. Classroom backups embed attached files, including earlier submission turns; restoring checks their sizes and SHA-256 hashes. Clearing browser storage removes both progress and uploaded files. Connected AI requires a provider integration, protected credentials, access controls, and operating-cost decisions. These prerequisites are tracked separately from the local app in the upgrade queue's deferred infrastructure list.

## Routes

- `/` classroom dashboard · `/settings` profiles and backups · `/recovery` export or restore tools available in either workspace view
- `/auth/login` educator view · `/student-login` learner PIN access · `/onboarding` add a learner
- `/parent/schedule` planning · `/parent/tasks/:id` read-only task preview · `/parent/curriculum` assignment selection · `/parent/grading` review · `/parent/reports` progress
- `/student/today` learning plan · `/student/assignments/:id` task and submission
- `/browse` assignment library · `/assignments/:id` lesson reader
- `/library` reference library · `/document?path=...` resource reader
- `/agents` prompt preparation · `/tools` study tools

## Shared design system

The app uses the splash page's Solar Atlas palette and original stippled illustrations. [The design guide](./design-system.md) documents the shared components, style tokens, artwork, and verification.

Buttons, cards, dropdowns, headers, empty states, and status badges come from `src/components/AppUI.jsx`. Reusable styling and theme tokens live in `src/styles/design-system.css`; `src/index.css` handles the app shell and page layouts. The top bar holds only the workspace menu (cloud sync, school portal, settings, recovery tools, and view switching); the AI tutor opens from a tab docked to the right edge of the page, keeping the chat out of the navigation. Page content fills the workspace up to 2200px, leaving a small gutter for that tab. Grade choices, classroom defaults, assistant prompts, and catalog filters span K–12. Available instructional content varies by track; Grades 9–12 currently have draft subject plans rather than complete teaching units. See the [K–12 planning hub](../resources/k-12/README.md).

## Learning workshop

`/tools` has a shared tool chooser and one active workspace. Tool entries and practice progress remain in place when switching tools on this page, and the active tool is kept in the URL (`/tools?tool=flashcards`) so a tool can be linked or reloaded directly. On wide screens the workspace becomes a two-column workbench instead of a centered column: the calculator sets its keypad beside the answer and a reusable calculation history, fractions and conversions put the result card alongside their controls, math practice pairs the question with the answer field, and flashcards sit beside a live deck preview with topic counts. The chooser rail fills the column and carries short study-habit prompts. The focus timer supports 5–30 minute sessions and continues while other tools are selected; it stops when the page unmounts. The same timer is available inside assignments.

The calculator supports grouped arithmetic, decimals, display operators (×, ÷, −), and remainder (%), with a bounded arithmetic parser. Fractions show equal-part bars, reduced results, and worked explanations. Unit conversion covers length, mass, US volume, time, and temperature; [NIST conversion tables](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9) provide the reference. Math practice offers untimed addition, subtraction, multiplication, and exact division with hints and first-attempt scores.

Flashcards ship 21 built-in decks of 336 trivia-ready cards: language arts, math, life and physical science, earth and space, geography, U.S. civics, world history, world capitals, logic, sports, music, art, technology, animals, currency and money, car brands, car parts, road signs and driving, monuments, and pop culture. A mixed round draws one question from each deck, and the My cards deck holds learner-made recall or trivia cards. Learners can create up to 50 custom cards and download a text copy before leaving the page. Custom cards and practice scores are session-only. Scratchpad notes autosave per learner (or educator), retain the existing storage-conflict recovery, and remain part of classroom backups. Word and character counts update as learners write.

The tools were checked at 2560px, 1800px, 1440px, 1024px, 390px, and 320px: one active panel, no horizontal overflow, controls at least 44px tall, and no page-length empty panels at wide sizes. Browser checks covered calculator keyboard submission, history reuse, and zero division; fraction results and validation; unit swaps and temperature conversion; flashcard reveal/recall/custom creation and the trivia round; practice feedback; timer continuity and filled frame height while switching tools; and scratchpad persistence after reload. All 135 frontend tests and the production build passed.

## Directory

- `src/App.jsx` — routes, navigation, and app shell.
- `src/state/` — classroom schema, actions, persistence, and backup validation.
- `src/components/AssignmentFiles.jsx` — upload, draft removal, and download controls.
- `src/lib/fileStorage.js`, `classroomBackup.js`, and `attachmentMetadata.js` — local file persistence, file-inclusive backups, and attachment limits.
- `src/pages/` — dashboard, profiles, schedule, learning, feedback, reports, library, and settings.
- `src/components/` — shared UI, Markdown reading, and student tools.
- `src/styles/design-system.css` — shared theme tokens, controls, surfaces, and feedback styles.
- `src/styles/study-tools.css` — responsive toolkit layout and tool controls.
- `src/components/tools/LearningTools.jsx` — fractions, conversion, flashcards, and practice workspaces.
- `src/lib/studyMath.js` — arithmetic, fraction, conversion, and practice helpers, checked by `tests/studyMath.test.mjs`.
- `src/data/` — assistant metadata and curated indexes; generated assignment/resource catalogs are refreshed before dev/build.
- `scripts/prepare-content.mjs` — copies repository lessons and builds the generated catalogs.
- `scripts/import-learning-center.mjs` — reconciles private source schedules and prepares local profiles, content, and an import report.
- `scripts/local-learning-center.mjs` — Vite integration for local metadata and documents, with empty private catalogs during production builds.
- `scripts/upgrade-loop.mjs` and `upgrades/` — serial local upgrade queue and verification evidence.
- `public/agents/` — legacy assistant URLs that redirect to the honest in-app prompt workspace.

Generated `public/content/`, `src/data/catalog.generated.json`, `src/data/resources.generated.json`, `dist/`, and `node_modules/` are build and runtime files, omitted here.

## Serial upgrade loop

The queue records the finite local-app findings and their acceptance evidence. Only one worker implements an upgrade at a time. The script updates queue state and runs verification; it does not start an AI agent. A coordinator reads the next item and dispatches the single implementation worker through the available agent tools. Read-only audits may be parallel, but implementation stays serial. From `frontend/`, inspect the queue with `npm run upgrades -- status` and `npm run upgrades -- next`. The [upgrade loop guide](./upgrades/README.md) documents how to start, verify, and complete the current item without hard-coding a stale queue ID.

Verification runs frontend tests/build, repository validator tests, public-content validation, and `git diff --check`; completion is rejected if source changed after verification. Repeat for the next queue item. Once the queue is empty, do a fresh read-only audit and browser pass; add a new concrete finding as `U16` and continue, or record the final audit evidence.
