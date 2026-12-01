# Cloudflare hosting

The splash and classroom app deploy together to Cloudflare Pages. The splash lives at `/`; the React app lives at `/app/`, using hash routes such as `/app/#/browse`. The email gate redirects to `/app/` after a successful Web3Forms submission.

- [Splash: open-tutor.pages.dev](https://open-tutor.pages.dev/)
- [App: open-tutor.pages.dev/app/](https://open-tutor.pages.dev/app/)

The Cloudflare Pages project is `open-tutor`. `opentutor.pages.dev` was unavailable, and Workers URLs require both a worker and account subdomain, so the hyphenated Pages name avoids generated suffixes.

## Build and deploy

Install app dependencies with `npm ci --prefix frontend`. Install hosting tools with `npm ci --prefix scripts/cloudflare`.

From the repository root:

```sh
npm run build --prefix scripts/cloudflare
npm run preview --prefix scripts/cloudflare
npm run deploy --prefix scripts/cloudflare
```

Preview at `http://127.0.0.1:8014/`. Wrangler uses your locally authenticated Cloudflare account; authenticate with `npx wrangler login` from this directory if needed. The project name and build directory live in [wrangler.jsonc](wrangler.jsonc).

[build.mjs](build.mjs) builds the app with `/app/` asset URLs and combines it with the static splash in the ignored `.cloudflare/public/` directory. Only splash assets and the production app output are uploaded. Public lesson and reference files come from `assignments/`, `curriculum/`, and `resources/`. The app's production build excludes private learning-center metadata and local student records.

The [D1 backend foundation](backend.md) connects the database named in [wrangler.jsonc](wrangler.jsonc) through Pages Functions. Check the live connection at [/api/health](https://open-tutor.pages.dev/api/health). Apply migrations from the repository root with `npm run db:migrate:local --prefix scripts/cloudflare` for development and `npm run db:migrate:remote --prefix scripts/cloudflare` for production. Backend checks run with `npm test --prefix scripts/cloudflare`.

Set `JWT_SECRET` as a Pages secret for educator accounts. To test accounts locally, set a development secret in `scripts/cloudflare/.dev.vars`. Hosted classrooms sync schedules and progress to D1. The classroom materials endpoint serves private readings to the school owner and devices joined with the school code. The splash email form collects app-access requests through Web3Forms, and educators create their accounts in the app.

The generated root `404.html` prevents Pages from treating missing content files as the splash page. Legacy `/site/` splash links redirect to `/`. Keep [app-access-config.js](../../site/app-access-config.js) set to the public form key and the absolute live app URL `https://open-tutor.pages.dev/app/`.
