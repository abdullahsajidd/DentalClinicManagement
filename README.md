# Dental Clinic Management System

A full-stack Dental Clinic Management System built with **React + Vite**, **Node.js + Express**, and **PostgreSQL**, deployed on **Render**. Clinic staff can monitor daily metrics on the dashboard and manage doctors and patient appointments with full CRUD operations, validation, and appointment time-slot overlap prevention.

## Links

- **Live Deployment (Render):** https://brightsmile-dental-clinic-ly9r.onrender.com
- **Health Check:** https://brightsmile-dental-clinic-ly9r.onrender.com/api/health
- **GitHub Repository (`develop`):** https://github.com/abdullahsajidd/DentalClinicManagement/tree/develop
- **Loom Walkthrough (Part 1 — App, CRUD & APIs):** https://www.loom.com/share/f3e9c535dbe2447481f7bacb4b817ef6
- **Loom Walkthrough (Part 2 — Appointments, Overlap & Code):** https://www.loom.com/share/5f77f5a7675f4c54aabc9a35a1ee6361

## Planning & Technical Documentation

- [AGENTS.md](./AGENTS.md) — Engineering rules, folder layout, design tokens, and git workflow
- [docs/SPEC.md](./docs/SPEC.md) — Requirements checklist defining done
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System design, database schema, overlap rule, error handling, and Render plan
- [docs/API.md](./docs/API.md) — Complete REST API contract with request/response and error examples
- [docs/TASKS.md](./docs/TASKS.md) — Ordered implementation phases
- [docs/DECISIONS.md](./docs/DECISIONS.md) — Architecture decisions and tradeoffs
- [docs/TESTING.md](./docs/TESTING.md) — Manual test cases and known limitations

## Tech Stack

- **Frontend:** React, Vite, `react-router-dom`, responsive CSS with design tokens
- **Backend:** Node.js, Express, `pg` (parameterized SQL)
- **Database:** PostgreSQL
- **Hosting:** Render (single Web Service + Render PostgreSQL)

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env` to Git):

```bash
cp .env.example .env
```

| Variable | Required | Example / Default | Purpose |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | Runtime mode (`development` or `production`) |
| `PORT` | No | `5001` | Express server port (`Render` sets this automatically) |
| `DATABASE_URL` | Yes | `postgresql://postgres:postgres@localhost:5432/dental_clinic` | PostgreSQL connection string |
| `CLIENT_ORIGIN` | Dev only | `http://localhost:5173` | Allowed CORS origin during local Vite development |
| `VITE_API_BASE_URL` | No | *(empty — uses `/api`)* | Optional API base override if frontend and backend are hosted on separate origins |

## Local Setup & Running the App

```bash
# 1. Clone the repository and switch to develop
git clone https://github.com/abdullahsajidd/DentalClinicManagement.git
cd DentalClinicManagement
git checkout develop

# 2. Configure environment variables
cp .env.example .env
# Edit .env and set DATABASE_URL to your PostgreSQL connection string

# 3. Install dependencies
npm install
npm install --prefix backend
npm install --prefix frontend

# 4. Run database schema + seed (also runs automatically on server startup)
npm run db:seed --prefix backend

# 5. Start backend and React Vite dev server
npm run dev
```

- Frontend (Vite): `http://localhost:5173` (routes: `/dashboard`, `/doctors`, `/appointments`)
- Backend API: `http://localhost:5001/api`

## Database Setup (PostgreSQL)

1. Create a PostgreSQL database locally (e.g. `createdb dental_clinic`) or provision a free Render PostgreSQL instance and copy its External/Internal `DATABASE_URL` into `.env`.
2. On startup (or via `npm run db:seed --prefix backend`), `backend/src/db/init.js` runs:
   - `backend/src/db/schema.sql` — creates `doctors` and `appointments` tables, foreign key (`ON DELETE RESTRICT`), status/duration checks, and indexes.
   - `backend/src/db/seed.sql` — inserts starter doctors and appointments only if `doctors` is empty (safe to restart repeatedly).

## Example API Endpoints

Full contract and error examples are in [docs/API.md](./docs/API.md).

```bash
# Health check
curl http://localhost:5001/api/health

# Dashboard summary
curl http://localhost:5001/api/dashboard

# List doctors (with optional search & active filter)
curl "http://localhost:5001/api/doctors?search=ortho&active=true"

# Create a doctor
curl -X POST http://localhost:5001/api/doctors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. Bilal Mahmood",
    "specialization": "Orthodontics",
    "phone": "+92 321 5550199",
    "email": "bilal.mahmood@brightsmile.clinic",
    "availability": "Mon-Sat, 11:00-19:00",
    "is_active": true
  }'

# List appointments (filter by status, doctor_id, date, or search)
curl "http://localhost:5001/api/appointments?status=pending"

# Create an appointment (blocks invalid/inactive doctors and overlapping times)
curl -X POST http://localhost:5001/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "patient_name": "Zara Malik",
    "patient_contact": "+92 333 9876543",
    "doctor_id": 1,
    "appointment_date": "2026-12-18",
    "start_time": "14:00",
    "duration_minutes": 30,
    "reason": "Tooth sensitivity consultation",
    "status": "pending"
  }'

# Update appointment status
curl -X PATCH http://localhost:5001/api/appointments/1/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "confirmed" }'
```

## Production Deployment (Render)

Configured via `render.yaml`:
- **Build Command:** `npm install --prefix backend && npm install --prefix frontend --include=dev && npm run build --prefix frontend`
- **Start Command:** `npm start --prefix backend`
- **Health Check Path:** `/api/health`
- **Environment:** `NODE_ENV=production` and `DATABASE_URL` linked from the Render PostgreSQL instance.
