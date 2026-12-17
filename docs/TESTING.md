# TESTING.md — Manual Test Plan & Verification Checklist

Run every test case below after implementation (locally and again on the live Render deployment) and record the outcome in the **Result** and **Notes** columns.

## 1. Health & Dashboard Tests

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-01 | Health API | Send `GET /api/health` | Returns HTTP `200` with `{ "status": "ok", "database": "postgresql", "timestamp": "..." }` | | |
| T-02 | Dashboard Load | Open `/` in browser | Redirects to `/dashboard`; shows loading state briefly, then 4 stat cards (Total Doctors, Upcoming, Today's, Pending) and Recent/Upcoming Appointments list | | |
| T-03 | Dashboard Accuracy | Compare card numbers against seeded doctors & appointments | Counts match actual DB records; stat numbers use aligned tabular digits | | |
| T-04 | Navigation | Click Dashboard, Doctors, Appointments in sidebar | URL updates to `/dashboard`, `/doctors`, `/appointments` with active nav highlight and zero console errors | | |
| T-05 | Protected Route | Click Sign Out in sidebar, then visit `/doctors` directly | Redirects to `/login`; clicking "Enter Clinic Portal" restores access and loads `/dashboard` | | |

## 2. Doctors CRUD & Validation Tests (`/doctors`)

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-06 | Doctors List | Open `/doctors` | Seeded doctors render with name, specialization, phone, email, availability, and Active/Inactive badge | | |
| T-07 | Search & Filter | Type a specialty (e.g. `Ortho`) in search; switch Active/Inactive filter | Table filters accurately; searching a non-matching term (`zzzzz`) shows clean Empty State with option to clear filter | | |
| T-08 | Add Doctor Validation | Open Add Doctor modal and submit blank form or invalid email | Frontend shows inline field errors and blocks submit; invalid `POST /api/doctors` via `curl` returns `400` with field-level `details` | | |
| T-09 | Create Doctor | Fill valid details and click "Save doctor" | `POST /api/doctors` returns `201`; modal closes; success toast appears; list refreshes showing the new doctor; persists after page reload | | |
| T-10 | Duplicate Email | Try adding another doctor with an existing email | Backend returns `409 Conflict`; form displays clear inline error on the email field | | |
| T-11 | Doctor Detail View | Click "View" on a doctor with appointments | Detail modal shows full doctor profile plus their linked appointments list | | |
| T-12 | Edit Doctor | Edit doctor availability or toggle `is_active` off and save | `PUT /api/doctors/:id` returns `200`; badge and availability update immediately after refresh | | |
| T-13 | Delete Doctor (Blocked) | Click Delete on a doctor who has existing appointments, then confirm | Confirm dialog appears first; confirming returns `409 Conflict` with clear message explaining appointments must be cleared first | | |
| T-14 | Delete Doctor (Allowed) | Click Delete on a doctor with zero appointments (e.g. newly created doctor), then confirm | Confirm dialog appears; confirming calls `DELETE /api/doctors/:id` (`200`), shows success toast, and removes doctor from list | | |

## 3. Appointments CRUD, Overlap & Validation Tests (`/appointments`)

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-15 | Appointments List | Open `/appointments` | Seeded appointments render with patient name/contact, doctor name, date/time, duration, reason, and status badge | | |
| T-16 | Filters | Filter by Status (`pending`), by Doctor, by Date, and by Patient Search | List narrows accurately; unmatched filter combination renders clean Empty State | | |
| T-17 | Create Validation | Open Book Appointment modal and submit empty required fields | Frontend highlights missing fields; invalid `POST /api/appointments` via `curl` returns `400` with `details` | | |
| T-18 | Invalid / Inactive Doctor | Send `POST /api/appointments` with `doctor_id: 9999` and again with an inactive doctor's ID | Returns `404` (`DOCTOR_NOT_FOUND`) for missing ID and `400` (`DOCTOR_INACTIVE`) for inactive doctor | | |
| T-19 | Create Appointment | Book a valid slot for an active doctor and save | `POST /api/appointments` returns `201`; toast confirms creation; list refreshes and Dashboard counts update | | |
| T-20 | Overlap Prevention | Try booking the same doctor on the same date at an overlapping time (e.g. `10:15` when `10:00–10:30` exists) | Backend returns `409 Conflict` (`APPOINTMENT_OVERLAP`); form stays open and displays the exact conflicting time range | | |
| T-21 | Back-to-Back Allowed | Book the same doctor right after an existing slot (e.g. `10:30–11:00` after `10:00–10:30`) | Succeeds with `201 Created` (adjacent slots do not overlap) | | |
| T-22 | Edit Appointment | Edit reason/time of an existing appointment without conflicting with itself | `PUT /api/appointments/:id` returns `200`; updated details persist after reload | | |
| T-23 | Status Update | Change appointment status from `pending` to `confirmed` or `cancelled` | `PATCH /api/appointments/:id/status` returns `200`; badge updates; cancelling frees that time slot for new bookings | | |
| T-24 | Delete Appointment | Click Delete on an appointment, verify cancel aborts, then confirm delete | Cancel leaves row intact; Confirm calls `DELETE /api/appointments/:id` (`200`), shows toast, and refreshes list | | |

## 4. UI States, Accessibility & Production Deployment Tests

| ID | Area | Action | Expected Result | Result | Notes |
| --- | --- | --- | --- | --- | --- |
| T-25 | Error State & Retry | Stop backend server (or simulate network error) and reload `/doctors` or `/appointments` | Page renders Error State with plain message and working "Try again" button (no white screen crash) | | |
| T-26 | Modal Accessibility | Open any modal and press `Escape`; tab through form controls | `Escape` closes dialog; visible focus ring follows keyboard tab order | | |
| T-27 | Mobile Responsive | Resize viewport to `390px` width across all 3 pages | Sidebar collapses to mobile drawer; tables/cards remain readable with no horizontal overflow clipping | | |
| T-28 | Render Live Check | Open deployed Render URL, hard-refresh `/doctors` and `/appointments`, check `/api/health`, create & reload an item | SPA routes load without `404`; `/api/health` returns `200`; new item persists in Render PostgreSQL | | |

## 5. Known Limitations

- **Demo Staff Session (No Multi-User Auth):** `ProtectedRoute` demonstrates protected navigation using a client-side staff session rather than password/JWT authentication. In production for a real clinic, this should be upgraded to session cookies or JWTs with role-based access control.
- **Single Clinic Timezone:** `appointment_date` and `start_time` are stored as local clinic date/time values without per-branch timezone conversion, assuming one physical clinic location.
- **Availability Field is Free-Text:** Doctor `availability` (e.g. `"Mon-Fri, 09:00-17:00"`) is displayed to staff for reference rather than enforced programmatically as working-hours rules; overlap detection checks actual booked appointments.
- **Free-Tier Render Cold Start:** Render's free Web Service spins down after inactivity, so the first request after idle periods may take 20–40 seconds to wake up before subsequent requests respond normally.
- **No Pagination Yet:** Current endpoints return all filtered records, which is fast for small-to-medium clinics but should add `limit`/`offset` pagination before scaling to thousands of historical appointments.
