# DESIGN.md — Frontend Visual System & Page Blueprints

This blueprint defines the exact visual identity, CSS tokens, component ergonomics, and page layouts for the Dental Clinic Management System. The current system is **Clinical Medical Blue**: bright, calm, high-trust, and clinically precise.

## 1. Visual Direction & Deliberate Restraint

- **Subject & Audience:** Front-desk staff and clinic coordinators at a modern dental practice (**BrightSmile Dental Clinic**) managing doctors and daily patient schedules.
- **Core Mood:** Clean clinical clarity — crisp ice-gray canvas, pure white surfaces, light modern sidebar, trustworthy medical sky-blue accent, scannable tabular numerals, and calm 300ms motion.
- **Cliché Defaults Explicitly Avoided:**
  - No generic purple/indigo SaaS gradients or glowing drop shadows.
  - No dark heavy sidebar wall; navigation is a light white rail with a hairline right border.
  - No tracked-out ALL-CAPS eyebrows above every heading (`OVERVIEW`, `DOCTORS`). Use clean sentence-case labels.
  - No decorative left stripes on stat cards; every KPI card is uniform with a soft icon badge.
  - No `transition: all` — animate only explicit properties (`background-color`, `border-color`, `color`, `box-shadow`, `transform`, `opacity`).
  - No external UI or icon packages; every SVG is inline and owned by the project.

## 2. Design Tokens (`frontend/src/styles/tokens.css`)

```css
:root {
  /* Surfaces (Clinical Medical Blue) */
  --bg-canvas: #f4f7fb;          /* Crisp clinical ice-gray page canvas */
  --bg-surface: #ffffff;         /* Cards, tables, modals, light sidebar */
  --bg-subtle: #f8fafc;          /* Table headers, segmented track, hover wash */
  --bg-sidebar: #ffffff;         /* Light crisp sidebar surface */

  /* Borders */
  --border-hairline: #e2e8f0;    /* Default structural border & sidebar right border */
  --border-strong: #cbd5e1;      /* Input hover borders & secondary buttons */

  /* Typography Ink */
  --ink-primary: #0f172a;        /* Deep crisp slate-navy (>15:1 on white) */
  --ink-secondary: #475569;      /* Secondary labels & metadata (AA) */
  --ink-muted: #64748b;          /* Placeholders, hints & chevrons */
  --ink-inverse: #ffffff;        /* Text on accent fills */

  /* Brand Accent (Clinical Medical Blue) */
  --accent-primary: #0284c7;
  --accent-primary-hover: #0369a1;
  --accent-primary-active: #075985;
  --accent-tint: #e0f2fe;        /* Active sidebar pill fill & soft highlight */
  --accent-tint-ink: #0369a1;    /* Active sidebar text */
  --focus-ring: rgba(2, 132, 199, 0.28);

  /* Semantic Status Colors (Soft Tint + High-Contrast Ink + Subtle Border) */
  --status-confirmed-bg: #ecfdf5;
  --status-confirmed-ink: #047857;
  --status-confirmed-border: #a7f3d0;

  --status-pending-bg: #fffbeb;
  --status-pending-ink: #b45309;
  --status-pending-border: #fde68a;

  --status-completed-bg: #f1f5f9;
  --status-completed-ink: #334155;
  --status-completed-border: #cbd5e1;

  --status-cancelled-bg: #fef2f2;
  --status-cancelled-ink: #b91c1c;
  --status-cancelled-border: #fecaca;

  --danger-solid: #dc2626;
  --danger-solid-hover: #b91c1c;

  /* Stat Card Icon Tones */
  --tone-blue-bg: #e0f2fe;   --tone-blue-ink: #0369a1;
  --tone-sky-bg: #f0f9ff;    --tone-sky-ink: #0284c7;
  --tone-emerald-bg: #ecfdf5; --tone-emerald-ink: #047857;
  --tone-amber-bg: #fffbeb;  --tone-amber-ink: #b45309;

  /* Typography */
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* Spacing, Radii, Elevation, Layout */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px;
  --radius-sm: 8px; --radius-md: 10px; --radius-lg: 14px;
  --radius-xl: 16px; --radius-pill: 9999px;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 8px 24px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04);
  --shadow-modal: 0 20px 50px rgba(15, 23, 42, 0.2), 0 4px 12px rgba(15, 23, 42, 0.08);

  /* Motion */
  --duration-ui: 300ms;
  --ease-ui: ease-out;

  /* Layout */
  --sidebar-width: 248px;
  --content-max-width: 1200px;
}
```

