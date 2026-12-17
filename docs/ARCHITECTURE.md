# ARCHITECTURE.md — System Architecture & Technical Design

This document explains how the Dental Clinic Management System is structured, how data flows from the browser to PostgreSQL, and how the app deploys on Render. It is written in plain language so every file and design decision is easy to explain in a live walkthrough.

## 1. High-Level Request Flow

```text
Browser (React + Vite SPA)
  │  User clicks "Book Appointment" or opens /doctors
  ▼
Frontend Service Layer (frontend/src/services/api.js)
  │  Single place that calls fetch('/api/...') and parses JSON errors
  ▼
Express Router (backend/src/routes/*.js)
  │  Reads params/query/body, passes data to validator & service
  ▼
Validators (backend/src/validators/*.js) + Services (backend/src/services/*.js)
  │  Validates fields, checks active doctor & time overlap, runs SQL
  ▼
PostgreSQL (backend/src/db/pool.js via `pg`)
  │  Persists `doctors` and `appointments` tables with constraints & indexes
  ▼
Centralized Error Handler (backend/src/middleware/errorHandler.js)
     Formats any thrown AppError or PostgreSQL error into consistent JSON
```

## 2. Folder Layouts

### Backend (`backend/src/`)

| Path | Responsibility (Plain English) |
| --- | --- |
| `server.js` | Creates the Express app, enables JSON parsing & CORS (in dev), mounts `/api/*` routes, serves built React files (`frontend/dist`) in production, initializes the DB on startup, and listens on `PORT`. |
| `config/env.js` | Reads `PORT`, `NODE_ENV`, `DATABASE_URL`, and `CLIENT_ORIGIN` from `process.env` with safe defaults for local development. Fails fast with a clear message if `DATABASE_URL` is missing in production. |
| `db/pool.js` | Creates and exports a single PostgreSQL `Pool` from `pg` (enabling SSL automatically on Render when `DATABASE_URL` points to a hosted DB). |
| `db/schema.sql` | Idempotent `CREATE TABLE IF NOT EXISTS` statements, constraints, and indexes for `doctors` and `appointments`. |
| `db/seed.sql` | Inserts realistic starter doctors (6) and appointments (10) only when the `doctors` table is empty, so restarting the server never duplicates seed rows. |
| `db/init.js` | Runs `schema.sql` then `seed.sql` on server startup (and can also be invoked standalone via `npm run db:seed`). |
| `middleware/appError.js` | Small custom error class: `new AppError(statusCode, code, message, details)`. |
| `middleware/notFound.js` | Catches unknown `/api/*` paths and passes a `404` `AppError` to the error handler. |
| `middleware/errorHandler.js` | One centralized Express error middleware that converts `AppError`, malformed JSON syntax errors, and PostgreSQL error codes (`23505`, `23503`, `22P02`) into clean JSON. |
| `validators/doctorValidator.js` | Pure functions that validate doctor fields (name, specialization, phone, email format, availability, `is_active`) and return `{ valid, errors, sanitized }`. |
| `validators/appointmentValidator.js` | Pure functions that validate appointment fields (`patient_name`, `patient_contact`, `doctor_id`, `appointment_date`, `start_time`, `duration_minutes`, `reason`, `status`). |
| `services/doctorService.js` | All SQL queries for listing, searching, fetching one doctor (with their appointments), creating, updating, and safely deleting doctors. |
| `services/appointmentService.js` | All SQL queries for listing/filtering appointments (joined with doctor info), verifying the doctor exists and is active, checking time-slot overlap, creating, updating, changing status, and deleting appointments. |
| `services/dashboardService.js` | Queries aggregate counts (`totalDoctors`, `activeDoctors`, `upcomingAppointments`, `todaysAppointments`, `pendingAppointments`) and the next/recent appointments list. |
| `routes/*.js` | Thin HTTP controllers (`healthRoutes.js`, `dashboardRoutes.js`, `doctorRoutes.js`, `appointmentRoutes.js`) that call validators/services and send JSON responses with exact HTTP status codes. |

### Frontend (`frontend/src/`)

