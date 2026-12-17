# DESIGN.md — Frontend Visual System & Page Blueprints

This blueprint defines the exact visual identity, CSS tokens, component ergonomics, and page layouts for the Dental Clinic Management System so the frontend feels calm, trustworthy, crisp, and intentional — never like a generic template.

## 1. Visual Direction & Deliberate Restraint

- **Subject & Audience:** Front-desk staff and clinic coordinators at a modern dental practice (**BrightSmile Dental Clinic**) managing doctors and daily patient schedules.
- **Core Mood:** Calm clinical precision — clean porcelain surfaces, surgical spruce-teal accents, clear hierarchy, scannable tabular numbers, and generous breathing room.
- **Cliché Defaults Explicitly Avoided:**
  - No generic purple/indigo SaaS gradients or glowing drop shadows.
  - No warm-cream + terracotta AI aesthetic.
  - No tracked-out ALL-CAPS eyebrows above every heading (`OVERVIEW`, `DOCTORS`). Use clean sentence-case labels.
  - No identical heavy shadow blobs on every box — use crisp `1px` hairline borders for flat structure and subtle layered shadows only on elevated surfaces (modals, toasts, primary buttons).
  - No `transition: all` — animate only explicit properties (`background-color`, `border-color`, `box-shadow`, `transform`, `opacity`).

## 2. Design Tokens (`frontend/src/styles/tokens.css`)

```css
:root {
  /* Surfaces */
  --bg-canvas: #f7f9f9;          /* Porcelain chalk page canvas */
  --bg-surface: #ffffff;         /* Cards, tables, modals */
  --bg-subtle: #eef3f3;          /* Table header bar, subtle pills, hover wash */
  --bg-sidebar: #102426;         /* Deep slate-spruce clinical navigation rail */
  --bg-sidebar-hover: #193639;
  --bg-sidebar-active: #0f5c5c;

  /* Borders */
  --border-hairline: #dce4e5;    /* Default structural border */
  --border-strong: #bfced0;      /* Inputs & interactive hover borders */

  /* Typography Ink */
  --ink-primary: #122023;        /* High-contrast cool charcoal (>14:1 on white) */
  --ink-secondary: #526468;      /* Secondary labels & metadata (>5.5:1 AA) */
  --ink-muted: #708387;          /* Placeholders & disabled hints */
  --ink-inverse: #f4f8f8;        /* Text on deep sidebar & primary buttons */

  /* Brand Accent (Clinical Spruce-Teal) */
  --accent-primary: #0f5c5c;
  --accent-primary-hover: #0b4747;
  --accent-tint: #e6f2f2;
  --focus-ring: rgba(15, 92, 92, 0.28);

  /* Semantic Status Colors (Soft Fill + Accessible Dark Ink) */
  --status-confirmed-bg: #e6f4ef;
  --status-confirmed-ink: #115e48;
  --status-confirmed-border: #b8e0d2;

  --status-pending-bg: #fef4e4;
  --status-pending-ink: #92400e;
  --status-pending-border: #f6d7a7;

  --status-completed-bg: #edf1f5;
  --status-completed-ink: #334155;
  --status-completed-border: #cbd5e1;

  --status-cancelled-bg: #fdecec;
  --status-cancelled-ink: #991b1b;
  --status-cancelled-border: #f5c2c2;

  --danger-solid: #b91c1c;
  --danger-solid-hover: #991b1b;

  /* Typography */
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* Spacing Scale */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;

  /* Concentric Radii (outer = inner + padding where nested) */
  --radius-sm: 6px;              /* Small inline controls & tags */
  --radius-md: 10px;             /* Inputs, buttons, nested items */
  --radius-lg: 14px;             /* Cards, table containers */
  --radius-xl: 18px;             /* Dialog modals */
  --radius-pill: 9999px;         /* Status badges */

  /* Elevation (used sparingly) */
  --shadow-sm: 0 1px 2px rgba(18, 32, 35, 0.05);
  --shadow-md: 0 8px 24px rgba(18, 32, 35, 0.08), 0 2px 6px rgba(18, 32, 35, 0.04);
  --shadow-modal: 0 20px 50px rgba(18, 32, 35, 0.18), 0 4px 12px rgba(18, 32, 35, 0.08);

  /* Motion */
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --duration-fast: 150ms;
  --duration-base: 200ms;

  /* Layout */
  --sidebar-width: 244px;
  --content-max-width: 1200px;
}
```