## 3. Brand Logo & Favicon

- **`frontend/src/components/ui/BrandLogo.jsx`:** Reusable `<BrandLogo size={36} />` renders a custom, minimalist dental tooth inline SVG inside a rounded medical-blue gradient container (`#38bdf8` → `#0284c7`) with a subtle white inner highlight and a small light-blue sparkle accent at the top-right. Gradient IDs come from `useId()` so multiple logos on one page never collide.
- **Usage:** Sidebar header (`BrightSmile` + `Dental Clinic`), mobile topbar (`AppLayout.jsx`), and the centered login portal card (`LoginPage.jsx`).
- **Favicon:** `frontend/index.html` includes an inline SVG data-URI `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,...">` with the same tooth emblem, so the browser requests no missing `/favicon.ico` (0 console errors in DevTools).

## 4. Typography & Ergonomics Rules

- **Font Loading:** Load `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) in `frontend/index.html`.
- **Font Smoothing:** Apply `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;` on `html`.
- **Type Scale (all left-aligned, sentence case):**
  - Page title (`h1`): `24px`, weight `700`, line-height `1.25`, letter-spacing `-0.02em`, `text-wrap: balance`.
  - Section heading (`h2`): `16px`, weight `600`, line-height `1.35`, `text-wrap: balance`.
  - Stat figure: `30px`, weight `700`, line-height `1.1`, `font-variant-numeric: tabular-nums`.
  - Body text: `14px`, weight `400`, line-height `1.5`, `text-wrap: pretty` on short descriptions.
  - Table column headers: `12.5px`, weight `600`, color `--ink-secondary`, sentence case (`Patient`, `Doctor`, `Date & time`, `Reason`, `Status`, `Actions`).
- **Tabular Numerals:** `.tabular-nums` (`font-variant-numeric: tabular-nums`) is applied to every stat counter, date, time slot, duration, and phone number.
- **Hit Areas:** Buttons and inputs are `40px` tall (`44x44px` icon buttons such as modal close and mobile menu toggle). Visible `:focus-visible` rings use `outline: 2px solid var(--accent-primary); outline-offset: 2px;` (form controls use a blue border + `3px` `--focus-ring`).

## 5. Custom Form Controls & Select Styling

- **Global `<select>`:** Every select uses `appearance: none; -webkit-appearance: none;` and a custom inline SVG chevron (`stroke="#64748b"`, `stroke-width="1.8"`) via `background-image` with `background-repeat: no-repeat; background-position: right 12px center; background-size: 16px 16px;`. Height is `40px`, radius `10px`, and padding is `0 38px 0 14px` so the arrow never touches the border.
- **Hover / Focus:** Hover changes the border to `--border-strong`; focus sets the border to `--accent-primary` plus a `3px` `--focus-ring` shadow. All transitions are explicit `300ms ease-out`.
- **Appointments Status Select:** The Status column on `/appointments` uses ONE compact pill-shaped `<select className="status-select status-select--<status>">` (no duplicate stacked badge):
  - `height: 32px; border-radius: 9999px; padding: 0 32px 0 12px; background-position: right 10px center; background-size: 14px 14px; font-size: 13px; font-weight: 600; cursor: pointer;`
  - Each status tints background, ink, and border from its `--status-*-bg / -ink / -border` tokens (`confirmed`, `pending`, `completed`, `cancelled`), keeping each row single-line and interactive.
- **Inputs & Textareas:** `40px` height (textarea `84px` minimum, `rows={2}` for the appointment reason), white surface, hairline border, soft blue focus ring; `.form-stack` and `.form-grid` use a `14px` gap.
- **Toolbar:** Search, selects, date input, and segmented filter all align at `40px` height with a uniform `12px` gap and wrap cleanly on narrow screens.

## 6. Motion System (`300ms ease-out`)

All animation uses explicit properties and the shared tokens `--duration-ui: 300ms; --ease-ui: ease-out;`:

- **Buttons & icon buttons:** `background-color, border-color, color, box-shadow, transform, opacity`; subtle hover lift (`translateY(-1px)`) on buttons and tactile `:active { transform: scale(0.97); }`.
- **Sidebar links & mobile drawer:** `background-color, color, transform`; active pill is `--accent-tint` with `--accent-tint-ink` text. The mobile drawer slides with `transform, visibility, box-shadow`; closed `.sidebar` sets `visibility: hidden; box-shadow: none;`, and `.sidebar--open` sets `visibility: visible;` plus modal shadow so no edge shadow bleeds.
- **Stat cards:** `transform, box-shadow, border-color`; hover lifts `translateY(-2px)` with `--shadow-md` and `#bae6fd` border tint.
- **Table rows:** `background-color` over `300ms ease-out` to `#f8fafc`.
- **Inputs, selects, textareas, segmented filter:** `border-color, box-shadow, background-color, color`.
- **Modals (native `<dialog>`):** Entry and exit use `@starting-style` with `transition-property: opacity, transform, display, overlay; transition-duration: 300ms; transition-timing-function: ease-out; transition-behavior: allow-discrete;` plus an animated `::backdrop` fade/blur. `.modal-content` is a flex column with `max-height: 90vh; overflow: hidden; border-radius: 16px;`; `.modal-header` is `flex-shrink: 0`; `.modal-body` scrolls (`overflow-y: auto`).
- **Toasts:** Slide-up fade-in (`toast-in` keyframes) at `300ms ease-out`.
- **Page entry:** `.page-view` runs `@keyframes pageEnter` (`opacity: 0; translateY(6px)` → `opacity: 1; transform: none`) at `300ms ease-out` on each route change.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses transition and animation durations to `0.01ms`.

