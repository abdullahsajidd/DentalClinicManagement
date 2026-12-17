# API.md — REST API Contract

Base path: `/api`
- Local development backend: `http://localhost:5000/api` (proxied automatically by Vite from `http://localhost:5173/api`)
- Production (Render): `https://<your-render-service>.onrender.com/api`

All request and response bodies use `Content-Type: application/json`.

## Standard Response Shapes

### Success (Single Item)
```json
{
  "data": { "...": "..." }
}
```

### Success (List)
```json
{
  "data": [ { "...": "..." } ],
  "meta": {
    "count": 1
  }
}
```

### Error (All 4xx / 5xx)
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Plain-English explanation of what went wrong.",
    "details": {
      "field_name": "Specific reason for this field."
    }
  }
}
```

### HTTP Status Codes Used

| Code | Meaning | When Returned |
| --- | --- | --- |
| `200` | OK | Successful `GET`, `PUT`, `PATCH`, or `DELETE` |
| `201` | Created | Successful `POST` creating a doctor or appointment |
| `400` | Bad Request | Validation failure, malformed JSON, invalid ID format, or inactive doctor on new booking |
| `404` | Not Found | Doctor, appointment, or API route does not exist |
| `409` | Conflict | Duplicate doctor email, overlapping appointment time slot, or deleting a doctor who still has appointments |
| `500` | Internal Server Error | Unexpected database or runtime failure |

---

## 1. Health & Dashboard

### `GET /api/health`
Verifies that the Express server is running and PostgreSQL responds to `SELECT 1`.

**Success (`200 OK`):**
```json
{
  "status": "ok",
  "database": "postgresql",
  "timestamp": "2026-12-17T13:30:00.000Z"
}
```

**Database Unavailable (`503 Service Unavailable`):**
```json
{
  "error": {
    "code": "DATABASE_UNAVAILABLE",
    "message": "Database connection check failed."
  }
}
```

---

### `GET /api/dashboard`
Returns clinic summary metrics and the next/recent appointments for `/dashboard`.

**Success (`200 OK`):**
```json
{
  "data": {
    "stats": {
      "totalDoctors": 6,
      "activeDoctors": 5,
      "upcomingAppointments": 7,
      "todaysAppointments": 3,
      "pendingAppointments": 4
    },
    "recentAppointments": [
      {
        "id": 1,
        "patient_name": "Hamza Siddiqui",
        "patient_contact": "+92 300 4112233",
        "doctor_id": 1,
        "doctor_name": "Dr. Ayesha Tariq",
        "doctor_specialization": "General Dentistry",
        "appointment_date": "2026-12-17",
        "start_time": "10:00",
        "duration_minutes": 30,
        "reason": "Routine scaling and checkup",
        "status": "confirmed"
      }
    ]
  }
}
```

---

## 2. Doctors (`/api/doctors`)

### `GET /api/doctors`
Lists all doctors ordered alphabetically by `name`.

**Optional Query Parameters:**
- `search` — case-insensitive match against `name`, `specialization`, or `email`
- `active` — `true` or `false` to filter by `is_active`

**Success (`200 OK`):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Dr. Ayesha Tariq",
      "specialization": "General Dentistry",
      "phone": "+92 300 5550101",
      "email": "ayesha.tariq@brightsmile.clinic",
      "availability": "Mon-Fri, 09:00-17:00",
      "is_active": true,
      "appointment_count": 3,
      "created_at": "2026-12-17T08:00:00.000Z",
      "updated_at": "2026-12-17T08:00:00.000Z"
    }
  ],
  "meta": {
    "count": 1
  }
}
```

---

### `GET /api/doctors/:id`
Returns a single doctor along with their scheduled appointments (used by the Doctor Detail modal).

