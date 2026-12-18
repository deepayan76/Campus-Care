# CampusCare

CampusCare is a university facilities request portal. Students and guests can report maintenance issues, department administrators can triage and assign them, and maintenance teams can post progress through resolution. Every request gets a public tracking code in the format `CC-YYYY-NNNN`.

## Features

- Guest and registered-user request submission
- Public request lookup with a chronological status history
- Student dashboard with request history and status filters
- Department dashboard for request triage, classification, priorities, team assignment, and workload summaries
- Team workspace for assigned work orders, progress updates, and resolution notes
- Public maintenance catalogue, with service management for department administrators
- Role-based access control and JWT sessions
- SQLite persistence with foreign keys, constraints, indexes, and transactional request updates

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, React Router, JavaScript, CSS |
| Backend | Node.js, Express 4, CommonJS, JWT, bcryptjs |
| Database | SQLite with `better-sqlite3` |

## Requirements

- Node.js 20 or newer
- npm

SQLite is embedded in the backend. A separate database server is not required. The database file is created at `backend/database/campuscare.sqlite` by default.

## Getting started

### 1. Install dependencies

From the project root:

```powershell
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure the backend

Create `backend/.env` from the example:

```powershell
Copy-Item backend/.env.example backend/.env
```

Set `JWT_SECRET` to a private random value. The default SQLite path is already configured; set `DB_PATH` only if you want the file stored elsewhere.

```env
PORT=5000
NODE_ENV=development
DB_PATH=./database/campuscare.sqlite
JWT_SECRET=replace-with-a-private-random-secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

Backend startup creates the SQLite schema automatically. To load the included categories, campus locations, maintenance teams, and demo accounts, run:

```powershell
npm --prefix backend run db:seed
```

`db:seed` is idempotent. `npm --prefix backend run db:setup` can also be used to explicitly initialize the schema and seed the data in one step.

### 3. Start the application

Open two terminals from the project root.

**Terminal 1 — Backend API**

```powershell
npm --prefix backend run dev
```

The API runs at `http://localhost:5000`.

**Terminal 2 — Frontend**

```powershell
npm --prefix frontend run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the backend. To use a different API URL, configure `VITE_API_BASE_URL` in `frontend/.env` using `frontend/.env.example` as a starting point.

## Demo accounts

Seeded demo accounts use the password `Password@123`.

| Role | Email | Workspace |
| --- | --- | --- |
| Student | `student@campuscare.edu` | `/dashboard` |
| Department administrator | `admin@campuscare.edu` | `/admin` |
| Electrical team | `tech.elec@campuscare.edu` | `/team` |
| Plumbing team | `tech.plumb@campuscare.edu` | `/team` |
| IT/network team | `tech.net@campuscare.edu` | `/team` |
| Civil works team | `tech.civil@campuscare.edu` | `/team` |
| HVAC team | `tech.hvac@campuscare.edu` | `/team` |
| Sanitation team | `tech.sanit@campuscare.edu` | `/team` |
| General facilities team | `tech.gen@campuscare.edu` | `/team` |

These credentials are for local demonstrations. Public registration creates standard student (`USER`) accounts; guest request submission does not require an account.

## Request lifecycle

```text
SUBMITTED → UNDER_REVIEW → ASSIGNED → IN_PROGRESS → COMPLETED
                                  ↘ ON_HOLD ↗
Requests may also be REJECTED during department review.
```

The department administrator reviews new requests, chooses a category and priority, and assigns a maintenance team. The assigned team records progress and adds resolution notes on completion. Each update is stored in the request timeline.

## API overview

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Check API and SQLite availability |
| `GET` | `/api/metadata` | Public | Load active categories, locations, teams, statuses, and priorities |
| `GET` | `/api/catalogue` | Public | List maintenance services |
| `POST` | `/api/catalogue` | Department administrator | Add a service |
| `POST` | `/api/auth/register` | Public | Register a student account |
| `POST` | `/api/auth/login` | Public | Sign in and receive a JWT |
| `GET` | `/api/auth/me` | Authenticated | Get the current profile |
| `POST` | `/api/requests` | Guest or authenticated | Submit a request |
| `GET` | `/api/requests/track/:requestCode` | Public | View request status and timeline |
| `GET` | `/api/requests/my` | Authenticated | List the current user’s requests |
| `GET` | `/api/admin/requests` | Department administrator | View queue, summary, and team performance |
| `PATCH` | `/api/admin/requests/:id/classify-assign` | Department administrator | Review, classify, prioritize, assign, or reject |
| `GET` | `/api/team/requests` | Team member | List the team’s assigned work orders |
| `POST` | `/api/team/requests/:id/updates` | Team member | Post progress or completion details |

## Project structure

```text
backend/
  config/         Environment and SQLite connection
  controllers/    HTTP request handlers
  database/       SQLite schema, initialization, and seed data
  middleware/     Authentication, validation, and error handling
  routes/         API route definitions
  services/       Application and database operations
  utils/          Shared constants, errors, and request ID generation
frontend/
  src/components/ Shared UI components and forms
  src/hooks/      Authentication and toast state
  src/layouts/    Public and dashboard layouts
  src/pages/      Public, student, admin, and team screens
  src/services/   Frontend API clients
  src/styles/     Design tokens and application styles
```

See [DOCUMENTATION.md](./DOCUMENTATION.md) for detailed feature, role, route, and data model notes.

## Frontend scripts

```powershell
npm --prefix frontend run lint
npm --prefix frontend run build
```
