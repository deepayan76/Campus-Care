# CampusCare — Complete Web Application Documentation

## 1. Overview

**CampusCare** is a University Maintenance and Facility Management web application built with **React + Vite**, **Node.js + Express**, and **SQLite**.

It enables students, guests, faculty administrators, and specialized campus maintenance teams to report infrastructure issues, browse available maintenance services, assign work orders, and track repairs from submission to completion using a unique tracking ID (`CC-YYYY-NNNN`).

---

## 2. Core Features

### 2.1 Frictionless Guest Request Submission
- Guests do **not** need to register or sign in to report an issue.
- On the **Home** page (`/`), **Login** page (`/login`), or **Report Issue** page (`/submit`), clicking **Report Issue as Guest** or **Continue as Guest** opens the maintenance request form directly.
- Name, email, and phone fields are **optional** for guests; if left blank, the request is recorded under `Guest User`.
- Every submitted request immediately generates a unique, concurrency-safe Request ID in the format **`CC-YYYY-NNNN`** (for example, `CC-2026-0001`).

### 2.2 Public Request Tracking (`CC-YYYY-NNNN`)
- Anyone (guests or signed-in users) can open **Track Request** (`/track`) and enter a Request ID.
- Displays:
  - Current status badge and priority badge
  - Issue title, description, service category, campus building, and room/area details
  - Assigned maintenance team (once dispatched)
  - Department instructions (`admin_notes`) and final resolution summary (`resolution_notes`)
  - Complete **chronological progress timeline** showing every status transition, timestamp, and who posted the update
- Personal reporter contact details (`email` / `phone`) are omitted from the public tracking response for privacy.

### 2.3 Maintenance Catalogue (`/catalogue`)
- Acts as the centralized service directory for the platform, backed by the SQLite `categories` table.
- **Public browsing:** Guests and signed-in users can view all active services sorted alphabetically by name.
- **Default seeded services (4 core services):**
  1. **Cleaning** — Campus cleaning and sanitation services.
  2. **Computers** — Computer laboratory and IT equipment maintenance.
  3. **Electrical** — Electrical infrastructure and equipment maintenance.
  4. **Plumbing** — Water supply and plumbing maintenance.
- **1-click request preselection:** Clicking **Submit Request** on any catalogue card opens the maintenance request form with that service automatically preselected and highlighted (`?categoryId=...`).
- **Administrator service management (`DEPT_ADMIN` only):**
  - Authorized administrators can add new services (required **Service Name**, optional **Description**) from `/catalogue` or the **Department Administration Dashboard** (`/admin`).
  - Backend validation trims whitespace, rejects blank names (`400`), and enforces case-insensitive uniqueness (`Plumbing`, `plumbing`, `PLUMBING` → `409 Conflict`) at both the API and SQLite index level (`uq_categories_name_lower`).
  - Newly added services appear immediately in alphabetical order on `/catalogue`, the request form dropdown, and the admin classification dropdown.

### 2.4 Registered Student / User Portal (`/dashboard`)
- Users can register a new account (`/register`) or sign in (`/login`).
- **Overview (`/dashboard`):** Summary cards (`Total Submitted`, `Active / Open`, `With Maintenance Team`, `Completed`) and recent requests table.
- **New Request (`/dashboard/submit`):** Submit maintenance requests tied to the user's account.
- **My Requests (`/dashboard/requests`):** Full personal submission history with status filtering.
- **Request Details (`/dashboard/requests/:requestCode`):** Full issue details and chronological progress timeline.

### 2.5 Department Administration Dashboard (`/admin`)
Accessible only to `DEPT_ADMIN` (**Faculty Member**):
- **Live Statistics Overview:** Total requests, awaiting review (`SUBMITTED` + `UNDER_REVIEW`), active with teams (`ASSIGNED` + `IN_PROGRESS`), `ON_HOLD`, `COMPLETED`, and high/urgent open requests.
- **Search & Filter Queue:** Filter requests by status, priority, assigned team, or keyword/Request ID (debounced search).
- **Review, Classify, Prioritize & Assign Modal:**
  - Reclassify a request's maintenance service category.
  - Set priority (`LOW`, `MEDIUM`, `HIGH`, `URGENT`).
  - Move status to `UNDER_REVIEW`, `ASSIGNED`, or `REJECTED`.
  - Assign any of the **7 specialized maintenance teams** and record department notes and timeline comments.
