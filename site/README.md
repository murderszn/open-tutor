# OpenTutor manifesto

The public OpenTutor manifesto and Parent FAQ share cool white and blue-gray surfaces, near-black ink, cobalt accents, and lime primary actions. A centered Geist question leads the hero, framed by vertical OpenTutor lettering and three monochrome microdiagrams. The academy panorama is quieter behind the headline and resolves toward the outer edges and lower hero. The header keeps the home wordmark and Open app action in one row. Navigation is reserved for separate destinations; section links stay within the story where they provide a next step.

A stippled academy panorama supplies focused subject illustrations. Chapter backgrounds use different subjects and restrained crops, anchored to the centered reading width; the panorama does not fill long sections on phones. The transparent campus panorama anchors the Manifesto near its lower edge. The hero uses a static academy panorama. Its three inline diagrams animate briefly and honor reduced motion. The tutor showcase pairs three illustrative conversations with a fraction model, a work plan, or a revised explanation. The following repo showcase maps the same classroom folders to parent, student, and agent workflows. Parent oversight pairs a sample learner check-in with expandable questions about accounts, age rules, privacy, and review.

There is one palette and no theme switcher. This is a static site with no build step.

Evolution shows how three tools became one workspace. The teaching library pairs a panoramic night illustration with links to all thirteen grade hubs, grouped into four stages. Getting Started pairs an illustrated study desk with three setup steps and an expandable example school-day schedule. Readers can also expand the tutor examples, workspace walkthrough, or donation details. The Parent FAQ puts questions first and keeps the learner check-in alongside them. Disclosures work without JavaScript.

## Local preview

From this folder, run `python3 -m http.server 8000` and open `http://localhost:8000/`.

There is no dependency installation or build step. Publish the whole folder, including `index.html`, `faq.html`, `manifesto.css`, `manifesto.js`, `app-access-config.js`, `app-access.js`, and `assets/`. The homepage footer links to the [Parent FAQ](faq.html).

## App access

Header, hero, and footer **Open app** buttons open an email dialog. Set `accessKey` (the public Web3Forms form key) and `appUrl` (the deployed classroom URL) in [app-access-config.js](app-access-config.js) before publishing. Empty settings keep the gate closed and show “App access is coming soon.”

[app-access.js](app-access.js) submits the adult's email using the [Web3Forms browser API](https://docs.web3forms.com/how-to-guides/html-and-javascript) and redirects only when the response is successful. Invalid emails, failed requests, and timeouts stay in the dialog for retry. Closing the dialog cancels a pending request. Email addresses are not stored in browser storage or appended to the app URL. A hidden `botcheck` field discourages automated submissions.

This is an email capture gate on the splash page. The app URL remains publicly reachable; restricting direct app access requires authentication on the app itself.

## Cloudflare hosting

The splash is hosted at [open-tutor.pages.dev](https://open-tutor.pages.dev/); the classroom app is at [open-tutor.pages.dev/app/](https://open-tutor.pages.dev/app/). Both deploy together to the `open-tutor` Cloudflare Pages project. The email gate uses the configured Web3Forms key and redirects to the absolute live URL `https://open-tutor.pages.dev/app/` after successful submission, including when the form is viewed from a preview URL. Redirects happen in the JavaScript success handler; a Web3Forms `redirect` field is intentionally omitted from the AJAX request, following its [redirection guidance](https://docs.web3forms.com/getting-started/customizations/redirection).

## Legacy Vercel deployment

The earlier splash-only deployment is [discord-vibe-bot.vercel.app](https://discord-vibe-bot.vercel.app/), using the existing `discord-vibe-bot` Vercel project. Its Git source is `murderszn/open-tutor`, production branch `main`, with Root Directory set to `site`. That project does not include the classroom app; use the combined Cloudflare deployment above.

The local `vercel.json` selects Other, disables build/install commands, and serves this folder. Legacy `/site` and `/site/` links redirect to the homepage; `/site/<asset>` links redirect to their corresponding root asset paths.

Keep project domains and runtime settings in Vercel. This folder does not contain the Discord bot runtime or alter the existing curriculum and teacher dashboards.

Geist and Geist Mono load from Google Fonts, with system fallbacks. Instrument Serif is bundled for itinerary numerals in `assets/instrument-serif.ttf`; its SIL Open Font License is in `assets/instrument-serif-license.txt`.

## Design assets

- [Evolution at night](assets/evolution-night.webp) traces files, schedules, and chats into one studio.
- [Curriculum at night](assets/curriculum-night.webp) illustrates four stages of study from early learning through high school.
- [Setup at night](assets/setup-night.webp) shows the classroom portal, learner badges, and a weekly planner.
- [Academy of knowledge stipple panorama](assets/academy-of-knowledge-stipple.webp): quality-88 WebP delivery copy of the detailed black-on-white scene connecting school subjects (about 743 KB, down from 2.7 MB lossless); full-frame and detailed crops were visually compared with the retained original PNG. The [source PNG](assets/academy-of-knowledge-stipple.png) and [final generation prompt](assets/academy-of-knowledge-stipple-prompt.md) remain alongside it.
- [Solar stipple atlas](assets/solar-stipple-atlas.webp) shows transparent ink contours behind The Record and scales to fit the section.
- [Solar learning city](assets/solar-learning-city.webp) supplies the transparent engraved campus panorama in the Manifesto.
- [Solar learning atlas](assets/solar-learning-atlas.webp): the earlier orange/yellow social sharing image, retained as a historical asset.
- [Archived world map](assets/footer-world-map.webp): the supplied antique oval map, retained for provenance. It is no longer displayed in the splash or app.
- `assets/micro/`: the original 33 PNG marks, reused at different scales and rotations. Decorative instances have empty alternative text.
- [Platform marks](assets/brands/README.md) appear in the “In the Open” tools strip and footer.
- [Site favicon](assets/favicon.svg): the circled OT mark on lime, matching the page identity.
- [Artwork prompts and design notes](design-notes.md): generation provenance and maintenance guidance.

## K–12 scope

The four grade groups run across the atlas on desktop and wrap to two columns or one column on smaller screens. Coverage varies by grade. High school links lead to the Grade 9–12 hubs for developing course plans and teaching materials. See the [K–12 curriculum index](../curriculum/README.md).