## 7. Reusable UI Primitives Spec (`frontend/src/components/ui/`)

| Component | Key Props | Visual & Behavioral Notes |
| --- | --- | --- |
| `BrandLogo` | `size`, `className` | Custom dental tooth SVG in a medical-blue rounded container with inner highlight and sparkle accent. |
| `Button` | `variant` (`primary`, `secondary`, `danger`, `ghost`), `size` (`sm`, `md`), `loading`, `disabled`, `type`, `onClick` | Active voice labels ("Add doctor", "Book appointment", "Delete doctor"). Hover tint/elevation, active scale `0.97`. |
| `Card` | `title`, `subtitle`, `action`, `children`, `padding` | White surface, hairline border, radius `14px`, `--shadow-sm`. `.card-header` always has `padding: 20px 24px 16px` and a bottom hairline so subtitles never touch the table header. |
| `StatCard` | `label`, `value`, `hint`, `icon`, `tone` (`blue`, `sky`, `emerald`, `amber`) | Uniform KPI card with `20px` padding, hairline border, subtle shadow, `40x40px` rounded icon badge top-right, and hover lift with `#bae6fd` border. No left accent stripe. |
| `Badge` | `tone` (`confirmed`, `pending`, `completed`, `cancelled`, `active`, `inactive`), `children` | Pill, `12px` weight `600`, soft tinted background + dark ink + hairline status border + 6px dot. |
| `Modal` | `isOpen`, `title`, `onClose`, `size` (`md`, `lg`), `children` | Built on native `<dialog>` (`showModal()` / `close()`), Escape + backdrop close, sticky non-scrolling header, scrollable body, `@starting-style` top-layer animation. |
| `ConfirmDialog` | `isOpen`, `title`, `message`, `confirmLabel`, `loading`, `onConfirm`, `onCancel` | Built on `Modal` with solid red danger confirm button for destructive deletes. |
| `Table` | `columns`, `rows`, `keyField`, `renderRow` | Horizontal scroll wrapper, `14px 20px` cells, middle vertical alignment, subtle row hover, supports `{ label, align: "right" }` columns to right-align Actions headers and buttons. |
| `FormField` | `id`, `label`, `required`, `error`, `hint`, `children` | Connects `<label htmlFor={id}>`, shows inline crimson error text, sets `aria-invalid` / `aria-describedby` when errored. |
| `StateDisplay` | `variant` (`loading`, `empty`, `error`), `title`, `description`, `actionLabel`, `onAction` | Loading skeleton shimmer; Empty icon + action; Error with exact cause + "Try again". |
| `Toast` | `message`, `tone` (`success`, `error`), `onDismiss` | Fixed bottom-right toast (`role="status"`), slide-up animation, auto-dismiss after 4 seconds with close button. |

## 8. Spacing & Shell Layout