- **Maintenance Team Performance Table:** Real-time workload and completion counts per team (`Assigned`, `In Progress`, `On Hold`, `Completed`, `Total`).
- **Maintenance Catalogue Management:** Add new maintenance services and view all active services.

### 2.6 Maintenance Team Portal (`/team`)
Accessible only to `TEAM_MEMBER` accounts, scoped strictly to their assigned team (`req.user.team_id`):
- **Assigned Work Orders (`/team`):** Summary counts (`Total Assigned`, `Newly Assigned`, `In Progress`, `On Hold`, `Completed`), status filter, and work order queue ordered by status and urgency.
- **Work Order Management (`/team/requests/:requestCode`):**
  - View full issue details, campus location, room details, and department instructions.
  - Post progress updates (`IN_PROGRESS`, `ON_HOLD`, `COMPLETED`, `ASSIGNED`) with mandatory progress comments.
  - Record final **Resolution Notes** when marking a request `COMPLETED`.
  - Backend enforces team ownership: a team member cannot update a request assigned to a different team (`403 Forbidden`).

### 2.7 Competition Quick Login (`/login`)
To make live demonstrations fast, the Sign In page includes **1-click login buttons** for every role and every maintenance team (all seeded accounts use password `Password@123`):

| Button on Login Page | Role | Email | Destination |
| --- | --- | --- | --- |
| Guest User | `GUEST` | *(No account required)* | `/submit` |
| Student | `USER` | `student@campuscare.edu` | `/dashboard` |
| Faculty Member (Admin) | `DEPT_ADMIN` | `admin@campuscare.edu` | `/admin` |
| Electrical Maintenance Team | `TEAM_MEMBER` (`ELEC`) | `tech.elec@campuscare.edu` | `/team` |
| Plumbing & Water Supply Team | `TEAM_MEMBER` (`PLUMB`) | `tech.plumb@campuscare.edu` | `/team` |
| IT & Network Infrastructure Team | `TEAM_MEMBER` (`NET`) | `tech.net@campuscare.edu` | `/team` |
| Carpentry & Civil Works Team | `TEAM_MEMBER` (`CIVIL`) | `tech.civil@campuscare.edu` | `/team` |
| HVAC & Cooling Systems Team | `TEAM_MEMBER` (`HVAC`) | `tech.hvac@campuscare.edu` | `/team` |
| Sanitation & Housekeeping Team | `TEAM_MEMBER` (`SANIT`) | `tech.sanit@campuscare.edu` | `/team` |
| General Campus Facilities Team | `TEAM_MEMBER` (`GEN`) | `tech.gen@campuscare.edu` | `/team` |

---

## 3. Request Lifecycle

Every maintenance request moves through a tracked lifecycle, with each transition recorded in `request_updates`:

1. **`SUBMITTED`** — Created by a guest or registered user.
2. **`UNDER_REVIEW`** — Placed under review by `DEPT_ADMIN`.
3. **`ASSIGNED`** — Assigned to one of the 7 maintenance teams by `DEPT_ADMIN`.
4. **`IN_PROGRESS`** — Actively being worked on by the assigned team.
5. **`ON_HOLD`** — Temporarily paused (e.g., awaiting replacement parts) with an explanatory comment.
6. **`COMPLETED`** — Resolved by the assigned team with resolution notes and `completed_at` timestamp.
7. **`REJECTED`** — Closed/rejected during department review with a recorded reason.

---

## 4. Seeded Campus Locations & Maintenance Teams

### Campus Locations (9)
- Main Academic Block (`MAB`) — Academic Zone
- Engineering & Technology Wing (`ETW`) — Academic Zone
- Central Library (`LIB`) — Academic Zone
- Science Research Complex (`SRC`) — Academic Zone
- North Student Hostel (`NSH`) — Residential Zone
- South Student Hostel (`SSH`) — Residential Zone
- Administration Building (`ADM`) — Administrative Zone
- Student Activity Center (`SAC`) — Common Zone
- Campus Sports Complex (`CSC`) — Athletics Zone

