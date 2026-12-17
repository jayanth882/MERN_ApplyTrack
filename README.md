# ApplyTrack — Job Application & Interview Pipeline Tracker

ApplyTrack is a full-stack **MERN** (**MongoDB, Express.js, React.js, Node.js**) web application designed to help job seekers manage applications, interview stages, compensation ranges, recruiter contacts, and follow-up deadlines from a single workspace.

---

## Project Description & Features

### Problem Statement
Job seekers applying across multiple portals and referrals often lose track of application stages, interview follow-up dates, salary discussions, and conversion rates. ApplyTrack replaces scattered spreadsheets with a structured pipeline dashboard backed by MongoDB.

### Core Features
- **Workspace Sidebar & Live DB Health**: Dedicated navigation across **Pipeline Board**, **All Applications**, **Due Follow-Ups**, and **Analytics & Insights**, plus stage quick-filters with live counts and a live MongoDB connection indicator (`/api/health`).
- **Pipeline KPI Summary**: Real-time metrics powered by a MongoDB `$facet` aggregation pipeline (`Total Applications`, `Active Pipeline`, `Interview Rate %`, `Due Follow-Ups`) and a proportional stage distribution bar.
- **Dual Operational Views + Analytics**:
  - **Kanban Board View**: 5 stage columns (`Wishlist`, `Applied`, `Interviewing`, `Offer`, `Rejected`) with deterministic company monogram avatars, priority badges, overdue/today follow-up alerts, and inline stage switching.
  - **List Table View**: Compact, sortable table with inline status selectors and quick actions.
  - **Analytics & Insights View**: Visual conversion funnel, work-mode breakdown (`Remote`, `Hybrid`, `Onsite`), and a clickable follow-up action queue.
- **Full CRUD & Stage History Timeline**:
  - Create and edit applications with company, role, stage, work mode, priority, location, annual salary range, applied/follow-up dates, job URL, recruiter contact, and notes.
  - Every stage transition appends an entry to an embedded `statusHistory` array in MongoDB so users can audit their full timeline inside the Detail modal.
  - Safe deletion with a confirmation modal.
- **Search, Filtering & Sorting**: Debounced keyword search across company, role, location, and notes; filters by stage, work mode, priority, and due follow-ups; sorting by applied date, last updated, follow-up date, or company name.
- **Client & Server Validation**: Matching validation in React (`validateApplicationForm`) and Express/Mongoose (required fields, `salaryMax >= salaryMin`, HTTP/HTTPS URL validation, email validation, and MongoDB `ObjectId` checks) with field-level error feedback.

---

## Technologies Used & Application Architecture

### Tech Stack
- **Frontend**: React 18, Vite 6, Lucide React, custom CSS3 design system
- **Backend**: Node.js (ESM), Express.js, CORS, dotenv
- **Database**: MongoDB with Mongoose ODM (schema validation, compound indexes, `$facet` aggregation)
- **Testing**: Node.js built-in test runner (`node:test`), Supertest, `mongodb-memory-server`

### Folder Structure
```text
MERN_project/
├── backend/
│   ├── seeds/
│   │   └── seedApplications.js          # Seeds sample job applications into MongoDB
│   ├── src/
│   │   ├── config/db.js                 # Mongoose connection helper
│   │   ├── constants/
│   │   │   └── applicationConstants.js  # Shared enum constants (statuses, modes, priorities)
│   │   ├── controllers/
│   │   │   └── applicationController.js # CRUD, query filtering, sorting & aggregation stats
│   │   ├── middleware/
│   │   │   ├── errorHandler.js          # Centralized 404 & operational/Mongoose error handler
│   │   │   └── validateObjectId.js      # Guards :id routes against malformed ObjectIds
│   │   ├── models/
│   │   │   └── Application.js           # Mongoose schema, indexes & embedded statusHistory
│   │   ├── routes/
│   │   │   ├── applicationRoutes.js     # /api/applications routes
│   │   │   └── healthRoutes.js          # /api/health endpoint
│   │   ├── utils/
│   │   │   ├── ApiError.js              # Structured HTTP error class
│   │   │   └── validation.js            # Payload sanitization, validation & regex escaping
│   │   ├── app.js                       # Express application factory
│   │   └── server.js                    # Database startup & HTTP server listener
│   ├── tests/
│   │   └── application.test.js          # End-to-end API + MongoDB integration tests
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/applicationsApi.js       # Fetch client & normalized API error parsing
│   │   ├── components/
│   │   │   ├── AnalyticsView.jsx        # Conversion funnel, work-mode bars & follow-up queue
│   │   │   ├── ApplicationBoard.jsx     # 5-stage Kanban board
│   │   │   ├── ApplicationDetailModal.jsx # Full record details & chronological stage timeline
│   │   │   ├── ApplicationFormModal.jsx # Create/edit modal with field-level validation
│   │   │   ├── ApplicationTable.jsx     # Table view with inline stage controls
│   │   │   ├── ConfirmDeleteModal.jsx   # Delete confirmation dialog
│   │   │   ├── FilterBar.jsx            # Search, filters, sort & view switcher
│   │   │   ├── Sidebar.jsx              # Workspace navigation, stage filters & DB status
│   │   │   ├── StatsCards.jsx           # KPI summary cards & stage strip
│   │   │   └── Toast.jsx                # Action feedback notifications
│   │   ├── constants/applicationOptions.js
│   │   ├── hooks/
│   │   │   └── useApplications.js       # Custom hook for dashboard state, filters & mutations
│   │   ├── utils/formatters.js          # Date/salary formatting, avatar helper & form validation
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── tests/
│   │   ├── formatters.test.js           # Unit tests for formatters, avatars, validation & enum parity
│   │   └── useApplications.test.js      # Hook tests for stale-request races & failed mutations
│   └── vite.config.js                   # Dev proxy (/api -> http://localhost:5000)
├── package.json                         # Root helper scripts
└── README.md
```

