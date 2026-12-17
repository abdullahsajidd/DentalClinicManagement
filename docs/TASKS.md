# TASKS.md — Ordered Build Phases

Work through one phase at a time on the `develop` branch. Verify each phase works cleanly and commit before moving to the next phase.

## Phase 1 — Repo Setup & Project Scaffold
- [x] Add root `.gitignore` (ignore `.env`, `node_modules/`, `frontend/dist/`, `.DS_Store`)
- [x] Create root `package.json` with convenience scripts (`dev`, `build`, `start`) so `npm run dev` runs cleanly
- [x] Scaffold `backend/package.json` (`express`, `pg`, `cors`, `dotenv`) and `frontend/` (React + Vite + `react-router-dom`)
- [x] Configure Vite dev proxy (`/api` → `http://localhost:5001`) in `frontend/vite.config.js`
- [x] Create public GitHub repository and push `develop` branch
- [x] Commit Phase 1

## Phase 2 — Database Schema & Seed Data
- [x] Implement `backend/src/config/env.js` and `backend/src/db/pool.js`
- [x] Write `backend/src/db/schema.sql` (`doctors` and `appointments` tables, constraints, foreign key, indexes)
- [x] Write `backend/src/db/seed.sql` (6 realistic dental doctors including 1 with zero appointments for delete testing + 1 inactive doctor, and 10 appointments spanning today, upcoming, pending, confirmed, completed, and cancelled)
- [x] Write `backend/src/db/init.js` to run schema + idempotent seed on startup and standalone via `npm run db:seed`
- [x] Verify tables and seed rows load cleanly without duplicating on restart
- [x] Commit Phase 2

## Phase 3 — Backend Core, Validators & REST Routes
- [x] Implement `middleware/appError.js`, `middleware/notFound.js`, and `middleware/errorHandler.js`
- [x] Implement `routes/healthRoutes.js` (`GET /api/health`) and `routes/dashboardRoutes.js` (`GET /api/dashboard`)
- [x] Implement `validators/doctorValidator.js`, `services/doctorService.js`, and `routes/doctorRoutes.js` (full CRUD + search + active filter + appointments in `GET /api/doctors/:id`)
- [x] Implement `validators/appointmentValidator.js`, `services/appointmentService.js`, and `routes/appointmentRoutes.js` (full CRUD + filters + active doctor check + overlap prevention + `PATCH /:id/status`)
- [x] Wire `backend/src/server.js` (JSON middleware, routes, production static serving + SPA fallback, error handler)
- [x] Test every endpoint with `curl` (happy paths, `400`, `404`, `409` overlap, `409` doctor-has-appointments)
- [x] Commit Phase 3

## Phase 4 — Frontend Design System, Service Layer & Reusable Components
- [x] Add `frontend/src/styles/tokens.css` and `frontend/src/styles/global.css` (clinical palette, `Plus Jakarta Sans`, `tabular-nums`, concentric radii, focus states, reduced motion, responsive layout)
- [x] Implement `frontend/src/services/api.js` (single fetch seam for all `/api/*` endpoints with structured error parsing)
- [x] Build layout components: `AppLayout`, `Sidebar`, `PageHeader`, `ProtectedRoute`, and `LoginPage`
- [x] Build reusable UI primitives: `Button`, `Card`, `StatCard`, `Badge`, `Modal` (native `<dialog>`), `ConfirmDialog`, `Table`, `FormField`, `StateDisplay` (loading/empty/error), and `Toast`
- [x] Wire `frontend/src/App.jsx` routing (`/`, `/login`, `/dashboard`, `/doctors`, `/appointments`)
- [x] Verify `npm run dev` starts with zero console warnings or errors
- [x] Commit Phase 4

## Phase 5 — Dashboard Page (`/dashboard`)
- [x] Build `DashboardPage.jsx` calling `getDashboard()`
- [x] Render 4 `StatCard` metrics: Total Doctors, Upcoming Appointments, Today's Appointments, Pending Appointments
- [x] Render Recent / Upcoming Appointments table/list with status badges and navigation links to `/doctors` and `/appointments`
- [x] Verify loading, empty, success, and error (Retry) states
- [x] Commit Phase 5

## Phase 6 — Doctors Page (`/doctors`)
- [x] Build `DoctorForm.jsx` (reusable for Add and Edit Doctor with client validation + inline backend errors)
- [x] Build `DoctorDetailModal.jsx` (shows doctor profile + assigned appointments fetched via `getDoctorById`)
- [x] Build `DoctorsPage.jsx` with live search, active/inactive filter, Add/Edit modal, Detail modal, Delete confirmation (`ConfirmDialog`), toast feedback, and automatic list refresh after mutations
- [x] Verify loading, empty, success, duplicate-email error, and delete-blocked (`409`) handling
- [x] Commit Phase 6

## Phase 7 — Appointments Page (`/appointments`)
- [x] Build `AppointmentForm.jsx` (reusable for Add and Edit Appointment with doctor selector, date, start time, duration, reason, status, client validation, and inline overlap error display)
- [x] Build `AppointmentsPage.jsx` with filters (status, doctor, date, search), Add/Edit modal, inline status selector (`PATCH /api/appointments/:id/status`), Delete confirmation (`ConfirmDialog`), toast feedback, and automatic list refresh
- [x] Verify loading, empty, success, overlap conflict (`409`), and error states
- [x] Commit Phase 7

## Phase 8 — Validation Pass & Manual QA
- [x] Execute every test case in `docs/TESTING.md` against the running app and fill in Pass/Fail results
- [x] Check responsive layouts at desktop (`1280px`) and mobile (`390px`) viewports
- [x] Check keyboard accessibility (Tab focus rings, Escape to close dialogs)
- [x] Fix any bugs found and update `docs/TESTING.md`
- [x] Apply Clinical Medical Blue visual redesign (tokens, dental tooth `BrandLogo` + favicon, custom select chevrons and single pill status select, icon `StatCard`s, light sticky sidebar, `300ms ease-out` motion, native `<dialog>` animations)
- [x] Commit Phase 8

## Phase 9 — Render Deployment
- [x] Add `render.yaml` Blueprint (Web Service + Free PostgreSQL database) and push to `develop`
- [ ] Deploy on Render from the `develop` branch
- [ ] Verify live public URL loads `/dashboard`, `/doctors`, `/appointments` (including direct hard refresh)
- [ ] Verify live `GET /api/health` returns `200 OK` with `"database": "postgresql"`
- [ ] Verify create/edit/delete persists in Render PostgreSQL across page reloads
- [ ] Commit any deployment config tweaks

## Phase 10 — Final README, PDF Document & Loom Submission
- [ ] Finalize `README.md` with live Render URL, verified setup commands, and real endpoint examples
- [ ] Record Loom walkthrough (live Render app, navigation, Doctor & Appointment CRUD, validation/overlap/empty/error states, and code explanation)
- [ ] Capture clean screenshots of Dashboard, Doctors, Doctor Detail, Appointments, overlap validation, and `/api/health`
- [ ] Generate Project PDF containing architecture summary, setup steps, API routes, DB model, screenshots, testing notes, known limitations, and clickable Loom link
- [ ] Upload PDF to public Google Drive (Anyone with the link → Viewer) and submit everything at `https://forms.gle/63eoEWyT5MR32M6x5`
- [ ] Final commit on `develop`