### Maintenance Teams (7)
- Electrical Maintenance Team (`ELEC`)
- Plumbing & Water Supply Team (`PLUMB`)
- IT & Network Infrastructure Team (`NET`)
- Carpentry & Civil Works Team (`CIVIL`)
- HVAC & Cooling Systems Team (`HVAC`)
- Sanitation & Housekeeping Team (`SANIT`)
- General Campus Facilities Team (`GEN`)

---

## 5. Architecture & Database Design

### SQLite Schema (6 Tables)
1. `teams` — Maintenance divisions, codes, specialties, and contact emails.
2. `users` — Accounts with `bcryptjs` password hashes, role check constraint (`GUEST`, `USER`, `DEPT_ADMIN`, `TEAM_MEMBER`), and optional `team_id` foreign key.
3. `categories` — Maintenance Catalogue services with blank-name check constraint and case-insensitive unique index on `LOWER(TRIM(name))`.
4. `locations` — Campus buildings, codes, and zones.
5. `maintenance_requests` — Core request records referencing `categories`, `locations`, `users`, and `teams`. Request creation runs in an immediate SQLite transaction and allocates the next `CC-YYYY-NNNN` code while holding the write lock.
6. `request_updates` — Chronological audit trail of status transitions and comments.

### Security & Reliability
- **Authentication:** `bcryptjs` password hashing and signed JWT bearer tokens.
- **Authorization:** Backend middleware (`requireAuth`, `optionalAuth`, `requireRole`) enforces permissions on every restricted route; public registration always creates `USER` accounts.
- **Database Integrity:** Parameterized SQL queries, explicit transactions for multi-step writes, `CHECK` constraints, foreign keys, and automatic `updated_at` triggers. SQLite is stored as a local file at `backend/database/campuscare.sqlite` by default.

---

## 6. REST API Reference

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Verify backend and SQLite connectivity |
| `GET` | `/api/metadata` | Public | Fetch active categories, locations, teams, statuses, priorities |
| `GET` | `/api/catalogue` | Public | List active Maintenance Catalogue services alphabetically |
| `POST` | `/api/catalogue` | `DEPT_ADMIN` | Add a new Maintenance Catalogue service |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT token |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current authenticated user profile |
| `POST` | `/api/requests` | Public / Auth | Submit a maintenance request (guest or signed-in user) |
| `GET` | `/api/requests/track/:requestCode` | Public | Track a request and view its chronological update timeline |
| `GET` | `/api/requests/my` | Authenticated | List requests submitted by the current user |
| `GET` | `/api/admin/requests` | `DEPT_ADMIN` | List all requests, statistics, and team performance metrics |
| `PATCH` | `/api/admin/requests/:id/classify-assign` | `DEPT_ADMIN` | Classify, prioritize, assign a team, or reject a request |
| `GET` | `/api/team/requests` | `TEAM_MEMBER` | List work orders assigned to the user's team |
| `POST` | `/api/team/requests/:id/updates` | `TEAM_MEMBER` | Add progress notes, put on hold, or mark completed |

---

## 7. Frontend Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Home page with quick actions |
| `/catalogue` | Public | Maintenance Catalogue (`DEPT_ADMIN` also sees Add Service) |
| `/submit` | Public | Guest and user maintenance request submission form |
| `/track` | Public | Public Request ID lookup and chronological timeline |
| `/login` | Public | Sign-in form and 1-click quick login for all roles and teams |
| `/register` | Public | Student/user registration |
| `/dashboard` | Authenticated | User overview dashboard |
| `/dashboard/submit` | Authenticated | Submit request from user workspace |
| `/dashboard/requests` | Authenticated | Personal request history |
| `/dashboard/requests/:requestCode` | Authenticated | Request details and timeline |
| `/admin` | `DEPT_ADMIN` | Department queue, stats, assignment, team metrics, and catalogue management |
| `/team` | `TEAM_MEMBER` | Team work order dashboard |
| `/team/requests/:requestCode` | `TEAM_MEMBER` | Work order detail and progress/completion form |