### REST API Reference
| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status and MongoDB connection state |
| `GET` | `/api/applications` | Lists applications with search, filters, sorting, and pagination |
| `GET` | `/api/applications/stats` | Aggregated pipeline counts, interview rate, and due follow-up count |
| `GET` | `/api/applications/:id` | Retrieves a single application by ID |
| `POST` | `/api/applications` | Creates an application and logs its initial `statusHistory` entry |
| `PUT` | `/api/applications/:id` | Updates fields and appends `statusHistory` when stage changes |
| `PATCH` | `/api/applications/:id/status` | Transitions stage with an optional timeline note |
| `DELETE` | `/api/applications/:id` | Deletes an application record |

---

## Installation & Execution Instructions

### Prerequisites
- **Node.js** v18+ (verified on Node v22.14.0) and **npm**
- **MongoDB** running locally (`127.0.0.1:27017`) **or** a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/jayanth882/MERN_ApplyTrack.git
cd MERN_ApplyTrack
npm run install:all
```

### 2. Configure Environment Variables
Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/applytrack
CLIENT_ORIGIN=http://localhost:5173
```
*(If using MongoDB Atlas, replace `MONGODB_URI` with your Atlas SRV connection string.)*

### 3. Ensure MongoDB is Running (Local Setup)
- If installed as a Windows service, verify `MongoDB Server` is **Running** in `services.msc`, **or** start `mongod.exe` manually:
  ```bat
  "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath C:\data\db
  ```

### 4. Seed Sample Data (Optional)
```bash
npm run seed
```

### 5. Run the Application
Start the backend and frontend in two separate terminals from the project root:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:backend
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
npm run dev:frontend
```

Open `http://localhost:5173` in your browser.

---

## Screenshots / Demonstration

### Pipeline Board View
![Pipeline Board View](docs/screenshots/board-view.jpg)

### All Applications List View
![All Applications List View](docs/screenshots/list-view.jpg)

### Due Follow-Ups Filtered View
![Due Follow-Ups Filtered View](docs/screenshots/due-followups.jpg)

### Analytics & Insights View
![Analytics & Insights View](docs/screenshots/analytics-view.jpg)

### Workspace Sidebar & Live MongoDB Status
![Workspace Sidebar Navigation](docs/screenshots/sidebar-navigation.png)

---

## Testing & Known Limitations

### Automated Tests
Run all automated test suites from the repository root:

```bash
# Backend API & MongoDB integration tests (uses mongodb-memory-server + supertest)
npm run test:backend

# Frontend formatter, avatar & form validation unit tests
npm test --prefix frontend

# Frontend production build check
npm run build:frontend
```

**Verified Test Coverage:**
- **Backend Integration Suite (`backend/tests/application.test.js`) — 9/9 passing**:
  1. `GET /api/health` verifies live MongoDB connectivity.
  2. `POST /api/applications` creates records, normalizes emails, and initializes `statusHistory`.
  3. `POST /api/applications` rejects invalid fields (`company`, `role`, `jobUrl`, `salaryMax < salaryMin`, `contactEmail`) with `400` and field-level `details`.
  4. `GET /api/applications` validates regex-safe search, `workMode` filter, and `followUpDue=true` filtering.
  5. `GET /api/applications/stats` verifies `$facet` aggregation totals, `interviewRate`, and `dueFollowUps`.
  6. `PUT` and `PATCH` validate cross-field salary updates against existing records and append `statusHistory` entries.
  7. `DELETE /api/applications/:id` deletes records, returns `404` afterward, and rejects malformed IDs with `400`.
  8. Rejects malformed JSON, `null`, empty, and array request bodies with `400`.
  9. `PUT` partial updates preserve unspecified fields and append `statusHistory` when stage changes.
