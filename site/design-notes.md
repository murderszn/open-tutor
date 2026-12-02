# Solar Atlas

Solar Atlas pairs neon lime (`#b2f522`), white (`#ffffff`), cobalt (`#2146e0`), near-black ink (`#090d18`), and cool gray (`#f3f4f6`). Lime replaces fuchsia at the user's request. Cobalt is slightly deeper to improve text contrast. The sections retain the existing light/dark alternation and consistent heading, chapter label, spacing, and next-section links.

The opening preserves the centered three-line Geist question and white underline. Vertical OpenTutor lettering reads top to bottom on the right with the circled OT mark. Three monochrome SVG microdiagrams illustrate thinking, equal pieces, and saved revisions. These graphics are decorative, contain no progress metrics, and stay aligned with the headline. The duplicate navigation below the hero is removed; chapter links appear contextually in the story; the header has one row with the home wordmark and app action. The crosshair and play/pause control remain removed.

A ResizeObserver measures header height, welcome text, and microdiagrams to fit the opening to the viewport. Narrow screens retain horizontally scrolling header links without widening the page. Short screens may scroll to preserve readable text.

## Print and illustration system

The quality-88 WebP academy panorama covers the hero at 11% opacity (8% on phones). The visually compared WebP delivery copy is about 743 KB, and the original PNG is retained. Artwork stays sharp without blur or parallax.

The tutor chapter opens with an engraving of a learner and the OpenTutor owl. Parent Oversight uses a stippled atlas crop. The Record folder map links the canonical `curriculum/` tree and highlights the folders relevant to each example.

Illustrated chapters open with edge-to-edge art that covers at least one viewport. A gradient behind each title preserves contrast, and the body of the chapter uses the centered reading width. The Story places its title above the campus avenue, and the night illustrations use light lettering. Portrait crops keep the subject near the center of the available frame.

The hero panorama stays still. The line graph traces a thought, the fraction bar fills three cells, and the branch endpoints pulse in sequence. The diagrams replay every five seconds and stay still when reduced motion is enabled.

## Classroom showcase

Three short buttons select Understand an idea, Plan the work, or Review an explanation. Each example pairs a learner/tutor exchange with something concrete: a sixths model, a sample work plan, or two drafts. The explanation and parent review point are shown alongside the conversation. These are explicitly illustrative examples, never claims about live schedules, completed assignments, or weather. Switching uses ordinary keyboard-accessible buttons with pressed state, panel associations, and a short live announcement. The default fractions example remains complete without JavaScript.

Phone layouts stack the conversation and its work illustration, stack the comparison points, and preserve at least 44px tap targets. Decorative graphics have empty alternative text or are hidden from assistive technology; the fraction model has a textual description. The original 33 PNG micrographics supply aligned chapter labels, links, and learning steps. The circled OT mark remains the logo in the header, vertical lettering, manifesto link, and closing invitation.

## Readability and shorter sections

Body copy uses 17–18px type; navigation and actions use 16px, and small labels and notes have a 14px minimum. The layout uses open columns, spacing, short line lengths, and thin rules instead of cream or white containers. Reading copy inherits the chapter's ink: dark on lime and white, light on cobalt and near-black. The original large type and shorter first read remain. White text over cobalt retains at least 5.66:1 even beneath the brightest 8% white artwork; ink over lime retains at least 9.78:1 beneath 18% black artwork.

Evolution follows the convergence illustration with three short comparisons. The library follows its four illustrated stages with four groups of grade links. Three featured resources stay visible, with the larger collection in a native disclosure. Getting Started follows the desk illustration with an ordered list and Open app action. Both the comparisons and setup steps stack on smaller screens.

Checked the containerless layouts at 320px, 360px, 768px, and 1440px. No page overflow or reading text below the 14px floor was found. Native disclosures work by keyboard, all source-file links resolve to existing repository paths, and the automated WCAG scan reported no violations. The scan cannot fully assess artwork-backed contrast, so the palette and maximum artwork opacity were checked separately.

## Repository showcase

Section 04 explains organization through a shared folder map and three audience views: For you, For students, and For agents. The map uses real links to the README, student workspaces, canonical curriculum hubs, assignments, resources, and teacher prompts. Selecting a view highlights the folders used in that example and shows a short route through the work. The parent view emphasizes planning and review, the student view finding an adult-selected grade lesson and saving attempts, and the agent view sharing instructions, references, and the current draft.

The showcase reuses section 03's open columns, rules, typography, and accessible example buttons. On the dark chapter, the selected button, relevant folder names, thin folder-edge marks, and route headings use lime. Folder descriptions retain light text. It keeps a complete parent view and readable folder links without JavaScript. The copy explains commits as saved versions and describes agents working from files you provide, without implying automatic access or guaranteed outcomes.

