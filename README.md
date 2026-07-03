# LeaveTrack — Employee Leave Management System

A full-stack MVP that digitizes employee leave requests: employees apply for
and track leave, managers review, approve, or reject requests with comments.

**Stack:** Python (FastAPI) backend · React (Vite + Tailwind) frontend · SQLite database

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Running the Application](#running-the-application)
- [Sample Login Credentials](#sample-login-credentials)
- [API Documentation](#api-documentation)
- [Assumptions](#assumptions)
- [Known Limitations](#known-limitations)
- [Future Enhancements](#future-enhancements)

---

## Project Overview

Employees can log in, apply for leave, track the status of past requests,
edit or cancel pending ones, and view a personal dashboard. Managers can log
in, see all pending requests, review details, approve or reject with
comments, and browse the full team's leave history. Role-based access is
enforced end-to-end: on the frontend via protected routes, and on the
backend via JWT-authenticated, role-checked API endpoints.

## Features

**Authentication**
- Email + password login, JWT access & refresh tokens
- Role-based access control (Employee / Manager)
- Protected routes on the frontend, protected endpoints on the backend
- Logout, session persistence, automatic token refresh on expiry

**Employee**
- Dashboard with request totals, leave balance, recent activity
- Apply for leave with client + server-side validation
- View, search, and filter leave history (by type/status)
- Edit or cancel pending requests
- View leave details, including manager comments on rejections

**Manager**
- Dashboard with team-wide totals and recent activity
- Pending approvals queue with approve/reject actions
- Reject requires a mandatory comment
- Search employees, filter/search all leave records
- View any employee's leave history

## Technology Stack

| Layer      | Technology                                             |
|------------|---------------------------------------------------------|
| Frontend   | React 18, Vite, React Router, Tailwind CSS, Axios        |
| Backend    | Python 3.11+, FastAPI, SQLAlchemy 2.0, Pydantic v2       |
| Auth       | JWT (access + refresh tokens) via `python-jose`, `passlib`/bcrypt |
| Database   | SQLite (file-based, zero setup — swappable for Postgres/MySQL) |
| API Docs   | Auto-generated Swagger/OpenAPI (FastAPI), Postman collection |

## Folder Structure

```
leave-management-system/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, exception handlers
│   │   ├── config.py        # Settings (env-driven)
│   │   ├── database.py      # SQLAlchemy engine/session
│   │   ├── models.py        # Employee, Leave ORM models
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── security.py      # Password hashing, JWT helpers
│   │   ├── deps.py          # Auth dependencies (current user, require_manager)
│   │   ├── seed.py          # Demo data seeding script
│   │   └── routers/
│   │       ├── auth.py
│   │       ├── employees.py
│   │       ├── leaves.py
│   │       └── dashboard.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance + endpoint wrappers
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # AuthContext (session state)
│   │   ├── pages/           # Route-level pages
│   │   ├── App.jsx          # Router configuration
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
├── docs/
│   └── API.md               # Endpoint reference (Swagger/OpenAPI is primary)
├── postman/
│   └── LeaveManagement.postman_collection.json
├── .gitignore
└── README.md
```

## Prerequisites

- **Python** 3.11 or later
- **Node.js** 18 or later (with npm)
- No external database server needed — SQLite is a local file.

## Environment Variables

**backend/.env** (copy from `backend/.env.example`):

| Variable                       | Description                              | Default                              |
|---------------------------------|--------------------------------------------|---------------------------------------|
| `DATABASE_URL`                  | SQLAlchemy connection string               | `sqlite:///./leave_management.db`     |
| `JWT_SECRET_KEY`                 | Secret used to sign JWTs — **change in production** | dev placeholder            |
| `JWT_ALGORITHM`                  | JWT signing algorithm                      | `HS256`                               |
| `ACCESS_TOKEN_EXPIRE_MINUTES`    | Access token lifetime                      | `30`                                   |
| `REFRESH_TOKEN_EXPIRE_DAYS`      | Refresh token lifetime                     | `7`                                    |
| `FRONTEND_ORIGIN`                | Allowed CORS origin                        | `http://localhost:5173`               |

**frontend/.env** (copy from `frontend/.env.example`):

| Variable              | Description               | Default                 |
|------------------------|----------------------------|--------------------------|
| `VITE_API_BASE_URL`     | Backend API base URL       | `http://localhost:8000` |

## Database Setup

No separate database server is required — SQLite creates a local file
automatically on first run. Tables are created on backend startup via
SQLAlchemy's `Base.metadata.create_all`.

To load demo data (recommended for first-time setup):

```bash
cd backend
python -m app.seed
```

This creates one manager and two employees with a handful of sample leave
requests (see [Sample Login Credentials](#sample-login-credentials)).

> To use PostgreSQL or MySQL instead, just change `DATABASE_URL` in
> `backend/.env` and install the relevant driver (e.g. `psycopg2-binary`).

## Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # adjust values if needed
python -m app.seed              # optional: load demo data
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`, with interactive docs
at `http://localhost:8000/docs`.

## Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env            # adjust VITE_API_BASE_URL if needed
npm run dev
```

The app will be available at `http://localhost:5173`.

## Running the Application

1. Start the backend (`uvicorn app.main:app --reload --port 8000`).
2. Start the frontend (`npm run dev` in `frontend/`).
3. Open `http://localhost:5173` and log in with a sample account below.

## Sample Login Credentials

| Role     | Email                  | Password       |
|----------|--------------------------|-----------------|
| Manager  | `manager@example.com`    | `Manager@123`   |
| Employee | `employee@example.com`   | `Employee@123`  |
| Employee | `priya@example.com`      | `Employee@123`  |

(Created by `python -m app.seed`; passwords are stored as bcrypt hashes.)

## API Documentation

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`
- Reference doc: [`docs/API.md`](docs/API.md)
- Postman collection: [`postman/LeaveManagement.postman_collection.json`](postman/LeaveManagement.postman_collection.json)
  (import into Postman, run "Login" first to auto-populate the auth token variable)

## Assumptions

- A single manager can oversee multiple employees; this MVP does not include
  a UI for managing the org chart (managers are assigned via `manager_id` in
  the database/seed script).
- Leave balance is a simple per-employee day count set at account creation,
  not derived from a configurable accrual policy.
- One approval step is sufficient (no multi-level approval chains).
- All dates are treated as whole calendar days (no half-day leave).

## Known Limitations

- Leave balance is **not automatically decremented** when a request is
  approved — it's a static demo value. A production system would recompute
  it from approved leave days.
- No email notifications are sent on status changes.
- No password-reset flow (out of scope for this MVP).
- Refresh tokens are not persisted/blacklisted server-side, so logout does
  not immediately invalidate a stolen refresh token before it expires.
- No automated test suite is included yet (see Future Enhancements).

## Future Enhancements

- Automatic leave balance accrual/decrement tied to approvals
- Multi-level approval workflows
- Email notifications on status changes
- Refresh-token rotation with server-side revocation list
- Unit + integration test suites (pytest, React Testing Library)
- Dockerfiles + `docker-compose.yml` for one-command startup
- CI/CD via GitHub Actions
- Audit log of all approval/rejection actions
- Dark mode
