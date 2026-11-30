# Run a private learning center locally

The K–12 React app can combine the public OpenTutor library with a private learning-center snapshot. Family profiles, schedules, student work, imported resources, and generated PINs live under the ignored `.local/` directory. The public library and its generated content stay separate.

## Start the app

```bash
cd frontend
npm install
npm run dev
```

Open **http://127.0.0.1:5173/site/**. Use this same address and browser each time: `localhost` and `127.0.0.1` have separate browser storage. The server binds to this computer and remains running until stopped with Ctrl+C.

A fresh browser loads the imported learners and schedules automatically. If a classroom already exists, open **Classroom settings → Local learning-center import → Add missing learning-center content**. This adds missing entries without replacing profiles, PINs, submissions, drafts, notes, or feedback. Matching first names reuse existing IDs. A grade mismatch requires reviewing the profile first. Repeating the import skips task IDs already present.

**Schedule** and **Today** open to the current calendar week when it exists. Select **All** for earlier and later work, or **Optional enrichment** for the additional OpenTutor lessons. The dashboard shows upcoming dated tasks first. Student access uses each learner's PIN; the educator can view and print it under **Classroom settings → Learner profiles & access**.

## Prepare or refresh the import

Obtain an authorized snapshot of the private repository and unpack it outside the import output directory. The default source location is `.local/jfd-source/`. The importer requires `master-schedule.json` and each listed student's four-column `schedule.csv` (`Date,Study Area,Task,Status`).

```bash
cd frontend
npm run import:learning-center
# A different snapshot location can be supplied explicitly:
npm run import:learning-center -- --source /absolute/path/to/private-snapshot
```

The source repository is read only. Output goes to `.local/learning-center/`:

- `manifest.json`: profiles, merged schedules, imported assignment/resource indexes, and the import report.
- `content/`: original assignment, resource, student, asset, and teacher files, plus local link repairs.
- `classroom-backup.json`: a valid initial classroom backup, including private PINs.
- `import-report.json`: source counts, overlap counts, date ranges, link repairs, separated answer keys, and optional additions.

Refresh the snapshot deliberately; the app does not pull GitHub changes automatically. Restart Vite if necessary, then use the additive import button to add new tasks to an existing classroom. Existing tasks retain their edits and progress. The initial backup is the imported starting plan, not a backup of subsequent browser work.

## Schedule reconciliation and content coverage

The root master and individual schedules are reconciled as multisets. Entries with the same date, subject, task text, and resolved links merge; deliberate repeated activities remain. Dates, subjects, completion states, original row references, and replay source dates are retained. Individual schedules may extend beyond the root master and remain part of the import, including historical entries.

CSV rows marked `Submitted` become `In Progress` because schedule files do not contain a corresponding app submission. Their original status remains in source metadata. The original student files are retained in the private content copy for reference; the importer does not fabricate submission text or grades.

Current grade tracks are inferred from the latest master rows. Their Markdown documents become searchable learner guides, with assignment and quiz files also in the assignment library. All shared assignment briefs and resource guides are included. Linked older-grade files remain available for historical work. Images, PDFs, HTML interactives, styles, and scripts are copied with their source directories so their relative dependencies remain available.

The importer fixes a relative link only when its intended file is identifiable. It creates Markdown indexes for linked directories, reconstructs a missing countries SQL download from the source CSV, and moves embedded parent answer keys into `answers/` documents. Learner view hides those keys using the app's existing educator-document rule. These workspace views are organizational controls, not secure accounts.

The optional additions are the new OpenTutor lesson and quiz pairs in each learner's current grade track. They have no due dates and are grouped under **Optional enrichment**, so the source plan stays intact. Use `--no-enrichment` when preparing an import that should omit these additions.

## Back up your work

Use **Classroom settings → Download classroom backup** after learning or grading. Browser storage contains the evolving classroom; clearing it removes saved progress. Keep `.local/learning-center/` as well, since classroom backups include saved answers and uploaded assignment files, but do not embed the imported curriculum documents. Backups include PINs.

## Build behavior

`npm run build` uses the public OpenTutor library. Private profiles, catalogs, resource indexes, and imported content are excluded from `dist/`, and `npm run preview` does not serve the private snapshot. To use the family import, run the development server above. The server rejects network-wide binding while private import files are present.

Validation covers date handling, source reconciliation, repeated activities, link encoding, stable IDs/PINs, answer-key separation, additive import, preservation of saved work, and exclusion of private metadata from builds.

## Assignment uploads and studying ahead

Open an assignment in student view and use **Upload assignment files**, or drag files into the upload area. Photos, documents, code, and other work are stored in IndexedDB in this browser. Turn in a written answer, files, or both. Limits are 10 MB per file, 8 files per assignment turn, and 100 MB for the classroom. A failed upload keeps existing work and shows an error.

Each turn retains its file list. Removing a file from the current draft keeps it in earlier submissions. Teachers can download submitted files from **Grading** or the task’s revision history. Uploaded content is downloaded rather than executed inside the app.

Use **Today → Study ahead** to browse the signed-in learner’s grade. Open a lesson, choose a date in the current or a future week, and select **Add to my week**. The plan groups it into the Monday-starting week, and the lesson is available immediately. Students add work to their own profiles. The same assignment cannot be added twice to one week; a different week permits another practice attempt.

**Classroom settings → Download classroom backup** embeds all referenced assignment files, including revision history. Restore checks file sizes and hashes before replacing classroom records. Older backups without attachments still work. Keep a recent backup before clearing browser storage or moving to another browser. Backup restores may be up to 150 MB. Uploaded files stay on this computer; there is no automatic cross-device sync.
