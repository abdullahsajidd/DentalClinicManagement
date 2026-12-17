# AGENTS.md — Working Rules for Dental Clinic Management System

This file defines the engineering, design, and git rules for this repository. Every change — whether written by a human or assisted by AI — must follow these rules so the codebase stays small, readable, secure, and easy to explain during a live code walkthrough.

## 1. Tech Stack (Locked)

- **Frontend:** React + Vite, `react-router-dom`, and plain responsive CSS with CSS custom properties (design tokens). No UI component frameworks (no MUI/Ant/Bootstrap) so every reusable component is clearly owned and explainable.
- **Backend:** Node.js + Express REST API serving JSON.
- **Database:** PostgreSQL using the official `pg` driver with parameterized SQL queries (`$1, $2, ...`). No heavy ORM so every table, constraint, and query is transparent and easy to walk through.
- **Hosting:** Render (single Web Service serving the built React app + `/api/*`, connected to a Render PostgreSQL database).
- **Version Control:** GitHub public repository. **Work on the `develop` branch only.**

## 2. Folder Structure

```text
dental-clinic-management/
├── AGENTS.md
├── README.md
├── .env.example
├── render.yaml                  # Added in Deployment phase
├── docs/
│   ├── SPEC.md
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── TASKS.md
│   ├── DECISIONS.md
│   └── TESTING.md
├── backend/                     # Added in Phase 1+
│   ├── package.json
│   └── src/
│       ├── server.js            # Express app bootstrap, static serving, startup
│       ├── config/
│       │   └── env.js           # Reads & validates environment variables
│       ├── db/
│       │   ├── pool.js          # PostgreSQL connection pool
│       │   ├── schema.sql       # CREATE TABLE + constraints + indexes
│       │   ├── seed.sql         # Idempotent seed data for doctors & appointments
│       │   └── init.js          # Runs schema + seed safely on startup
│       ├── middleware/
│       │   ├── appError.js      # Custom AppError(statusCode, code, message, details)
│       │   ├── notFound.js      # 404 JSON handler for unknown /api routes
│       │   └── errorHandler.js  # Centralized Express error middleware
│       ├── validators/
│       │   ├── doctorValidator.js
│       │   └── appointmentValidator.js
│       ├── services/
│       │   ├── doctorService.js
│       │   ├── appointmentService.js
│       │   └── dashboardService.js
│       └── routes/
│           ├── healthRoutes.js
│           ├── doctorRoutes.js
│           ├── appointmentRoutes.js
│           └── dashboardRoutes.js
└── frontend/                    # Added in Phase 1+
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx              # Route definitions & ProtectedRoute wrapper
        ├── styles/
        │   ├── tokens.css       # Colors, spacing, radii, typography, shadows
        │   └── global.css       # Reset, base layout, accessibility, reduced-motion
        ├── services/
        │   └── api.js           # Single HTTP client for all /api/* calls
        ├── components/
        │   ├── layout/          # AppLayout, Sidebar, PageHeader, ProtectedRoute
        │   ├── ui/              # Button, Card, StatCard, Badge, Modal, ConfirmDialog,
        │   │                    # Table, FormField, StateDisplay, Toast
        │   ├── doctors/         # DoctorForm, DoctorDetailModal
        │   └── appointments/    # AppointmentForm
        └── pages/
            ├── DashboardPage.jsx
            ├── DoctorsPage.jsx
            ├── AppointmentsPage.jsx
            └── LoginPage.jsx
```

## 3. Architecture & Coding Conventions

- **Deep, simple modules:** Keep route handlers thin (parse request, call service, return JSON). Put SQL queries and business rules (like appointment overlap checks and active-doctor checks) inside `backend/src/services/`. Put pure input checks inside `backend/src/validators/`.
- **Service layer rule (Frontend):** All `fetch()` calls live in `frontend/src/services/api.js`. Pages and components must never call `fetch()` directly or hard-code backend URLs.
- **Reusable components rule:** Shared UI primitives (`Button`, `Card`, `StatCard`, `Badge`, `Modal`, `ConfirmDialog`, `Table`, `FormField`, `StateDisplay`, `Toast`) live in `frontend/src/components/ui/`. Every component accepts props and contains zero hard-coded doctor or appointment data.
- **Data-backed page states:** Every page that loads data (`/dashboard`, `/doctors`, `/appointments`) must clearly handle **loading**, **empty**, **success**, and **error** (with retry) states.
- **Mutation discipline:** Validate on both frontend and backend. Ask for explicit confirmation (`ConfirmDialog`) before any destructive delete. Refresh visible lists (and dashboard stats when navigating) after every create, update, or delete.
- **Centralized backend errors:** Never return raw stack traces or ad-hoc error shapes. Throw `AppError` and let `errorHandler.js` format every failure as `{ "error": { "code", "message", "details" } }` with the right HTTP status code (`400`, `404`, `409`, `500`).
- **Parameterized SQL only:** Always pass user values via `$1, $2, ...` bindings in `pg`. Never concatenate strings into SQL.
- **No dead code or silent fallbacks:** Do not leave unused variables, commented-out blocks, or swallowed `catch` errors.
- **Plain-English readability:** Prefer clear, descriptive names (`hasOverlappingAppointment`, `formatTimeSlot`) over clever one-liners so every file is easy to read and explain live.

## 4. UI & Design-Engineering Standards

- **Intentional clinical visual identity:** Calm, high-trust modern dental practice aesthetic — crisp chalk canvas (`#F7F9F9`), white surfaces (`#FFFFFF`), deep spruce-teal primary (`#0F5C5C`), cool charcoal ink (`#122023`), muted slate secondary (`#54656A`), hairline borders (`#DCE4E5`), and purposeful status colors only where they encode meaning.
- **Typography & numerals:** `Plus Jakarta Sans` in sentence case (avoid generic all-caps eyebrow labels). Use `font-variant-numeric: tabular-nums` on all stat counters, dates, times, and phone numbers so columns align cleanly. Use `text-wrap: balance` on headings and `text-wrap: pretty` on short descriptions.
- **Accessible dialogs & controls:** Build `Modal` and `ConfirmDialog` using the native HTML `<dialog>` element (`showModal()`) for built-in Escape handling, focus management, and backdrop support. Keep interactive button hit areas at least `40x40px` (`44x44px` on touch/icon buttons).
- **CSS polish:** Use concentric border radii on nested containers, explicit `transition-property` rules (never `transition: all`), subtle tactile press states, visible `:focus-visible` rings, and `@media (prefers-reduced-motion: reduce)`.
- **Microcopy:** Active voice and clear labels ("Add doctor", "Save changes", "Delete doctor") — never generic "Submit" buttons or vague error text.

## 5. Secrets & Environment Safety

- **Never commit secrets:** Do not commit `.env`, database URLs, passwords, or API keys.
- **Always maintain `.env.example`:** Every environment variable read by `backend/src/config/env.js` or Vite (`VITE_*`) must be documented in `.env.example` with safe placeholder values.

## 6. Git Workflow

- **Branch:** Work only on `develop`. Do not commit directly to `main`.
- **Commit cadence:** Make one focused, self-contained commit after every completed task or planning document.
- **Commit messages:** Short, imperative first line describing what changed (e.g., `Add database schema and seed script for doctors and appointments`), never vague messages like `WIP` or `fix`.
