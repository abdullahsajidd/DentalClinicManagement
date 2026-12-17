# TESTING.md — Manual Test Plan & Verification Checklist

Run every test case below after implementation (locally and again on the live Render deployment) and record the outcome in the **Result** and **Notes** columns.

## 1. Health & Dashboard Tests

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-01 | Health API | Send `GET /api/health` | Returns HTTP `200` with `{ "status": "ok", "database": "postgresql", "timestamp": "..." }` | Pass | Local production mode returned `200` with `"database": "postgresql"`. |
| T-02 | Dashboard Load | Open `/` in browser | Redirects to `/dashboard`; shows loading state briefly, then 4 stat cards (Total Doctors, Upcoming, Today's, Pending) and Recent/Upcoming Appointments list | Pass | Live Render: `/` redirected to `/dashboard`. Four cards showed 6, 7, 3, 4. "Loading clinic overview" appeared during navigation. |
| T-03 | Dashboard Accuracy | Compare card numbers against seeded doctors & appointments | Counts match actual DB records; stat numbers use aligned tabular digits | Pass | API matched seed: 6 doctors (5 active), 7 upcoming, 3 today, 4 pending; `.tabular-nums` used on values. |
| T-04 | Navigation | Click Dashboard, Doctors, Appointments in sidebar | URL updates to `/dashboard`, `/doctors`, `/appointments` with active nav highlight and zero console errors | Pass | Sidebar NavLinks with blue active pill; all three routes returned `200` in production build. |
| T-05 | Protected Route | Click Sign Out in sidebar, then visit `/doctors` directly | Redirects to `/login`; clicking "Enter Clinic Portal" restores access and loads `/dashboard` | Pass | Sign Out clears session; `ProtectedRoute` redirects to `/login`; button restores session; `/login` route returns `200`. |

## 2. Doctors CRUD & Validation Tests (`/doctors`)

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-06 | Doctors List | Open `/doctors` | Seeded doctors render with name, specialization, phone, email, availability, and Active/Inactive badge | Pass | API returned 6 seeded doctors; table renders all fields and status badge. |
| T-07 | Search & Filter | Type a specialty (e.g. `Ortho`) in search; switch Active/Inactive filter | Table filters accurately; searching a non-matching term (`zzzzz`) shows clean Empty State with option to clear filter | Pass | `search=Ortho` returned 1 doctor; `search=zzzzz` returned 0 and drives the empty state with "Clear filters". |
| T-08 | Add Doctor Validation | Open Add Doctor modal and submit blank form or invalid email | Frontend shows inline field errors and blocks submit; invalid `POST /api/doctors` via `curl` returns `400` with field-level `details` | Pass | Blank `POST /api/doctors` returned `400 VALIDATION_ERROR` with `details`; client validation and inline errors present. |
| T-09 | Create Doctor | Fill valid details and click "Save doctor" | `POST /api/doctors` returns `201`; modal closes; success toast appears; list refreshes showing the new doctor; persists after page reload | Pass | Temp doctor `POST` returned `201`; toast, close, and refresh wired; temp doctor removed after test. |
| T-10 | Duplicate Email | Try adding another doctor with an existing email | Backend returns `409 Conflict`; form displays clear inline error on the email field | Pass | Duplicate email returned `409 DUPLICATE_EMAIL` with `details.email`; form maps it to the email field. |
| T-11 | Doctor Detail View | Click "View" on a doctor with appointments | Detail modal shows full doctor profile plus their linked appointments list | Pass | `GET /api/doctors/:id` returned Dr. Ayesha Tariq with 4 appointments; modal title is "Doctor details". |
| T-12 | Edit Doctor | Edit doctor availability or toggle `is_active` off and save | `PUT /api/doctors/:id` returns `200`; badge and availability update immediately after refresh | Pass | `PUT` returned `200` with updated availability on temp doctor. |
| T-13 | Delete Doctor (Blocked) | Click Delete on a doctor who has existing appointments, then confirm | Confirm dialog appears first; confirming returns `409 Conflict` with clear message explaining appointments must be cleared first | Pass | Live Render PostgreSQL 18 returns SQLSTATE `23001` for `ON DELETE RESTRICT`. Delete of Dr. Ayesha Tariq maps `23001` and `23503` to `409 DOCTOR_HAS_APPOINTMENTS`. She remains, with her appointments intact. |
| T-14 | Delete Doctor (Allowed) | Click Delete on a doctor with zero appointments (e.g. newly created doctor), then confirm | Confirm dialog appears; confirming calls `DELETE /api/doctors/:id` (`200`), shows success toast, and removes doctor from list | Pass | Temp doctor with zero appointments deleted (`200`); seed data restored to 6 doctors. |

## 3. Appointments CRUD, Overlap & Validation Tests (`/appointments`)

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-15 | Appointments List | Open `/appointments` | Seeded appointments render with patient name/contact, doctor name, date/time, duration, reason, and status badge | Pass | API returned 10 seeded rows; table shows all fields with a single tinted pill status select per row. |
| T-16 | Filters | Filter by Status (`pending`), by Doctor, by Date, and by Patient Search | List narrows accurately; unmatched filter combination renders clean Empty State | Pass | `status=pending` returned 4; `search=zzzzz` returned 0 (empty state); doctor/date filters send API params. |
| T-17 | Create Validation | Open Book Appointment modal and submit empty required fields | Frontend highlights missing fields; invalid `POST /api/appointments` via `curl` returns `400` with `details` | Pass | Blank `POST /api/appointments` returned `400` with `details`; client validation blocks submit. |
| T-18 | Invalid / Inactive Doctor | Send `POST /api/appointments` with `doctor_id: 9999` and again with an inactive doctor's ID | Returns `404` (`DOCTOR_NOT_FOUND`) for missing ID and `400` (`DOCTOR_INACTIVE`) for inactive doctor | Pass | `doctor_id: 999999` returned `404 DOCTOR_NOT_FOUND`; inactive doctor returned `400 DOCTOR_INACTIVE`. |
| T-19 | Create Appointment | Book a valid slot for an active doctor and save | `POST /api/appointments` returns `201`; toast confirms creation; list refreshes and Dashboard counts update | Pass | Temp appointment returned `201`; toast, refresh, and live dashboard query verified; temp rows cleaned up. |
| T-20 | Overlap Prevention | Try booking the same doctor on the same date at an overlapping time (e.g. `10:15` when `10:00–10:30` exists) | Backend returns `409 Conflict` (`APPOINTMENT_OVERLAP`); form stays open and displays the exact conflicting time range | Pass | `10:15` booking returned `409 APPOINTMENT_OVERLAP` naming `10:00 to 10:30`; alert scrolls into view. |
| T-21 | Back-to-Back Allowed | Book the same doctor right after an existing slot (e.g. `10:30–11:00` after `10:00–10:30`) | Succeeds with `201 Created` (adjacent slots do not overlap) | Pass | `10:30–11:00` booking returned `201`. |
| T-22 | Edit Appointment | Edit reason/time of an existing appointment without conflicting with itself | `PUT /api/appointments/:id` returns `200`; updated details persist after reload | Pass | `PUT` returned `200` with updated reason. |
| T-23 | Status Update | Change appointment status from `pending` to `confirmed` or `cancelled` | `PATCH /api/appointments/:id/status` returns `200`; badge updates; cancelling frees that time slot for new bookings | Pass | `PATCH` returned `200` for `confirmed` and `cancelled`; cancelled slot accepted a new `10:00` booking (`201`). |
| T-24 | Delete Appointment | Click Delete on an appointment, verify cancel aborts, then confirm delete | Cancel leaves row intact; Confirm calls `DELETE /api/appointments/:id` (`200`), shows toast, and refreshes list | Pass | `DELETE` returned `200`; delete is guarded by `ConfirmDialog` with toast and refresh. |

## 4. UI States, Accessibility & Production Deployment Tests

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-25 | Error State & Retry | Stop backend server (or simulate network error) and reload `/doctors` or `/appointments` | Page renders Error State with plain message and working "Try again" button (no white screen crash) | Pass | Live Render: a failed `GET /api/doctors` showed "Could not load doctors" and "Try again". Retry returned `200` and the 6 doctors. No white screen. |
| T-26 | Modal Accessibility | Open any modal and press `Escape`; tab through form controls | `Escape` closes dialog; visible focus ring follows keyboard tab order | Pass | Native `<dialog>` cancel handler closes on Escape; visible `:focus-visible` rings; modal animates with `@starting-style`. |
| T-27 | Mobile Responsive | Resize viewport to `390px` width across all 3 pages | Sidebar collapses to mobile drawer; tables/cards remain readable with no horizontal overflow clipping | Pass | Live at 390×844: drawer opens and closes, closed drawer has no shadow, page overflow is 0, and wide tables scroll inside the card. |
| T-28 | Render Live Check | Open deployed Render URL, hard-refresh `/doctors` and `/appointments`, check `/api/health`, create & reload an item | SPA routes load without `404`; `/api/health` returns `200`; new item persists in Render PostgreSQL | Pass | https://brightsmile-dental-clinic-ly9r.onrender.com — `/api/health` returned `200` with `"database": "postgresql"`. Direct loads of `/dashboard`, `/doctors`, `/appointments`, and `/login` returned `200` HTML. A created doctor and appointments survived hard reload, then the database was restored to 6 doctors and 10 appointments. |

## 5. Known Limitations

- **Demo Staff Session (No Multi-User Auth):** `ProtectedRoute` demonstrates protected navigation using a client-side staff session rather than password/JWT authentication. In production for a real clinic, this should be upgraded to session cookies or JWTs with role-based access control.
- **Single Clinic Timezone:** `appointment_date` and `start_time` are stored as local clinic date/time values without per-branch timezone conversion, assuming one physical clinic location.
- **Availability Field is Free-Text:** Doctor `availability` (e.g. `"Mon-Fri, 09:00-17:00"`) is displayed to staff for reference rather than enforced programmatically as working-hours rules; overlap detection checks actual booked appointments.
- **Free-Tier Render Cold Start:** Render's free Web Service spins down after inactivity, so the first request after idle periods may take 20–40 seconds to wake up before subsequent requests respond normally.
- **No Pagination Yet:** Current endpoints return all filtered records, which is fast for small-to-medium clinics but should add `limit`/`offset` pagination before scaling to thousands of historical appointments.