| Path | Responsibility (Plain English) |
| --- | --- |
| `main.jsx` | Mounts React app inside `<BrowserRouter>` and imports global design tokens & base CSS. |
| `App.jsx` | Declares routes: `/login`, `/` (redirects to `/dashboard`), `/dashboard`, `/doctors`, `/appointments`, and `*` fallback, wrapped in `ProtectedRoute` + `AppLayout`. |
| `services/api.js` | The **only** file allowed to call `fetch()`. Exports clean functions (`getHealth`, `getDashboard`, `getDoctors`, `getDoctorById`, `createDoctor`, `updateDoctor`, `deleteDoctor`, `getAppointments`, `createAppointment`, `updateAppointment`, `updateAppointmentStatus`, `deleteAppointment`) and throws structured error objects with `status`, `message`, and `details`. |
| `styles/tokens.css` | CSS variables for the clinical palette, spacing scale, concentric border radii, font scale, shadows, and transition timings. |
| `styles/global.css` | Base reset, typography (`Plus Jakarta Sans`, `tabular-nums`, `text-wrap: balance/pretty`), focus-visible rings, responsive layout grids, and `prefers-reduced-motion`. |
| `components/layout/` | `AppLayout.jsx` (sidebar + main content shell), `Sidebar.jsx` (active NavLinks + mobile menu + Staff Portal sign-out/sign-in control), `PageHeader.jsx`, and `ProtectedRoute.jsx`. |
| `components/ui/` | Reusable prop-driven primitives: `Button`, `Card`, `StatCard`, `Badge`, `Modal` (native `<dialog>`), `ConfirmDialog`, `Table`, `FormField`, `StateDisplay` (loading skeleton, empty call-to-action, error with Retry), and `Toast`. |
| `components/doctors/` | `DoctorForm.jsx` (reused for both Add and Edit Doctor) and `DoctorDetailModal.jsx` (full doctor profile + their upcoming/past appointments). |
| `components/appointments/` | `AppointmentForm.jsx` (reused for both Add and Edit Appointment, with active doctor selector, date/time/duration inputs, and inline API conflict error display). |
| `pages/` | `DashboardPage.jsx`, `DoctorsPage.jsx`, `AppointmentsPage.jsx`, and `LoginPage.jsx`. |

## 3. Database Schema (PostgreSQL)

### Entity Relationship

```text
+-----------------------------------+          +----------------------------------------+
|             doctors               |          |              appointments              |
+-----------------------------------+          +----------------------------------------+
| id              SERIAL       PK   |<── 1:N ──| id               SERIAL           PK   |
| name            VARCHAR(120) NN   |          | patient_name     VARCHAR(120)     NN   |
| specialization  VARCHAR(120) NN   |          | patient_contact  VARCHAR(160)     NN   |
| phone           VARCHAR(30)  NN   |          | doctor_id        INTEGER          FK   |
| email           VARCHAR(160) UQ   |          | appointment_date DATE             NN   |
| availability    VARCHAR(200) NN   |          | start_time       TIME             NN   |
| is_active       BOOLEAN      NN   |          | duration_minutes INTEGER          NN   |
| created_at      TIMESTAMPTZ  NN   |          | reason           TEXT             NN   |
| updated_at      TIMESTAMPTZ  NN   |          | status           VARCHAR(20)      NN   |
+-----------------------------------+          | created_at       TIMESTAMPTZ      NN   |
                                               | updated_at       TIMESTAMPTZ      NN   |
                                               +----------------------------------------+
```

### Table 1: `doctors`

| Column | PostgreSQL Type | Constraints | Purpose |
| --- | --- | --- | --- |
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-incrementing doctor ID |
| `name` | `VARCHAR(120)` | `NOT NULL` | Full name (e.g. `Dr. Ayesha Tariq`) |
| `specialization` | `VARCHAR(120)` | `NOT NULL` | Dental specialty (e.g. `Orthodontics`, `Endodontics`, `General Dentistry`) |
| `phone` | `VARCHAR(30)` | `NOT NULL` | Clinic/direct phone number |
| `email` | `VARCHAR(160)` | `NOT NULL UNIQUE` | Unique clinic email (enforced case-insensitively on write + unique index) |
| `availability` | `VARCHAR(200)` | `NOT NULL` | Working schedule (e.g. `Mon–Fri, 09:00–17:00`) |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Whether the doctor can accept new appointments |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last updated timestamp |

### Table 2: `appointments`

| Column | PostgreSQL Type | Constraints | Purpose |
| --- | --- | --- | --- |
| `id` | `SERIAL` | `PRIMARY KEY` | Auto-incrementing appointment ID |
| `patient_name` | `VARCHAR(120)` | `NOT NULL` | Patient full name |
| `patient_contact` | `VARCHAR(160)` | `NOT NULL` | Patient phone number or email |
| `doctor_id` | `INTEGER` | `NOT NULL REFERENCES doctors(id) ON DELETE RESTRICT` | Assigned doctor; prevents orphan appointments and blocks deleting a doctor with existing appointments |
| `appointment_date` | `DATE` | `NOT NULL` | Appointment calendar date (`YYYY-MM-DD`) |
| `start_time` | `TIME` | `NOT NULL` | Appointment start time (`HH:MM`, 24-hour) |
| `duration_minutes` | `INTEGER` | `NOT NULL DEFAULT 30 CHECK (duration_minutes >= 15 AND duration_minutes <= 240)` | Slot length in minutes (default 30 min) |
| `reason` | `TEXT` | `NOT NULL` | Clinical reason / visit notes (e.g. `Routine scaling & polishing`) |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled'))` | Lifecycle status |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | Last updated timestamp |

### Indexes

- `idx_appointments_doctor_date` on `appointments(doctor_id, appointment_date)` — speeds up overlap checks and per-doctor schedules.
- `idx_appointments_status` on `appointments(status)` — speeds up status filtering and pending counts.
- `idx_appointments_date_time` on `appointments(appointment_date, start_time)` — speeds up Dashboard upcoming/today queries.

## 4. Appointment Integrity & Overlap Rule