## Parent oversight showcase

The [Parent FAQ](faq.html) pairs a learner review example with expandable questions. The homepage footer and Getting Started section link to it. Lime headings, numbers, and a quote rule establish the review’s hierarchy. The learner's fractions explanation connects to section 03, followed by three parent prompts: hear the reasoning, try another problem, and choose the next step. Native disclosures cover classroom responsibility, account age, inspection, tool access, privacy, understanding, and curriculum scope. The first answer is open by default; disclosures work with the keyboard and without JavaScript. A source link gives parents a concrete way to inspect Vibe. The closing line encourages one assignment and one check-in.

The example shares the showcase headings, fine rules, and lime accents used in sections 03 and 04. It stacks at the existing tablet breakpoint and retains the chapter's current artwork and heading alignment. No new animation or JavaScript is needed for the disclosures.

## Setup link audit

Checked the ten setup destinations on 2026-10-01. The existing links resolved, but some redirected; those now use their destination URLs. The install step previously linked to the curriculum repo and now correctly points to the [Vibe tutor repository](https://github.com/murderszn/vibe). GitHub account creation uses the [current account-management guide](https://docs.github.com/en/account-and-profile/how-tos/account-management/creating-an-account-on-github). Discord references use its [OAuth2](https://docs.discord.com/developers/topics/oauth2) and [permissions](https://docs.discord.com/developers/topics/permissions) docs. The older Codex URL redirected to the [official cloud documentation](https://learn.chatgpt.com/docs/cloud), which is now linked directly.

## Artwork provenance

### Tutor engraving

[Tutor illustration](assets/tutor-owl-engraving.webp)

Generated with the built-in image tool using the [owl sprite](../frontend/public/assets/tutor-owl-idle.webp) for the character and the [academy panorama](assets/academy-of-knowledge-stipple.webp) for the setting and ink style.

> Create one wide landscape editorial illustration for OpenTutor’s AI tutor introduction. Reference image 1 defines the owl character; keep its distinctive ear tufts, large rounded eye patches, scalloped breast, small beak, and lime V-shaped forehead mark clearly recognizable. Reference image 2 defines the visual style and the academy setting. Redraw the owl in crisp black ink stippling and fine engraving on nearly white paper, with a restrained #b2f522 accent on the forehead mark. Show an intimate tutoring scene inside the academy: the owl is perched on the edge of a wooden study table beside a young learner working through an unlabeled fraction sketch in an open notebook. The owl is a small attentive companion, clearly visible, and looks toward the learner and their work. Put the learner on the left and the owl just right of center in a single coherent scene with realistic contact shadows built from dots. Suggest a quiet library or observatory alcove with an understated arched window and a few shelves, keeping the figures and notebook legible at small sizes. Match the engraved linework and textured dot density of the existing academy engraving. Wide 16:9-feeling horizontal framing, with all focal elements inside the central 80% for cropping. Leave paper-white highlights. No typography, captions, letters, figures, brand names, external borders, 3D rendering, floating stickers, or smooth gradients.

### Night illustrations

The three night illustrations use pale stippled ink, lime accents, and a midnight background. They were generated with the built-in image generation tool and saved as quality-88 WebP files. The page loads them lazily and keeps essential labels, directions, and links in HTML.

### Evolution at night

[Evolution illustration](assets/evolution-night.webp)

> Use case: infographic-diagram. Wide 3:2 editorial night illustration for OpenTutor, a visual explanation of three disconnected homeschool tools becoming one local classroom studio. Exact composition: Three separate, well-spaced objects vertically stacked on the left side: a stack of file folders with a branching line mark; a small weekly calendar paired with a notification bubble; two disconnected chat balloons. Three thin precise luminous lime routes, one emerging from each left object, unmistakably converge at a single junction and feed a single open laptop on the right. Inside the large laptop screen a minimal integrated workspace with three easily understood tiny graphical panels showing a notebook page, a weekly grid and two speech bubbles, all glyphs only. The three sources and one shared endpoint must be instantly legible even at thumbnail size. Art direction: dark midnight blue-black (#090d18) paper, white / pale sky-blue hand-engraved stipple and halftone like an antique scientific atlas remade as modern screenprint, vivid lime (#b2f522) reserved for the three routes and a few tiny accents. Clean generous negative space, believable objects, quiet editorial sophistication, high contrast. Full bleed background, generous outer margin around objects, complete left-to-right graphic fully in frame. Make a single composed illustration with no words, letters, numerals, watermark, caption, or decorative frame. Avoid glowing neon tubes, gradients behind objects, generic glassmorphism and busy wallpaper.

### Curriculum at night

[Curriculum illustration](assets/curriculum-night.webp)

> Use case: scientific-educational illustration. A wide 3:2 landscape illustration for the OpenTutor curriculum section, designed to be used as a wide horizontal crop through its middle. A night-time engraved atlas of four stages of growing independence in one continuous strip, four equally spaced vignettes across its width, all important objects and activity inside the middle 40 percent vertically. At far left an alphabet-free picture book, counting blocks and a young seedling. At left-center a magnifying glass, leaf specimen and a fraction drawing formed only of shapes. At right-center a compass, ruler, evidence notebook and small model of orbital rings. At far right a telescope beside neatly stacked notebooks and a geometric solids model. Use a thin lime landscape contour / subtle linear route to link the four stages from left to right. Distinct large silhouettes, tactile engraved white and pale blue stipple on flat midnight navy paper (#090d18), with selective acid lime (#b2f522) accents. Midnight academy printmaking meets modern editorial design, in the style of a finely stippled but legible scientific textbook. Background mostly dark with just a few finely placed stars. Keep equally weighted vignettes within the middle horizontal band and clear of the edges, the upper and lower fifths mostly quiet midnight space. No typography, labels, letters, numbers, watermark, or outer border.

### Setup at night

[Setup illustration](assets/setup-night.webp)

> Use case: productivity-visual. A wide 3:2 OpenTutor night illustration, midnight study desk seen from directly overhead, a visual guide to starting a family classroom. Three specific objects are the composition: an open laptop in the upper left with a simple schematic school portal and a tiny checkmark, two small portrait profile cards at mid-right with a simple face silhouette and a single row of exactly four plain round PIN dots on the main card, and a paper weekly planner with a few checkboxes and a pencil in the foreground. Let the objects form an easy diagonal from the laptop to learner cards to planner. Clean sparse composition, distinct recognizable objects, physically realistic arrangement. White and pale periwinkle stippled ink like a contemporary scientific atlas on uniform dark midnight navy paper (#090d18), touches of acid lime (#b2f522) on the checkmarks, a very subtle contrast of cobalt (#2146e0) thin lines. Generous margins and negative space, focus on objects, quiet midnight workbench, absolutely no text, letters, digits, watermark, frame, or invented logo. No thick gradients, no energy effects.

### Earlier artwork

The [academy of knowledge stipple panorama](assets/academy-of-knowledge-stipple.png) was generated on 2026-10-01 with the built-in image generation tool as a standalone black-on-white illustration. The site uses a quality-88 WebP delivery copy at [academy-of-knowledge-stipple.webp](assets/academy-of-knowledge-stipple.webp), reducing its size from 2.7 MB lossless to about 743 KB. Full-frame and detailed-crop comparisons found no obvious loss of stipple or line detail at normal display size. It connects chemistry, botany, biology, medicine, stocks, economics, calculus, astronomy, and art in one detailed scene. Its [final generation prompt](assets/academy-of-knowledge-stipple-prompt.md) is preserved alongside the source asset.

Generated and recolored with the built-in image generation tool, then encoded as WebP for the static site. The final artwork is stored in this repository:

- [Solar stipple atlas](assets/solar-stipple-atlas.webp): the primary illustration, with genuine transparency.
- [Solar learning atlas](assets/solar-learning-atlas.webp): the earlier color illustration, retained for social sharing.
- [Archived world map](assets/footer-world-map.webp): the user-supplied antique map, cleaned with the built-in image tool and encoded as WebP with its alpha preserved. It is no longer displayed in the splash or app.
- [Solar learning city](assets/solar-learning-city.webp): transparent campus panorama reused along chapter bottoms to connect the full page visually.

### Historical footer map cleanup prompt

> Use case: background-extraction.
> Input image: edit target, the supplied oval antique world map. Asset type: transparent website footer illustration.
> Change ONLY background transparency. Remove the baked-in gray-and-white checkerboard outside the oval AND all white paper/white fills inside the oval, inside continents, ocean, compass, ships, and ribbon. Keep only the original black engraved lines, black stipple dots, and existing dark lettering as ink on genuine transparent alpha. Transparent spaces between every line and dot must reveal the underlying website background. Preserve the original oval proportions, map arrangement, double outline, compass rose, ships, ribbon, existing lettering, numbered border and fine details as closely as possible. Keep the whole oval centered with a small transparent margin all around; do not crop or change perspective. Do not redraw, reinterpret, add elements, fix text, or restyle the map. No white or gray opaque regions, no checkerboard baked into output, no paper texture or new background. Output the cleaned original map in black ink on true transparency.

### Earlier footer panorama prompt (no longer used)

> Use case: stylized-concept.
> Asset type: original transparent panoramic footer illustration for OpenTutor's Solar Atlas educational manifesto website, not a website mockup.
> Primary request: a bold, attractive centered panorama of an imagined learning city, combining the perspective and architectural richness of a vintage city-street engraving with school and cartography motifs. A broad pedestrian avenue leads to a central vanishing point; substantial libraries and classroom buildings frame both sides, one elegant observatory dome and a slender academic tower rise above the skyline. Sparse topographic contour curves are integrated into the paving and distant terrain, not floating icons.
> Style/medium: strictly ONE-COLOR BLACK ink stippling, thousands of crisp individual dots, stochastic halftone and fine architectural etched lines. Detailed yet composed; deep shadows built from dense dots and highlights from transparent gaps. Match the stark scientific/cartographic pointillist language of the site's existing stippled globe.
> Composition/framing: ultra-wide panoramic landscape, approximately 3:1 aspect ratio, centered and visually balanced but not mechanically mirrored. Buildings form a graceful skyline lower at the center and taller toward the sides, with a clear central street and depth. Ground reaches the bottom canvas edge, panorama spreads across the full width. Only a small amount of genuinely transparent empty sky above the rooftops. This will sit underneath footer links, not behind them.
> Constraints: actual transparent alpha background and transparent gaps between ink dots; black ink only, no opaque white regions, no paper or sky fill, no background plate, no gradient, no checkerboard baked in, no color, no drop shadows, no isolated floating micrographics, no people, no cars, no words, no numbers, no labels, no logo, no watermark. Output only the illustration.

### Final stipple atlas prompt

> Use case: stylized-concept. Asset type: an original black ink stippled cartographic illustration on a genuinely transparent background, for a bold experimental educational manifesto website. Wide landscape composition. Subject: an imaginary open learning atlas drawn as an exploded abstract terrain globe, with large elliptical orbital arcs, drafted map grid fragments, topographic contour loops, some triangular ruler geometry, little compass crosses, plus signs, tiny dots and dashed route trails. Visual style: stark one-color BLACK ink only, pointillist stippling and coarse stochastic halftone, technical scientific diagram meets 1990s experimental print poster. Thousands of distinct little black dots form irregular dense terrain islands and airy fading regions through dot density only. Emphasize a very large asymmetrical stippled sphere/terrain mass on the right, a winding contour island on the left, and open transparent space in the middle. Some lines cropped at canvas edge. Crisp high contrast print graphics. No smooth gradient fills, no colorful fills, no gray background, no paper background, no checkerboard background, no shadows, no 3D render, no words, no numbers, no letters, no logo, no watermark. Maintain actual transparent alpha between the black marks. This is the artwork, not a website mockup.

### Final learning atlas prompt

> Use case: style-transfer. Edit target: the supplied abstract learning atlas artwork. Change ONLY its color palette to the Solar Atlas palette: replace all fuchsia/pink with vivid orange #ff8a3d; replace turquoise/teal with saturated cornflower blue #7597ef and pale periwinkle #b4c8ff; replace the dark plum sea/background with deep blue navy #172653; keep yellow fields bright solar yellow #ffe353; make cream warm paper #fff8ea. Preserve exactly the organic islands, fine topographic contours, cartography micrographics, geometry, grid lines, tiny dotted paths, risograph texture, composition, crop and dimensions. No other changes, no words, no labels, no watermark. Return the actual recolored artwork.

## October 2026 responsive polish

The header now has one row containing the home wordmark and Open app action. The splash has no separate informational pages, so its chapter menu and repeated footer chapter list are removed. The footer keeps project destinations and app access. Contextual next-section links remain in the story.

The existing palette, Geist typography, illustrations, and chapter order remain. Section headings and introductions share a left edge; the tutor, workspace, and oversight examples use equal columns on desktop. Example selectors have equal tap areas and explicit selected states, without sequence numbers. Comparison callouts and grade links align across columns. Body-sized comparison text replaces small callout text, and the setup sequence no longer repeats its numbers in headings.

On phones, the atlas headline uses the whole width, its story link moves below it, and headings wrap naturally. Grade links become full-width rows, selectors stack, and the footer fits its content. Responsive checks cover widths from 320px to 1920px, including tablet and short laptop viewports.

## Maintenance

`manifesto.css` owns the palette, typography, artwork placement, and responsive sizing. The original icon files are in `assets/micro/`. `manifesto.js` handles opening-height measurement, illustrative example selection, and address copying. The static exchange and hero artwork remain visible with JavaScript disabled. Reduced motion and keyboard focus are supported. Earlier generated color artwork and its original prompts are retained below as historical provenance, not as the current UI palette.

## K–12 scope

The four groups link to all thirteen grade hubs. On desktop each group sits under its corresponding part of the panorama. At smaller widths the groups wrap to two columns and then one. High school course plans and teaching materials are in development. See the [K–12 curriculum index](../curriculum/README.md).