## 3. Typography & Ergonomics Rules

- **Font Loading:** Load `Plus Jakarta Sans` (weights `400`, `500`, `600`, `700`) in `frontend/index.html`.
- **Font Smoothing:** Apply `-webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale;` on `html`.
- **Type Scale (all left-aligned, sentence case):**
  - Page title (`h1`): `24px`, weight `700`, line-height `1.25`, letter-spacing `-0.02em`, `text-wrap: balance`.
  - Section heading (`h2`): `16px`, weight `600`, line-height `1.35`, `text-wrap: balance`.
  - Stat figure: `30px`, weight `700`, line-height `1.1`, `font-variant-numeric: tabular-nums`.
  - Body text: `14px`, weight `400`, line-height `1.5`, `text-wrap: pretty` on short descriptions.
  - Table column headers: `12.5px`, weight `600`, color `--ink-secondary`, sentence case (`Patient`, `Doctor`, `Date & time`, `Reason`, `Status`, `Actions`).
- **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums;` to stat counters, dates (`2026-12-17`), time slots (`10:00–10:30`), durations, and phone numbers.
- **Hit Areas & Tactile States:**
  - Buttons & inputs: minimum `40px` height (`44px` on icon-only buttons like modal close or mobile menu toggle).
  - Primary/secondary buttons: subtle press state `transform: scale(0.98)` on `:active`; explicit `transition-property: background-color, border-color, box-shadow, transform`.
  - Focus ring: `outline: 2px solid var(--accent-primary); outline-offset: 2px;` on `:focus-visible`.
- **Reduced Motion:** Wrap transitions/animations cleanly with `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }`.

## 4. Reusable UI Primitives Spec (`frontend/src/components/ui/`)

| Component | Key Props | Visual & Behavioral Notes |
| --- | --- | --- |
| `Button` | `variant` (`primary`, `secondary`, `danger`, `ghost`), `size` (`sm`, `md`), `loading`, `disabled`, `type`, `onClick` | Active voice labels ("Add doctor", "Book appointment", "Delete doctor"). Shows inline spinner when `loading`. |
| `Card` | `title`, `subtitle`, `action`, `children`, `padding` | White `--bg-surface`, `1px solid var(--border-hairline)`, `--radius-lg`, subtle `--shadow-sm`. |
| `StatCard` | `label`, `value`, `hint`, `accent` | Clean metric block with `tabular-nums` value, 3px top or left spruce accent bar for primary stat, no decorative gradients. |
| `Badge` | `tone` (`confirmed`, `pending`, `completed`, `cancelled`, `active`, `inactive`), `children` | Pill (`--radius-pill`), `12px` weight `600`, soft tinted background + dark ink + subtle 6px status dot. |
| `Modal` | `isOpen`, `title`, `onClose`, `size` (`md`, `lg`), `children` | Built on native `<dialog>` using `showModal()` / `close()`. Supports `Escape` key and clicking outside backdrop. Clean header + `44x44px` close button. |
| `ConfirmDialog` | `isOpen`, `title`, `message`, `confirmLabel`, `loading`, `onConfirm`, `onCancel` | Built on `Modal` with red `danger` confirm button for destructive deletes. |
| `Table` | `columns`, `rows`, `keyField`, `renderRow` | Responsive horizontal scroll wrapper on small screens (`overflow-x: auto`), `--bg-subtle` header row, subtle row hover highlight. |
| `FormField` | `id`, `label`, `required`, `error`, `hint`, `children` | Connects `<label htmlFor={id}>`, shows inline crimson error text right below control, sets `aria-invalid` when errored. |
| `StateDisplay` | `variant` (`loading`, `empty`, `error`), `title`, `description`, `actionLabel`, `onAction` | Loading = clean skeleton shimmer rows; Empty = clear icon + actionable button; Error = exact cause + "Try again" button (never vague or apologetic). |
| `Toast` | `message`, `tone` (`success`, `error`), `onDismiss` | Fixed bottom-right alert (`role="status"`), auto-dismisses after 4 seconds, dismiss button included. |

## 5. Page Layout Wireframes

### Shared App Shell (`AppLayout`)
```text
+--------------------+----------------------------------------------------------+
| BrightSmile Dental |  Page Title                         [ + Primary Action ] |
| Clinic Portal      |  Short one-line subtitle                                 |
| ------------------ | -------------------------------------------------------- |
| [■] Dashboard      |                                                          |
| [ ] Doctors        |   Main Workspace (max-width: 1200px, padding: 24px-32px) |
| [ ] Appointments   |                                                          |
|                    |                                                          |
| ------------------ |                                                          |
| Staff: Reception   |                                                          |
| [ Sign out ]       |                                                          |
+--------------------+----------------------------------------------------------+
   244px fixed rail       Fluid content canvas (#F7F9F9)
   (Mobile < 900px: top bar with 44x44 hamburger button opening slide-over rail)
```

### Page 1: Dashboard (`/dashboard`)
```text
Page Header: "Clinic overview"                          [ + Book appointment ]
Subtitle: "Live schedule and doctor summary for today."

+-------------------+ +-------------------+ +-------------------+ +-------------------+
| Total doctors     | | Upcoming          | | Today's visits    | | Pending approval  |
| 6                 | | 7                 | | 3                 | | 4                 |
| 5 active today    | | Scheduled ahead   | | Across clinic     | | Needs confirmation|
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

Toolbar: [ Search by name, specialty, or email... ]   [ Status: All | Active | Inactive ]

+--------------------------------------------------------------------------------------+
| Doctor              | Specialization     | Contact             | Availability | Status | Actions
| Dr. Ayesha Tariq    | General Dentistry  | +92 300 5550101     | Mon-Fri 9-5  | Active | View  Edit  Delete
|                     |                    | ayesha@...          |              |        |
+--------------------------------------------------------------------------------------+

- Clicking "View" opens DoctorDetailModal (full profile + their scheduled appointments).
- Clicking "Add doctor" or "Edit" opens Modal with reusable DoctorForm.
- Clicking "Delete" opens ConfirmDialog ("Delete Dr. X?").
```

### Page 3: Appointments (`/appointments`)
```text
Page Header: "Appointments"                             [ + Book appointment ]

Filter Bar: [ Search patient/reason ] [ Status: All ] [ Doctor: All ] [ Date: YYYY-MM-DD ] [ Clear ]

+--------------------------------------------------------------------------------------+
| Patient & contact | Doctor           | Date & slot       | Reason         | Status (inline) | Actions
| Hamza Siddiqui    | Dr. Ayesha Tariq | 2026-12-17        | Routine check  | [ Confirmed v ] | Edit  Delete
| +92 300 4112233   | General Dent.    | 10:00 (30 min)    |                |                 |
+--------------------------------------------------------------------------------------+

- Changing the inline status select calls PATCH /api/appointments/:id/status and refreshes.
- Overlap conflict (409) shows an inline crimson alert banner inside AppointmentForm with exact conflicting time.
```

### Page 4: Staff Portal Gate (`/login`)
- Centered `420px` white card on `--bg-canvas` with BrightSmile Dental mark, plain explanation ("Demo clinic staff portal"), and one primary button **"Enter clinic portal"** that restores the `localStorage` staff session and redirects to `/dashboard`.