Before creating (`POST /api/appointments`) or updating (`PUT /api/appointments/:id`) an appointment, `appointmentService.js` enforces three rules in order:

1. **Valid Doctor Reference:** Look up `doctor_id` in `doctors`. If no row exists, throw `404 Not Found` (`DOCTOR_NOT_FOUND`).
2. **Active Doctor Check:** When creating a new appointment (or reassigning to a different doctor on edit), if `doctor.is_active === false`, throw `400 Bad Request` (`DOCTOR_INACTIVE`) explaining that inactive doctors cannot be assigned new appointments.
3. **Time-Slot Overlap Prevention:**
   - If the new/updated appointment has `status = 'cancelled'`, skip overlap checking (a cancelled booking does not hold a slot).
   - Otherwise, check whether any **non-cancelled** appointment for the same `doctor_id` on the same `appointment_date` overlaps the requested window `[new_start, new_end)`:
     - Two time ranges overlap if and only if: `existing_start < new_end AND new_start < existing_end`.
     - Back-to-back slots (e.g. `10:00–10:30` and `10:30–11:00`) are **allowed** because `10:30 < 10:30` is false.
     - On `PUT /api/appointments/:id`, exclude the current appointment (`AND id <> $excludeId`) so editing a patient's reason or status does not conflict with itself.
   - Exact SQL check:
     ```sql
     SELECT id, patient_name, start_time, duration_minutes
     FROM appointments
     WHERE doctor_id = $1
       AND appointment_date = $2
       AND status <> 'cancelled'
       AND ($5::int IS NULL OR id <> $5)
       AND start_time < ($3::time + make_interval(mins => $4))
       AND $3::time < (start_time + make_interval(mins => duration_minutes))
     LIMIT 1;
     ```
   - If a row is returned, throw `409 Conflict` (`APPOINTMENT_OVERLAP`) with the conflicting time range so the user immediately sees why the slot was rejected.

## 5. Centralized Error Handling

Every backend error flows through one Express error handler (`backend/src/middleware/errorHandler.js`):

1. **Known Business/Validation Errors (`AppError`):** Route handlers and services throw `new AppError(statusCode, code, message, details)`.
2. **Malformed JSON Body:** Express `SyntaxError` from `express.json()` is converted to `400 Bad Request` (`INVALID_JSON`).
3. **PostgreSQL Error Codes (safety net):**
   - `23505` (unique violation, e.g. duplicate doctor email) → `409 Conflict` (`DUPLICATE_ENTRY`)
   - `23503` (foreign key violation, e.g. deleting a doctor who has appointments or invalid `doctor_id`) → `409 Conflict` or `400 Bad Request`
   - `22P02` (invalid integer/date/time syntax) → `400 Bad Request` (`INVALID_INPUT`)
4. **Unexpected Server Errors:** Logged server-side with `console.error`, while returning a safe `500 Internal Server Error` (`INTERNAL_ERROR`) JSON response without leaking SQL internals or stack traces.

Every error response uses the exact same shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please fix the highlighted fields.",
    "details": {
      "email": "Enter a valid email address."
    }
  }
}
```

## 6. Frontend Design System & Protected Route Plan

- **Visual Direction:** Calm modern dental practice — chalk background (`#F7F9F9`), white cards/tables (`#FFFFFF`), deep clinical spruce-teal primary (`#0F5C5C`), charcoal text (`#122023`), muted slate secondary (`#54656A`), hairline borders (`#DCE4E5`). Status badges use soft tinted fills with accessible dark text (Confirmed = spruce green, Pending = amber, Completed = neutral slate, Cancelled = crimson).
- **Layout:** Left sidebar (`240px` on desktop, slide-over drawer on mobile) + sticky page header + max-width `1200px` main workspace. All headings left-aligned, sentence case, clean breathing room.
- **Protected Page Structure (`ProtectedRoute`):** Wraps `/dashboard`, `/doctors`, and `/appointments`. Uses a lightweight clinic staff session stored in `localStorage` (initialized as signed-in demo staff `Reception Desk` so reviewers land straight on `/dashboard`, with a Sign Out button in the sidebar that routes to `/login` and lets them verify the protected route guard and sign back in with 1 click).

## 7. Render Deployment Plan

To keep deployment simple, fast, and free of cross-origin (CORS) issues, we deploy **one Render Web Service + one Render PostgreSQL database** configured via a root `render.yaml` Blueprint:

1. **Database:** Render Managed PostgreSQL (`dental-clinic-db`, free tier), which automatically injects `DATABASE_URL` into the web service environment.
2. **Build Command (on Render):**
   ```bash
   npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend
   ```
3. **Start Command (on Render):**
   ```bash
   npm start --prefix backend
   ```
4. **How Production Serving Works:**
   - Express serves all `/api/*` endpoints first.
   - Express serves static assets from `frontend/dist`.
   - Any non-`/api` `GET` route (`/dashboard`, `/doctors`, `/appointments`, `/login`) falls back to `frontend/dist/index.html` so direct URL refreshes work cleanly with `react-router-dom`.
5. **Health Check:** Render pings `GET /api/health`, which runs `SELECT 1` against PostgreSQL and returns `200 OK`.
