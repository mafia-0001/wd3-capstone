```text
╔══════════════════════════════════════════════════════════════════════════╗
║  __  __                         __  __       _                           ║
║ |  \/  | ___  _ __   ___ _   _ |  \/  | __ _| | _____ _ __               ║
║ | |\/| |/ _ \| '_ \ / _ \ | | || |\/| |/ _` | |/ / _ \ '__|              ║
║ | |  | | (_) | | | |  __/ |_| || |  | | (_| |   <  __/ |                 ║
║ |_|  |_|\___/|_| |_|\___|\__, ||_|  |_|\__,_|_|\_\___|_|   v1.0.0        ║
║                          |___/                                           ║
║  EARLY-CAREER OPPORTUNITY, MENTORSHIP & REAL-TIME HIRING WORKSPACE       ║
╚══════════════════════════════════════════════════════════════════════════╝
```

> **Course:** Web Development 3 — Capstone Project  
> **Student:** **Sambhav Sharma** · **Roll Number:** `2501010015`  
> **Program:** B.Tech (Computer Science & Engineering) — Section B  

<p align="center">
  <kbd>Node.js 18+</kbd> · <kbd>Express REST API</kbd> · <kbd>MongoDB + Mongoose</kbd> · <kbd>React 18 + Vite</kbd> · <kbd>Socket.IO</kbd> · <kbd>JWT + bcrypt</kbd>
</p>

<p align="center">
  <a href="#-visual-showcase">Screenshots</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-quickstart-terminal-runbook">Quickstart</a> •
  <a href="#-roles--rbac-matrix">Roles & RBAC</a> •
  <a href="#-api-reference">API Reference</a> •
  <a href="#-course-concept-coverage">Grading Matrix</a>
</p>

---

## ⚡ Overview

**MoneyMaker** is a full-stack, role-aware career and mentorship platform engineered with a dark cyber-inspired interface. It unifies three fragmented workflows into one real-time workspace:

- **Students / Candidates** discover internships, entry-level roles, and mentorships ranked by skill overlap, save listings, submit applications (with duplicate-submission protection), manage private prep notes, and chat live with recruiters.
- **Recruiters / Hiring Teams** publish and manage opportunities, inspect candidate profiles, update application pipelines (`Submitted → Under review → Shortlisted → Hired / Rejected`), and coordinate interviews over authenticated Socket.IO rooms.
- **Platform Administrators** monitor platform-wide metrics, search the member directory, activate/deactivate non-admin accounts, and moderate opportunity statuses.

---

## 📸 Visual Showcase

> Drop your captured PNG screenshots into [`docs/screenshots/`](docs/screenshots/README.md) with the filenames below and they will render here automatically.

<table>
  <tr>
    <td width="50%">
      <strong>01 · Cyber Landing Page</strong><br />
      <img src="docs/screenshots/01-landing.png" alt="MoneyMaker Landing Page" />
    </td>
    <td width="50%">
      <strong>02 · Student Command Dashboard</strong><br />
      <img src="docs/screenshots/02-student-dashboard.png" alt="Student Dashboard" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>03 · Opportunity Board & Skill Match</strong><br />
      <img src="docs/screenshots/03-opportunities.png" alt="Opportunity Board" />
    </td>
    <td width="50%">
      <strong>04 · Recruiter Pipeline & Applicants</strong><br />
      <img src="docs/screenshots/04-recruiter-workspace.png" alt="Recruiter Workspace" />
    </td>
  </tr>
  <tr>
    <td width="50%">
      <strong>05 · Real-Time Socket.IO Chat</strong><br />
      <img src="docs/screenshots/05-realtime-chat.png" alt="Real-time Application Chat" />
    </td>
    <td width="50%">
      <strong>06 · Admin Directory & Moderation</strong><br />
      <img src="docs/screenshots/06-admin-directory.png" alt="Admin User Directory" />
    </td>
  </tr>
</table>

---

## 🏗 System Architecture

```mermaid
flowchart LR
  UI[React + Vite Cyber UI] -->|HTTP JSON + Bearer JWT| API[Express REST API]
  UI <-->|Socket.IO + Handshake JWT| WS[Socket.IO Server]
  API --> MW[Helmet · CORS · Rate Limit · Logger · RBAC]
  MW --> Routes[Modular Route Handlers]
  Routes --> Models[Mongoose Models & Aggregations]
  Models --> DB[(MongoDB · moneymaker)]
  Routes --> Bus[Node.js EventEmitter]
  Bus --> Notif[Notification Listener]
  Notif --> DB
  WS --> Models
```

### Engineering Highlights

| Layer | Implementation Details |
|---|---|
| **Security & Auth** | `bcrypt` password hashing, stateless JWT tokens, active-account re-validation on every protected request, `helmet`, `cors`, and `express-rate-limit`. |
| **Data & Aggregations** | Mongoose schemas with unique compound indexes (preventing duplicate applications), role-specific aggregation pipelines, and skill-overlap ranking. |
| **Event-Driven Notifications** | `Node.js EventEmitter` decouples application creation and status transitions from persistent `Notification` writes. |
| **Scoped Real-Time Chat** | Socket.IO authenticates JWTs on handshake and verifies applicant/recruiter ownership before admitting sockets to `application:<id>` rooms. |
| **Observability & Testing** | Custom `requestLogger` middleware (method, path, status, duration in ms) + importable [`MoneyMaker.postman_collection.json`](postman/MoneyMaker.postman_collection.json). |

---

## 🚀 Quickstart (Terminal Runbook)

### Prerequisites
- **Node.js 18+** and **npm**
- **MongoDB Community Server** running locally (or MongoDB Atlas URI)

### 1. Install dependencies
```bash
cd webdev_capstone
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Update `.env` with a 32+ character `JWT_SECRET`:
```env
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/moneymaker
JWT_SECRET=replace_this_with_a_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:5001/api
```
> **macOS tip:** Port `5001` avoids conflicts with macOS AirPlay Receiver (`ControlCenter`) on port `5000`.

### 3. Seed demo data & launch
```bash
npm run seed
npm run dev
```

| Service | Endpoint |
|---|---|
| **React Frontend** | `http://localhost:5173` |
| **Express API** | `http://localhost:5001` |
| **Health Check** | `http://localhost:5001/api/health` |

### Demo Credentials (Local Evaluation Only)

| Role | Email | Password |
|---|---|---|
| **Student** | `student@moneymaker.local` | `Student@12345` |
| **Recruiter** | `recruiter@moneymaker.local` | `Recruiter@12345` |
| **Admin** | `admin@moneymaker.local` | `Admin@12345` |

---

## 🔐 Roles & RBAC Matrix

| Capability | Student | Recruiter | Admin |
|---|:---:|:---:|:---:|
| Register / Log in | ✅ | ✅ | Seeded |
| Edit own profile & private notes | ✅ | ✅ | ✅ |
| Browse, filter & paginate opportunities | ✅ | ✅ | ✅ |
| Save opportunities & apply | ✅ | ❌ | ❌ |
| Publish / edit / delete owned listings | ❌ | ✅ | ✅ |
| Review applicants & update status | ❌ | Owned listings | ✅ |
| Private application Socket.IO chat | Own applications | Owned listing applicants | ❌ |
| Manage user status & moderate listings | ❌ | ❌ | ✅ |

---

## 📡 API Reference

**Base URL:** `http://localhost:5001/api` · **Auth Header:** `Authorization: Bearer <JWT>`

<details>
<summary><strong>1. Authentication & Private Notes (Shared Across Roles)</strong></summary>

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `POST` | `/auth/register` | Create `student` or `recruiter` account | Public |
| `POST` | `/auth/login` | Authenticate & receive JWT | Public |
| `GET` | `/auth/me` | Fetch current user profile | Authenticated |
| `PATCH` | `/auth/profile` | Update profile, skills, resume/portfolio URLs | Authenticated |
| `POST` | `/notes` | Create a private note | Authenticated |
| `GET` | `/notes?q=&sort=` | List own notes (`newest`, `oldest`, `title`) | Owner |
| `GET` / `PATCH` / `DELETE` | `/notes/:id` | Read, update/pin, or delete own note | Owner |

</details>

<details>
<summary><strong>2. Student / Candidate Endpoints</strong></summary>

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `GET` | `/opportunities` | Search, filter (`type`, `workMode`, `location`, `skill`), sort & paginate | Public |
| `GET` | `/opportunities/:id` | View opportunity details | Public |
| `POST` | `/opportunities/:id/save` | Toggle saved opportunity | Student |
| `GET` | `/opportunities/saved/list` | List saved opportunities | Student |
| `POST` | `/applications` | Submit application (unique per student + opportunity) | Student |
| `GET` | `/applications/mine` | View own submitted applications | Student |
| `GET` | `/dashboard/summary` | Student stats & skill-matched recommendations | Student |
| `GET` / `PATCH` | `/notifications` | List notifications or mark one/all read | Authenticated |
| `GET` | `/chat/:applicationId/messages` | Load application chat history | Participant |

</details>

<details>
<summary><strong>3. Recruiter & Admin Endpoints</strong></summary>

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `GET` / `POST` | `/opportunities/mine`, `/opportunities` | List owned listings / create new listing | Recruiter / Admin |
| `PATCH` / `DELETE` | `/opportunities/:id` | Update or delete owned listing (cascades applications & chat) | Owner / Admin |
| `GET` | `/applications/opportunity/:opportunityId` | Review applicants for owned listing | Owner / Admin |
| `PATCH` | `/applications/:id/status` | Update status (`Shortlisted`, `Hired`, etc.) & emit notification | Owner / Admin |
| `GET` | `/admin/users?q=&role=` | Search & filter platform member directory | Admin |
| `PATCH` | `/admin/users/:id/status` | Activate or deactivate non-admin account | Admin |
| `PATCH` | `/admin/opportunities/:id/status` | Moderate listing status (`Active`, `Closed`, `Draft`) | Admin |

</details>

<details>
<summary><strong>4. Socket.IO Real-Time Events</strong></summary>

| Event | Direction | Purpose |
|---|---|---|
| `chat:join` | Client → Server | `{ applicationId }` — verifies participant membership & joins `application:<id>` |
| `chat:message` | Client → Server | `{ applicationId, body }` — validates, persists to MongoDB & broadcasts |
| `chat:message:new` | Server → Room | Emits saved message with populated sender metadata |

</details>

---

## 📁 Project Structure

```text
webdev_capstone/
├── client/src/
│   ├── components/       # Cyber Layout shell & reusable UI primitives
│   ├── context/          # JWT AuthContext provider
│   ├── pages/            # Landing, Auth, Dashboards, Opportunities, Chat, Notes, Admin
│   ├── api.js            # Fetch wrapper with Bearer token injection
│   └── styles.css        # Dark cyber theme (obsidian + neon cyan/mint/violet)
├── server/
│   ├── scripts/seed.js   # Idempotent local demo data seeder
│   └── src/
│       ├── config/       # Mongoose connection
│       ├── middleware/   # JWT protect, RBAC, requestLogger, centralized errorHandler
│       ├── models/       # User, Opportunity, Application, Note, ChatMessage, Notification
│       ├── routes/       # Modular REST endpoints
│       └── utils/        # AppError, EventEmitter bus, asyncHandler
├── docs/
│   ├── ARCHITECTURE.md   # Request & ER diagrams
│   ├── TESTING_CHECKLIST.md
│   └── screenshots/      # Visual showcase assets
├── postman/MoneyMaker.postman_collection.json
├── .env.example
├── index.html
└── package.json
```

---

## 🎓 Course Concept Coverage

| Web Development 3 Concept | MoneyMaker Implementation |
|---|---|
| **Node.js & Express** | Modular REST architecture in `server/src/index.js` and `server/src/routes/` |
| **Custom Middleware** | `requestLogger.js` (method, route, status, ms), `protect`, `allowRoles`, `errorHandler` |
| **MongoDB & Mongoose** | 6 relational models with validation, refs, compound unique indexes & aggregations |
| **CRUD & Querying** | Full Opportunity & Private Notes CRUD with search, filtering, sorting & pagination |
| **Auth & RBAC** | `bcrypt` hashing + signed JWTs + role guards & resource ownership enforcement |
| **Real-Time & Events** | Authenticated Socket.IO application chat rooms + `EventEmitter` notification pipeline |
| **API & E2E Testing** | Postman collection + 18-point verification checklist in [`docs/TESTING_CHECKLIST.md`](docs/TESTING_CHECKLIST.md) |
| **Frontend Engineering** | React 18 + React Router v6 + Vite production bundle |
