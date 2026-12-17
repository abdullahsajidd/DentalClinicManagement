# DECISIONS.md — Architecture & Engineering Decisions

This log records every major technical decision, why it was chosen, what alternatives were considered, and what tradeoffs we accepted. Add new entries at the bottom whenever a significant choice is made during implementation.

---

## Decision 1 — Use `pg` with Parameterized SQL Instead of an ORM
- **Date:** 2026-12-17
- **Decision:** Use Node's official `pg` library with explicit `.sql` schema/seed files and parameterized SQL queries (`$1, $2, ...`) inside `backend/src/services/`.
- **Why:** The schema has only two tables (`doctors` and `appointments`). Plain SQL keeps the appointment overlap query crystal clear, avoids ORM migration boilerplate, and makes every query easy to read and explain during a live code walkthrough.
- **Alternatives Considered:** Prisma ORM, Sequelize. Both add code generation or model boilerplate that obscures the actual SQL constraints and slows down debugging on free-tier hosting.
- **Tradeoff:** Manual SQL queries must be kept consistent with `schema.sql` if columns change later.

## Decision 2 — Deploy as a Single Render Web Service + Render PostgreSQL
- **Date:** 2026-12-17
- **Decision:** Build the React app into `frontend/dist` during Render's build step and have Express serve both `/api/*` and the built static frontend from one public URL (backed by Render Managed PostgreSQL).
- **Why:** Eliminates CORS configuration errors in production, avoids a second free-tier service going to sleep independently, and gives reviewers one clean URL where both the UI and `/api/health` live together.
- **Alternatives Considered:** Deploying React on Render Static Site and Express on a separate Render Web Service (two URLs, extra `VITE_API_BASE_URL` and CORS setup).
- **Tradeoff:** Frontend-only edits trigger a full service redeploy, which is fast (~1 minute) for an app of this size.

## Decision 3 — Enforce `ON DELETE RESTRICT` on `appointments.doctor_id`
- **Date:** 2026-12-17
- **Decision:** Foreign key `appointments.doctor_id REFERENCES doctors(id) ON DELETE RESTRICT`.
- **Why:** In a real clinic, deleting a doctor should never silently wipe out patient appointment history. If a doctor still has appointments, `DELETE /api/doctors/:id` returns `409 Conflict` advising staff to reassign/delete those appointments or set the doctor inactive (`is_active = false`). We seed one doctor with zero appointments so reviewers can also verify a clean deletion immediately.
- **Alternatives Considered:** `ON DELETE CASCADE` (risks accidental loss of patient records) or soft-delete only (does not fulfill hard CRUD delete testing).
- **Tradeoff:** Staff must clear a doctor's appointments before permanently removing that doctor record.

## Decision 4 — Model Appointment Times as `appointment_date` + `start_time` + `duration_minutes`
- **Date:** 2026-12-17
- **Decision:** Store `appointment_date` (`DATE`), `start_time` (`TIME`), and `duration_minutes` (`INTEGER`, default `30`, allowed `15`–`240`), and run overlap checks on `[start_time, start_time + duration_minutes)` for non-cancelled bookings of the same doctor on the same date.
- **Why:** Matches how clinic receptionists think ("Dec 18 at 14:00 for 30 minutes"), avoids UTC/local timezone drift across browser date/time inputs, and makes back-to-back slots (`10:00–10:30` and `10:30–11:00`) cleanly allowed while overlapping slots (`10:15–10:45`) are reliably blocked with `409 Conflict`.
- **Alternatives Considered:** Single `TIMESTAMPTZ` column (requires timezone conversion on every date filter and "Today's Appointments" calculation) or exact-start-time unique constraint (fails to catch partial overlaps like 10:00 for 45 min vs. 10:30).
- **Tradeoff:** Assumes all clinic appointments happen in one local clinic timezone (single-location dental clinic).

## Decision 5 — Use Plain Responsive CSS with Design Tokens (No UI Framework)
- **Date:** 2026-12-17
- **Decision:** Build custom reusable React components styled with CSS custom properties (`tokens.css` + `global.css`) instead of MUI, Ant Design, or Bootstrap.
- **Why:** The task explicitly asks for reusable custom components (layout, button, form, modal, table, badge, empty-state) and responsive CSS. Own CSS produces a clean, distinctive dental-clinic visual identity without generic SaaS defaults or heavy bundle size.
- **Alternatives Considered:** Tailwind CSS, Material UI.
- **Tradeoff:** Writing base CSS rules manually takes a few extra minutes upfront, in exchange for full control and readability.

## Decision 6 — Use Native HTML `<dialog>` for Modals and Delete Confirmations
- **Date:** 2026-12-17
- **Decision:** Implement `Modal` and `ConfirmDialog` using the native `<dialog>` element (`showModal()` / `close()`).
- **Why:** Native `<dialog>` provides Escape-key closing, top-layer stacking (no `z-index` wars), focus handling, and `::backdrop` styling out of the box with zero third-party dependencies.
- **Alternatives Considered:** Custom `<div>` portal overlays or third-party modal packages.
- **Tradeoff:** Controlled open/close state in React is synced through a small `useEffect` calling `showModal()` / `close()`.

## Decision 7 — Include `ProtectedRoute` with Instant Demo Staff Session
- **Date:** 2026-12-17
- **Decision:** Wrap `/dashboard`, `/doctors`, and `/appointments` in a `ProtectedRoute` component backed by a lightweight `localStorage` staff session, defaulted to signed-in (`Reception Desk`) with a Sign Out button leading to `/login`.
- **Why:** Demonstrates a real protected route structure in `react-router-dom` while ensuring reviewers opening the Render URL land directly on `/dashboard` without getting stuck on a login wall. Clicking Sign Out proves the route guard redirects unauthenticated visits to `/login`.
- **Alternatives Considered:** Full JWT + bcrypt authentication (adds registration/password complexity not required by the case study) or omitting `ProtectedRoute` entirely.
- **Tradeoff:** Not production security — documented honestly in `docs/TESTING.md` under Known Limitations.

## Decision 8 — Single Frontend API Service Module (`frontend/src/services/api.js`)
- **Date:** 2026-12-17
- **Decision:** Route every HTTP request through one `request()` helper inside `frontend/src/services/api.js`.
- **Why:** Gives all pages one consistent place for base URL resolution, `Content-Type` headers, JSON parsing, and turning backend `{ error: { code, message, details } }` payloads into predictable JavaScript error objects.
- **Alternatives Considered:** Calling `fetch()` inside each page component or adding Axios.
- **Tradeoff:** None — native `fetch()` with one wrapper removes an extra dependency while keeping components clean.

## Decision 9 — Use Port 5001 for Local Backend Development
- **Date:** 2026-12-17
- **Decision:** Default the local Express server port to `5001`, point the Vite `/api` proxy to `http://localhost:5001`, and let production still use the `PORT` value that Render injects.
- **Why:** On macOS, AirPlay Receiver (Control Center) listens on port `5000` by default. That blocks Express from binding and makes proxied requests return HTTP 403. Port `5001` avoids the conflict without extra setup for reviewers.
- **Alternatives Considered:** Disabling AirPlay Receiver on the developer machine, or keeping `5000` and documenting a manual port change for every local run.
- **Tradeoff:** Local development uses a different port than the original plan. `.env.example`, the Vite proxy, `README.md`, and `docs/API.md` must stay in sync at `5001`.

---

<!-- Append new decisions below using the same heading format -->
