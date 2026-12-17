# SPEC.md — Dental Clinic Management System Requirements

This checklist defines "done" for the Dental Clinic Management System case study. Every box below must be checked and verified before final submission.

## 1. Repository & Workflow

- [ ] Public GitHub repository created with all active work committed on the `develop` branch
- [ ] Clean commit history (one focused commit per completed step)
- [ ] `.env.example` committed with all required environment variables and zero real credentials
- [ ] `.gitignore` prevents committing `.env`, `node_modules/`, and build artifacts
- [ ] `README.md` documents setup commands, environment variables, database setup, and example API requests so another developer can run the app from scratch

## 2. Database & Seed Data (PostgreSQL)

- [ ] `doctors` table created with columns: `id`, `name`, `specialization`, `phone`, `email` (unique), `availability`, `is_active`, `created_at`, `updated_at`
- [ ] `appointments` table created with columns: `id`, `patient_name`, `patient_contact`, `doctor_id` (foreign key referencing `doctors.id`), `appointment_date`, `start_time`, `duration_minutes`, `reason`, `status`, `created_at`, `updated_at`
- [ ] Database constraints enforce valid statuses (`pending`, `confirmed`, `completed`, `cancelled`), valid durations (`15`–`240` minutes), and valid doctor foreign keys
- [ ] Automatic idempotent seed script populates realistic mock doctors (at least 6) and appointments (at least 10 spanning today, upcoming, pending, confirmed, completed, and cancelled) so the app works immediately without manual data entry

## 3. Backend REST API (Node.js + Express)

- [ ] `GET /api/health` checks database connectivity and returns HTTP `200` with status, database info, and timestamp
- [ ] `GET /api/dashboard` returns live counts (`totalDoctors`, `activeDoctors`, `upcomingAppointments`, `todaysAppointments`, `pendingAppointments`) and a recent/upcoming appointments list
- [ ] **Doctors CRUD** under `/api/doctors`:
  - [ ] `GET /api/doctors` lists doctors with optional `search` and `active` query filters
  - [ ] `GET /api/doctors/:id` returns a single doctor along with their scheduled appointments
  - [ ] `POST /api/doctors` creates a doctor after validating required fields and email uniqueness (`201 Created`)
  - [ ] `PUT /api/doctors/:id` updates an existing doctor with validation (`200 OK`)
  - [ ] `DELETE /api/doctors/:id` deletes a doctor safely (returns `409 Conflict` if appointments still reference that doctor, protecting clinic records)
- [ ] **Appointments CRUD** under `/api/appointments`:
  - [ ] `GET /api/appointments` lists appointments joined with doctor name/specialization, supporting `status`, `doctor_id`, `date`, and `search` filters
  - [ ] `GET /api/appointments/:id` returns a single appointment with doctor details
  - [ ] `POST /api/appointments` creates an appointment after validating all fields, verifying `doctor_id` exists and is active, and blocking overlapping time slots for the same doctor (`201 Created`)
  - [ ] `PUT /api/appointments/:id` updates an appointment with the same validation and overlap checks (excluding itself from conflict checks)
  - [ ] `PATCH /api/appointments/:id/status` updates appointment status cleanly (`pending`, `confirmed`, `completed`, `cancelled`)
  - [ ] `DELETE /api/appointments/:id` removes an appointment (`200 OK`)
- [ ] Parameterized SQL queries used everywhere (no string-interpolated SQL)
- [ ] Centralized Express error-handling middleware returns consistent JSON (`{ error: { code, message, details } }`) with accurate HTTP status codes (`400`, `404`, `409`, `500`)

## 4. Frontend Application (React + Vite + React Router + Responsive CSS)

- [ ] Starts cleanly with `npm run dev` with zero console or build errors
- [ ] Client-side navigation via `react-router-dom` across `/dashboard`, `/doctors`, and `/appointments` (with `/` redirecting to `/dashboard`)
- [ ] Protected page structure (`ProtectedRoute`) wrapping clinic pages with a clean staff portal session toggle (`/login` accessible if signed out, demo staff session active by default so reviewers reach `/dashboard` immediately)
- [ ] All backend HTTP calls isolated in `frontend/src/services/api.js` (zero direct `fetch()` calls inside pages or UI components)
- [ ] Reusable, prop-driven components with no hard-coded clinic data:
  - [ ] Layout & navigation (`AppLayout`, `Sidebar`, `PageHeader`, `ProtectedRoute`)
  - [ ] Primitives (`Button`, `Card`, `StatCard`, `Badge`, `Modal`, `ConfirmDialog`, `Table`, `FormField`, `StateDisplay`, `Toast`)
- [ ] **Dashboard (`/dashboard`):**
  - [ ] Summary cards for Total Doctors, Upcoming Appointments, Today's Appointments, and Pending Appointments
  - [ ] Recent / upcoming appointments list with doctor name, date/time, reason, and status badge
  - [ ] Loading, empty, and error (with Retry) states
- [ ] **Doctors (`/doctors`):**
  - [ ] Searchable list/table (by name, specialization, email) plus active/inactive filter
  - [ ] Add Doctor and Edit Doctor modal form with frontend validation and API error display
  - [ ] Doctor Detail view showing full contact info, availability, status, and assigned appointments
  - [ ] Destructive Delete Confirmation dialog before deletion, with automatic list refresh after every mutation
  - [ ] Loading, empty, success toast, and error states
- [ ] **Appointments (`/appointments`):**
  - [ ] Filterable appointment list (by status, doctor, date, and patient search)
  - [ ] Add Appointment and Edit Appointment modal form with active doctor selector, date, start time, duration, reason, and status
  - [ ] Clear inline conflict error when an overlapping time slot is submitted
  - [ ] Quick status update controls and destructive Delete Confirmation dialog
  - [ ] Automatic list refresh after every mutation, plus loading, empty, success toast, and error states
- [ ] Responsive, accessible UI tested across desktop and mobile viewports with visible keyboard focus

## 5. Production Deployment & Submission Deliverables

- [ ] Deployed live on Render with a public URL serving the React frontend and `/api/*` connected to Render PostgreSQL
- [ ] Live `GET /api/health` responds with HTTP `200` and `"database": "postgresql"`
- [ ] Full manual test pass recorded in `docs/TESTING.md`
- [ ] Project PDF document created with architecture summary, setup steps, API routes, DB schema, real screenshots, testing notes, known limitations, and clickable Loom link
- [ ] Loom video recorded showing live Render URL, navigation, Doctor & Appointment CRUD, validation/overlap/empty/error states, and code walkthrough
- [ ] PDF and supporting files uploaded to public Google Drive and submitted via `https://forms.gle/63eoEWyT5MR32M6x5`
