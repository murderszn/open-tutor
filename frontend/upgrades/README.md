# Serial app upgrade loop

The [queue](queue.json) records concrete findings, acceptance criteria, worker assignments, status, verification, and completion evidence. Read-only audits may run in parallel; exactly one worker implements an upgrade at a time. A coordinator reads the next item and dispatches that worker through the available agent tools. This repository script only manages queue state and verification; it does not launch an AI agent.

## Execution

From `frontend/`:

```bash
npm run upgrades -- status
npm run upgrades -- next
npm run upgrades -- start U09
# Dispatch the one assigned Luna worker through the agent tools and wait for its report.
npm run upgrades -- verify U09
# Check every acceptance criterion, including any browser interaction.
npm run upgrades -- complete U09 "Specific test and browser evidence"
```

Replace `U09` with the first unfinished ID reported by `next`. Repeat `next → start → implement → verify → complete` serially. Verification runs frontend regression tests, the production build, repository validator tests, public-content validation, and whitespace checks. Completion requires a passing verification of the current source fingerprint and recorded acceptance evidence. Failures remain on the current item; fix and verify again before advancing. Never skip a failed upgrade to claim completion.

Classroom writes compare the localStorage string to the snapshot this tab last loaded before writing. Storage events refresh clean open editors when another tab saves. If an editor has unsaved text, the app preserves it beside the latest saved version and offers retry-over-latest or discard; navigation and leaving a view guard preserved text. The `getItem` and `setItem` steps are still separate, so two truly simultaneous writes can race.

After the queue is empty, ask the team for a fresh read-only audit and run an end-to-end browser pass. Append newly discovered concrete defects with `npm run upgrades -- add U17 "Finding and acceptance criteria"`, then repeat the loop. When no in-scope findings remain, record `npm run upgrades -- audit "Audit and browser evidence"`. This is a finite local-app pass: a fresh wish list is a new backlog, not an infinite completion condition.

## Boundaries

Preserve the existing classroom and local source changes. Use isolated browser test data. Do not publish, push, add real learner information, or invent credentials. Secure accounts, cross-device sync, cloud file/photo sharing, and connected AI require an authenticated backend, access controls, storage/provider configuration, protected credentials, and operating-cost decisions. They belong to the separately recorded infrastructure backlog.