- **Frontend Unit & Hook Suite (`frontend/tests/`) — 8/8 passing**:
  - `formatters.test.js` (6 tests): Salary range formatting, follow-up state classification (`overdue`, `today`, `upcoming`, `none`), form validation rules, company monogram generation, and frontend/backend enum parity.
  - `useApplications.test.js` (2 tests): Stale out-of-order request cancellation and error toast / loading state recovery on failed mutations.

### Known Limitations
- **Single-user workspace**: User authentication and multi-tenant isolation are omitted to keep the scope focused on core MERN CRUD, aggregation, and workflow management.
- **No external notifications**: Follow-up dates trigger visual badges and sidebar action counts in the UI rather than automated email/push reminders.
- **No drag-and-drop between board columns**: Stage updates use accessible inline dropdowns and the Detail modal transition form so keyboard and mobile users have full parity.
- **Desktop/tablet oriented Kanban**: On narrow mobile screens (`<= 860px`), sidebar stage shortcuts collapse to keep the main content uncluttered; List view is recommended on small screens.

---

## Code0 Usage Experience (VS Code Extension)

Using **Code0 (`frigga.code0`)** inside VS Code was straightforward and very useful throughout development. Instead of blindly accepting generated output, I used Code0 as an iterative reviewer to identify architectural crowding, edge cases, and test gaps—then independently applied and verified each improvement with automated tests.

### Key Takeaways from Using Code0
- **Fast codebase review & clarity**: Quickly surfaced structural strengths and bottlenecks across both the React frontend and Express/Mongoose backend.
- **Actionable, prioritized suggestions**: Distinguished immediate high-impact improvements (custom hook extraction, validation guards, hook race tests) from larger future features (multi-user authentication).
- **Stronger edge-case discipline**: Highlighted subtle issues such as query-string logging (`req.originalUrl` vs `req.path`), `null`/array payload handling, frontend/backend enum drift, and stale async fetch races.

### Specific Development Activities

1. **Activity 1 — Full-Stack Architecture & Code Quality Review (`App.jsx`, `validation.js`, `app.js`, `server.js`)**
   - **How Code0 helped**: Reviewed the MERN codebase in VS Code, rated maintainability (`8/10`), and pinpointed concrete improvements: extracting dashboard orchestration out of `App.jsx` into a custom hook (`useApplications`), guarding against non-object/`null` bodies in `validateApplicationPayload()`, adding request logging and graceful shutdown, and testing malformed JSON and partial updates.
   - **Independent verification**: Audited `express.json()` strict behavior (which catches raw `null` JSON at the parser layer) vs `validateApplicationPayload(null)`, extracted `useApplications.js` with request-sequence race protection, added integration tests for malformed JSON/null/array/partial updates, and ran all backend (`9/9`) and frontend (`8/8`) tests plus `vite build`.
   - **Final outcome**: Cleaner separation of concerns in React, stronger backend input validation and lifecycle handling, and expanded automated test coverage.

2. **Activity 2 — Prioritized Hardening, Constants Parity & Hook Testing (`app.js`, `applicationConstants.js`, `useApplications.test.js`)**
   - **How Code0 helped**: Identified four high-priority follow-ups: stripping query parameters from backend request logs (`req.path` instead of `req.originalUrl`) so search terms are not logged, resolving `.env.example` vs Vite proxy ambiguity, keeping frontend/backend enums synchronized, and testing `useApplications` stale-request races and failed mutations.
   - **Independent verification**: Fixed `applicationsApi.js` relative ESM import and `import.meta.env` guard discovered while running `useApplications.test.js` under Node 22 + JSDOM, verified all `8/8` frontend tests and `9/9` backend tests pass, and confirmed `vite build` succeeds cleanly.
   - **Final outcome**: Privacy-safe request logging, explicit frontend/backend enum parity checks, clearer environment config, and full hook race/error test coverage.

3. **Activity 3 — [Optional: Add one more Code0 task you ran in VS Code, e.g., reviewing `ApplicationFormModal.jsx` or `applicationController.js`]**
   - **How Code0 helped**: *[Fill in if you run one more Code0 query before final submission]*
   - **Independent verification**: *[Fill in what you checked/tested]*
   - **Final outcome**: *[Fill in final result]*