**Success (`200 OK`):**
```json
{
  "data": {
    "id": 1,
    "name": "Dr. Ayesha Tariq",
    "specialization": "General Dentistry",
    "phone": "+92 300 5550101",
    "email": "ayesha.tariq@brightsmile.clinic",
    "availability": "Mon-Fri, 09:00-17:00",
    "is_active": true,
    "created_at": "2026-12-17T08:00:00.000Z",
    "updated_at": "2026-12-17T08:00:00.000Z",
    "appointments": [
      {
        "id": 1,
        "patient_name": "Hamza Siddiqui",
        "patient_contact": "+92 300 4112233",
        "appointment_date": "2026-12-17",
        "start_time": "10:00",
        "duration_minutes": 30,
        "reason": "Routine scaling and checkup",
        "status": "confirmed"
      }
    ]
  }
}
```

**Not Found (`404 Not Found`):**
```json
{
  "error": {
    "code": "DOCTOR_NOT_FOUND",
    "message": "Doctor with ID 999 was not found."
  }
}
```

---

### `POST /api/doctors`
Creates a new doctor.

**Request Body:**
```json
{
  "name": "Dr. Bilal Mahmood",
  "specialization": "Orthodontics",
  "phone": "+92 321 5550199",
  "email": "bilal.mahmood@brightsmile.clinic",
  "availability": "Mon-Sat, 11:00-19:00",
  "is_active": true
}
```

**Success (`201 Created`):**
```json
{
  "data": {
    "id": 7,
    "name": "Dr. Bilal Mahmood",
    "specialization": "Orthodontics",
    "phone": "+92 321 5550199",
    "email": "bilal.mahmood@brightsmile.clinic",
    "availability": "Mon-Sat, 11:00-19:00",
    "is_active": true,
    "created_at": "2026-12-17T13:35:00.000Z",
    "updated_at": "2026-12-17T13:35:00.000Z"
  }
}
```

**Validation Error (`400 Bad Request`):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the doctor details.",
    "details": {
      "name": "Doctor name is required.",
      "email": "Enter a valid email address.",
      "phone": "Phone number must be at least 7 characters."
    }
  }
}
```

**Duplicate Email (`409 Conflict`):**
```json
{
  "error": {
    "code": "DUPLICATE_EMAIL",
    "message": "A doctor with this email address already exists.",
    "details": {
      "email": "This email is already in use."
    }
  }
}
```

---

### `PUT /api/doctors/:id`
Updates an existing doctor's profile or active status.

**Request Body:** Same fields as `POST /api/doctors`.

**Success (`200 OK`):** Returns `{ "data": { ...updatedDoctor } }`.
**Errors:** `400` (validation error), `404` (`DOCTOR_NOT_FOUND`), `409` (`DUPLICATE_EMAIL`).

---

### `DELETE /api/doctors/:id`
Deletes a doctor by ID. Blocked if appointments still reference this doctor (`ON DELETE RESTRICT`).

**Success (`200 OK`):**
```json
{
  "data": {
    "id": 6
  },
  "message": "Doctor deleted successfully."
}
```

**Doctor Has Existing Appointments (`409 Conflict`):**
```json
{
  "error": {
    "code": "DOCTOR_HAS_APPOINTMENTS",
    "message": "Cannot delete a doctor who has existing appointments. Reassign or remove their appointments first, or mark the doctor inactive."
  }
}
```

---

## 3. Appointments (`/api/appointments`)

### `GET /api/appointments`
Lists appointments joined with doctor `name` and `specialization`, ordered by `appointment_date ASC, start_time ASC`.

**Optional Query Parameters:**
- `status` — `pending`, `confirmed`, `completed`, or `cancelled`
- `doctor_id` — integer doctor ID
- `date` — exact date (`YYYY-MM-DD`)
- `search` — case-insensitive match against `patient_name`, `patient_contact`, `reason`, or doctor `name`

**Success (`200 OK`):**
```json
{
  "data": [
    {
      "id": 1,
      "patient_name": "Hamza Siddiqui",
      "patient_contact": "+92 300 4112233",
      "doctor_id": 1,
      "doctor_name": "Dr. Ayesha Tariq",
      "doctor_specialization": "General Dentistry",
      "appointment_date": "2026-12-17",
      "start_time": "10:00",
      "duration_minutes": 30,
      "reason": "Routine scaling and checkup",
      "status": "confirmed",
      "created_at": "2026-12-17T08:05:00.000Z",
      "updated_at": "2026-12-17T08:05:00.000Z"
    }
  ],
  "meta": {
    "count": 1
  }
}
```

---

### `GET /api/appointments/:id`
Returns a single appointment with doctor info.

**Success (`200 OK`):** `{ "data": { ...appointment } }`
**Not Found (`404 Not Found`):**
```json
{
  "error": {
    "code": "APPOINTMENT_NOT_FOUND",
    "message": "Appointment with ID 999 was not found."
  }
}
```

---

### `POST /api/appointments`
Creates a new appointment after checking field validity, doctor existence, doctor active status, and time-slot overlap.

**Request Body:**
```json
{
  "patient_name": "Zara Malik",
  "patient_contact": "+92 333 9876543",
  "doctor_id": 1,
  "appointment_date": "2026-12-18",
  "start_time": "14:00",
  "duration_minutes": 30,
  "reason": "Tooth sensitivity consultation",
  "status": "pending"
}
```

**Success (`201 Created`):** Returns `{ "data": { ...createdAppointmentWithDoctorInfo } }`.

**Validation Error (`400 Bad Request`):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please correct the appointment details.",
    "details": {
      "patient_name": "Patient name is required.",
      "appointment_date": "Use YYYY-MM-DD date format.",
      "start_time": "Use HH:MM 24-hour time format.",
      "status": "Status must be pending, confirmed, completed, or cancelled."
    }
  }
}
```