- **Page rhythm:** `.page-view` is a flex column with a `24px` gap, giving a uniform `24px` between `PageHeader`, `stat-grid` / `toolbar`, and the main `Card`. `.app-content` has a `1200px` max width and `32px` padding.
- **Sidebar:** Desktop (`>= 900px`) uses `position: sticky; top: 0; height: 100vh;` with `#ffffff` surface and `1px solid #e2e8f0` right border. Mobile (`< 900px`) turns it into a fixed slide-over drawer behind a white mobile topbar with `<BrandLogo />`.
- **Table polish:** `.card .table-scroll` is flush inside cards with no duplicate border; `.card-header` owns the divider under the title.

### Shared App Shell (`AppLayout`)

```text
+----------------------+--------------------------------------------------------+
| [tooth] BrightSmile  |  Page Title                      [ + Primary Action ]  |
|         Dental Clinic|  Short one-line subtitle                               |
| -------------------- | ------------------------------------------------------ |
| [■] Dashboard        |                                                        |
| [ ] Doctors          |   Main Workspace (max-width: 1200px, 24px section gap) |
| [ ] Appointments     |                                                        |
|                      |                                                        |
| -------------------- |                                                        |
| Staff: Reception     |                                                        |
| [ Sign out ]         |                                                        |
+----------------------+--------------------------------------------------------+
  248px sticky white rail      Fluid ice-gray canvas (#F4F7FB)
  (Mobile < 900px: white topbar + slide-over rail with visibility hidden when closed)
```

### Page 1: Dashboard (`/dashboard`)

```text
Page Header: "Clinic overview"                          [ View doctors ] [ + Book appointment ]
Subtitle: "Live schedule and doctor summary for today."

+-------------------+ +-------------------+ +-------------------+ +-------------------+
| Total doctors [i] | | Upcoming      [i] | | Today's visits[i] | | Pending approval[i]|
| 6                 | | 7                 | | 3                 | | 4                 |
| 5 active          | | Scheduled ahead   | | Across the clinic | | Needs confirmation|
+-------------------+ +-------------------+ +-------------------+ +-------------------+

+--------------------------------------------------------------------------------------+
| Upcoming & recent appointments                                    [ View all -> ]    |
|--------------------------------------------------------------------------------------|
| Patient             | Doctor                | Date & time      | Reason    | Status  |
| Hamza Siddiqui      | Dr. Ayesha Tariq      | Dec 17 · 10:00   | Scaling   |Confirmed|
| Sara Naveed         | Dr. Usman Farooq      | Dec 17 · 11:00   | Braces    | Pending |
+--------------------------------------------------------------------------------------+
```

### Page 2: Doctors (`/doctors`)

```text
Page Header: "Doctors"                                        [ + Add doctor ]

Toolbar: [ Search by name, specialty, or email... ]   [ All | Active | Inactive ]

+--------------------------------------------------------------------------------------+
| Doctor              | Specialization     | Contact             | Availability | Status | Actions
| Dr. Ayesha Tariq    | General Dentistry  | +92 300 5550101     | Mon-Fri 9-5  | Active | View  Edit  Delete
+--------------------------------------------------------------------------------------+

- "View" opens DoctorDetailModal titled "Doctor details" (profile + scheduled appointments).
- "Add doctor" / "Edit" open a Modal with reusable DoctorForm.
- "Delete" opens ConfirmDialog ("Delete Dr. X?").
```

### Page 3: Appointments (`/appointments`)

```text
Page Header: "Appointments"                             [ + Book appointment ]

Filter Bar: [ Search patient/reason ] [ Status v ] [ Doctor v ] [ Date ] [ Clear filters ]

+--------------------------------------------------------------------------------------+
| Patient & contact | Doctor           | Date & slot       | Reason      | Status        | Actions
| Hamza Siddiqui    | Dr. Ayesha Tariq | 2026-12-17        | Routine     | ( Confirmed v ) | Edit  Delete
| +92 300 4112233   | General Dent.    | 10:00 · 30 min    |             |  tinted pill    |
+--------------------------------------------------------------------------------------+

- The single pill-shaped status select calls PATCH /api/appointments/:id/status and refreshes.
- Overlap conflict (409) shows the inline crimson alert banner inside AppointmentForm and scrolls it into view.
```

### Page 4: Staff Portal Gate (`/login`)

- Centered `420px` white card on `--bg-canvas` with `<BrandLogo size={52} />`, title "BrightSmile Dental Clinic", a short demo-portal explanation, and one primary button **"Enter clinic portal"**.
