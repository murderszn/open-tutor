# D1 backend foundation

Cloudflare D1 database `opentutor` is bound to the `open-tutor` Pages project as `DB`. Pages Functions access it through `context.env.DB`; no database credentials belong in frontend code. The database ID in [wrangler.jsonc](wrangler.jsonc) is a resource identifier, not a secret.

- [Live database health](https://open-tutor.pages.dev/api/health)
- [Database in Cloudflare](https://dash.cloudflare.com/50757702d22b61e335a75483c1d5b325/workers/d1/databases/e98c35ce-b74b-41e7-8af3-5ab0c3d3d755)
- [Initial migration](migrations/0001_classroom_foundation.sql)
- [Health function](functions/api/health.js)

The health endpoint checks the database connection and applied schema. It returns `200` with `{"status":"ok","database":"connected","schemaVersion":1}`, or a generic `503` if the binding or schema is unavailable. Only `GET` and `HEAD` are accepted. Responses use `Cache-Control: no-store` and contain no classroom records.

## Starter data model

| Table | Purpose |
| --- | --- |
| `accounts` | A future verified authentication subject; no passwords or local learner PINs |
| `classrooms` | Ownership, title, and JSON settings |
| `learners` | Classroom-scoped nicknames, grade, and preferences |
| `tasks` | Assigned lessons, status, content path, and flexible JSON details |
| `submissions` | Submission turns, written work, attachment metadata, and review |
| `backend_metadata` | Applied schema version for readiness checks |

Foreign keys keep tasks and submissions in their learner's classroom. Owner, learner, and task indexes support common access patterns. JSON fields allow optional settings and task details without storing the whole classroom as an unstructured document. Application tables start empty; deployment does not upload local classroom records.

The browser app still uses localStorage and IndexedDB. This foundation does not implement cloud accounts or synchronization. Web3Forms records access requests and redirects to the app; it is not an identity provider. The app's local educator view and four-digit learner PINs are not backend authorization.

## Local development and migrations

From the repository root:

```sh
npm test --prefix scripts/cloudflare
npm run db:migrate:local --prefix scripts/cloudflare
npm run build --prefix scripts/cloudflare
npm run preview --prefix scripts/cloudflare
```

The preview uses a separate local D1 database and persists it under ignored `.wrangler/` state. Open `http://127.0.0.1:8014/api/health` to check the binding. Apply new migrations to production deliberately, before deploying functions that require them:

```sh
npm run db:migrate:remote --prefix scripts/cloudflare
npm run deploy --prefix scripts/cloudflare
```

Add changes as new numbered SQL migrations; do not edit applied migrations. Wrangler tracks applied migrations in `d1_migrations`. The combined build routes `/api/*` through Functions and serves the splash, app, and lesson assets statically.

## Connecting classroom data next

1. Add educator sign-in with a verified server session, and map that identity to `accounts.auth_subject`.
2. Add classroom APIs that check ownership or membership on every read and write. Validate incoming records, use bound SQL parameters, and never trust a browser-supplied owner ID or local PIN.
3. Add opt-in import and synchronization with conflict handling. Exclude local sessions and PINs; preserve existing browser work and downloadable backups.
4. Add private object storage and authorized downloads for uploads. D1 holds attachment metadata; file bytes remain in IndexedDB until cloud file storage is added.

The current API exposes only readiness. Student records, write endpoints, and uploads become available after these access controls are implemented.

## Why D1

Classrooms, learners, assignments, and submission history have clear relationships, so SQL is a useful fit. D1 connects directly to our existing Cloudflare deployment without running another database server or maintaining an Atlas connection. MongoDB remains an option if document-oriented requirements later make it preferable.

Cloudflare provides a [D1 free allowance](https://developers.cloudflare.com/d1/platform/pricing/) and documents [Pages database bindings](https://developers.cloudflare.com/pages/functions/bindings/#d1-databases). This setup does not upgrade the account or purchase a paid plan.