**Invalid Doctor (`404 Not Found`):**
```json
{
  "error": {
    "code": "DOCTOR_NOT_FOUND",
    "message": "Selected doctor does not exist.",
    "details": {
      "doctor_id": "Please choose a valid doctor."
    }
  }
}
```

**Inactive Doctor (`400 Bad Request`):**
```json
{
  "error": {
    "code": "DOCTOR_INACTIVE",
    "message": "Cannot book an appointment with an inactive doctor.",
    "details": {
      "doctor_id": "This doctor is currently inactive."
    }
  }
}
```

**Overlapping Time Slot (`409 Conflict`):**
```json
{
  "error": {
    "code": "APPOINTMENT_OVERLAP",
    "message": "Dr. Ayesha Tariq already has an appointment from 14:00 to 14:30 on 2026-12-18.",
    "details": {
      "start_time": "Selected time overlaps an existing booking for this doctor."
    }
  }
}
```

---

### `PUT /api/appointments/:id`
Updates an existing appointment. Re-runs all validation and overlap checks (excluding its own `id`).

**Request Body:** Same fields as `POST /api/appointments`.
**Success (`200 OK`):** Returns `{ "data": { ...updatedAppointmentWithDoctorInfo } }`.
**Errors:** `400`, `404`, `409` (`APPOINTMENT_OVERLAP`).

---

### `PATCH /api/appointments/:id/status`
Quickly updates only the `status` of an appointment (used by the inline status dropdown on `/appointments`). If moving a `cancelled` appointment back to `pending` or `confirmed`, re-runs the overlap check so the slot cannot be double-booked.

**Request Body:**
```json
{
  "status": "confirmed"
}
```

**Success (`200 OK`):** Returns `{ "data": { ...updatedAppointmentWithDoctorInfo } }`.
**Errors:** `400` (invalid status), `404` (`APPOINTMENT_NOT_FOUND`), `409` (`APPOINTMENT_OVERLAP`).

---

### `DELETE /api/appointments/:id`
Permanently deletes an appointment.

**Success (`200 OK`):**
```json
{
  "data": {
    "id": 10
  },
  "message": "Appointment deleted successfully."
}
```

**Not Found (`404 Not Found`):** `{ "error": { "code": "APPOINTMENT_NOT_FOUND", "message": "Appointment with ID 999 was not found." } }`
