# OpenTutor design system

The app shares the splash page's Solar Atlas visual identity: lime, cobalt, ink, white, cool gray, and detailed stippled artwork.

## Shared building blocks

Use [AppUI.jsx](./src/components/AppUI.jsx) for new pages and actions. Shared styles and tokens live in [design-system.css](./src/styles/design-system.css). Keep route layouts in [index.css](./src/index.css).

| Component | Use |
| --- | --- |
| `PageHeader` | Eyebrow, page title, description, learner selector or page actions, and quiet decorative artwork |
| `Button` | `primary`, `secondary`, `dark`, `ghost`, or `danger` actions |
| `Card` | Shared surface and padding; `as` selects the native element, including `form` |
| `Select` | Native dropdown with a styled trigger, truncated selected text, and the complete option label in the menu |
| `EmptyState` | A welcoming explanation and one optional next action |
| `Stat` / `Status` | Saved-work metrics and text-labeled task states |
| `BrandArt` / `BrandMark` | Original splash illustrations and small decorative marks |

```jsx
<PageHeader eyebrow="Teaching / Plan" title="Weekly schedule" />
<Card as="form" onSubmit={save}>
  <label>Learning focus<input required /></label>
  <label>Week<Select name="week" defaultValue="Week 1"><option>Week 1</option><option>Week 2</option></Select></label>
  <Button type="submit">Save plan</Button>
  <Button type="button" variant="secondary" onClick={cancel}>Cancel</Button>
</Card>
<Button to="/browse" variant="dark">Choose a lesson →</Button>
```

`Button` renders a native button, a router link when `to` is provided, or an anchor when `href` is provided. Set `type="button"` for non-submit actions inside forms. Disabled states apply to native buttons. Keep visible labels and associated form labels.

`Select` forwards native values, change handlers, labels, IDs, names, validation, and disabled options. Use it for learner, grade, subject, week, status, and review fields. Its first button and `selectedcontent` element support CSS-customized native pickers; browsers without that capability retain a native menu with the shared closed-field styling. The implementation follows [Chrome's customizable-select guidance](https://developer.chrome.com/blog/a-customizable-select). Multiple selects and listboxes retain native markup.

Dropdowns, inputs, and adjacent action buttons share a 48px control height. The trigger uses a flat white surface, a separate chevron tile, and a cobalt focus ring. Supported menus use square panels, 44px option rows, a pale cobalt selected row, and a checkmark. Labels align above controls; catalog filters use a consistent grid; task-status controls become a full-width field above a row of actions on phones. Keep long values on one line in the field and let option labels wrap in the menu.

Cards, page headers, notices, and artwork frames use square corners and defined borders. Buttons, fields, and compact badges use a shared 4px radius. White panels sit on a cool gray canvas; cream is retired.

## Tokens and artwork

| Token | Value / purpose |
| --- | --- |
| `--color-brand` | `#b2f522` — masthead and small brand accents |
| `--color-cobalt` | `#2146e0` — primary actions, links, focus rings |
| `--color-ink` | `#090d18` — reading text and featured controls |
| `--surface-panel` | `#ffffff` — white cards, page headers, and supporting actions |
| `--surface-muted` | `#f8fafc` — quiet inset surfaces and hover states |
| `--surface-canvas` | `#f3f4f6` — workspace background |
| `--radius-card` / `--radius-control` | Square 0px containers and restrained 4px controls |
| `--space-panel` / `--space-section` | Responsive panel padding and page spacing |
| `--control-height` | 48px — dropdowns, inputs, and adjacent action buttons |

The existing sans-serif stack handles reading and controls. The bundled Instrument Serif font adds character to the dashboard invitation and study tools. Its existing license remains in `public/assets/`.

Images remain decorative, with empty alternative text and `aria-hidden`. Avoid placing them behind lesson text, answer fields, or feedback. Reuse the original files in `public/assets/`: the Academy of Knowledge on the dashboard and setup headers, Solar Atlas in other headers, and micro marks in labels and empty states. The world map is archived and no longer displayed. The app's campus image now uses the existing smaller splash-page version. Images load lazily except the dashboard's foreground campus illustration.

Layouts collapse to single columns on small screens. Controls have visible keyboard focus, action buttons have a 44px minimum height, and status labels include text as well as color. Reduced-motion preferences disable transitions. Print layouts omit decorative imagery and controls while retaining readable documents and learner badges.

## Verified locally

The desktop (1440px) and phone (390px) route sweep covered the dashboard, access and setup, schedule, task preview, curriculum, grading, reports, today's plan, assignment and resource readers, libraries, assistants, study tools, settings, recovery, design sheet, and missing-page state. No page errors or horizontal overflow appeared. A missing design-sheet micro icon found during the sweep was corrected and rechecked.

A fictional learner completed setup, grade-8 lesson assignment, PIN access, draft saving, turn-in confirmation, and educator review. The task changed to Completed and the report reflected the saved score. Mobile drawer focus, background inertness, Escape closure, and focus restoration were checked. Existing classroom tests and the production build passed. These checks cover the local app; no deployment was performed.

The square-container update was checked across 18 routes at 1440px and 390px. The sweep confirmed square shared containers, no cream backgrounds, consistent 48px dropdown heights with 4px corners, no horizontal overflow, and no browser page errors. The design sheet and open dropdown were visually checked on desktop, and the assignment library on a phone viewport. The production build passed.
