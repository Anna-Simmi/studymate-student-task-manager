# StudyMate – Student Task & Assignment Tracker

StudyMate is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application built for the **Frigga Cloud Labs Software Developer Intern** technical assessment. It helps students organize assignments, study tasks, and academic deadlines in a single, clean dashboard backed by a real MongoDB database.

---

## 1. Problem Statement

Students frequently juggle assignments, lab reports, exams, and self-study goals across multiple subjects. Relying on scattered notes or memory leads to missed deadlines and poor visibility into workload progress.

**StudyMate** solves this by providing a centralized workspace where students can:
- Record assignments with subjects, descriptions, due dates, priorities, and statuses.
- Instantly see overdue tasks, upcoming deadlines, and completion progress calculated directly from MongoDB.
- Search and filter tasks quickly to focus on what needs attention next.

---

## 2. Features

- **Live Academic Dashboard**
  - Displays **Total Tasks**, **Pending**, **In Progress**, **Completed**, and **Overdue** task counts calculated directly from MongoDB.
  - Shows overall completion percentage progress bar.
  - Lists the next 5 upcoming incomplete deadlines and per-subject completion progress.
  - Click any stat card to jump straight to a pre-filtered view in **My Tasks**.
- **Add Task**
  - Form with Task Title *(required)*, Subject *(required, with datalist autocomplete from existing subjects)*, Due Date *(required)*, Priority (`Low`, `Medium`, `High`), Status (`Pending`, `In Progress`, `Completed`), and optional Description.
  - Validates fields on both client and server.
- **View Tasks**
  - Clean responsive card layout displaying title, subject badge, priority badge, overdue badge (when incomplete and past due), description, due date with relative label (e.g., *3 days overdue*, *Due tomorrow*), and status control.
- **Edit Task**
  - Opens a pre-filled modal using the reusable `TaskForm` component to update any field.
- **Delete Task**
  - Displays an accessible confirmation modal (`ConfirmModal`) before permanently deleting from MongoDB.
- **Quick Status Updates**
  - Change a task's status (`Pending`, `In Progress`, `Completed`) inline directly from the task card. Dashboard statistics update immediately.
- **Search & Multi-Filter**
  - Search tasks by **title** (case-insensitive, safe regex escaping on backend).
  - Filter by **subject**, **status**, **priority**, and **overdue tasks only**.
  - Sort by due date (soonest/latest), creation date (newest/oldest), or title (A–Z).
  - All search and filter queries execute against MongoDB through REST API query parameters.
- **Validation, Loading & Error States**
  - Clear inline form validation errors, loading spinners, empty-state messages, API error banners, and toast notifications.
- **Responsive Design**
  - Professional blue-and-white interface with a collapsible mobile sidebar drawer and fluid layouts for desktop, tablet, and mobile screens.

---

## 3. Technologies Used

| Layer | Technology |
| --- | --- |
| Frontend | React.js (v19), Vite, JavaScript (ES Modules), HTML5, Vanilla CSS3, Axios, React Hooks, `lucide-react` icons |
| Backend | Node.js, Express.js (v4), REST API architecture, `cors`, `dotenv` |
| Database | MongoDB, Mongoose (v8) |
| Development Tools | Visual Studio Code, Code0 VS Code Extension (`frigga.code0`), Git & GitHub, Postman |

---

## 4. Application Architecture

```mermaid
flowchart LR
    A["React Frontend (Vite :5173)"] -->|"Axios HTTP /api/tasks"| B["Express REST API (:5000)"]
    B --> C["Routes & Middleware"]
    C --> D["Task Controller + Validation"]
    D --> E["Mongoose Task Model"]
    E --> F[("MongoDB (:27017 / Atlas)")]
```

**Request Flow:**
1. A user interacts with a React page (e.g., adds a task or applies a filter).
2. The `useTasks` custom hook calls functions inside `client/src/services/taskApi.js` (Axios).
3. Vite's dev proxy forwards `/api/*` requests to Express running on `http://localhost:5000`.
4. Express routes (`server/routes/taskRoutes.js`) dispatch the request to `server/controllers/taskController.js`.
5. Input validation (`server/utils/taskValidation.js`) checks fields and MongoDB `ObjectId` format.
6. The Mongoose `Task` model (`server/models/Task.js`) queries or mutates documents in MongoDB.
7. Errors flow through centralized middleware (`server/middleware/errorHandler.js`) returning consistent JSON responses with appropriate HTTP status codes.
8. React updates state and refreshes live dashboard metrics.

---

## 5. Folder Structure

```text
studymate-student-task-manager/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx     # Reusable delete confirmation dialog
│   │   │   ├── EmptyState.jsx       # Contextual empty-state message component
│   │   │   ├── Sidebar.jsx          # Responsive blue-and-white navigation sidebar
│   │   │   ├── StatCard.jsx         # Dashboard metric card
│   │   │   ├── TaskCard.jsx         # Task item with status dropdown & actions
│   │   │   ├── TaskForm.jsx         # Reusable Add / Edit task form with validation
│   │   │   └── Toast.jsx            # Auto-dismissing success/error notification
│   │   ├── hooks/
│   │   │   └── useTasks.js          # Centralized task fetching, filters & CRUD hook
│   │   ├── pages/
│   │   │   ├── AddTaskPage.jsx      # Add New Task page
│   │   │   ├── DashboardPage.jsx    # Overview stats, upcoming tasks, subject progress
│   │   │   └── TasksPage.jsx        # Search, filter, sort & task list page
│   │   ├── services/
│   │   │   └── taskApi.js           # Axios instance and API helper functions
│   │   ├── styles/
│   │   │   └── global.css           # Design tokens, layout & responsive CSS
│   │   ├── utils/
│   │   │   └── dateUtils.js         # Timezone-safe UTC date formatting helpers
│   │   ├── App.jsx                  # Application shell, view switching & modals
│   │   └── main.jsx                 # React DOM entry point
│   ├── .env.example                 # Frontend environment variable template
│   ├── index.html                   # Page metadata and Inter Google Font
│   ├── package.json
│   └── vite.config.js               # Vite config with /api dev proxy
│
├── server/
│   ├── config/
│   │   └── db.js                    # MongoDB connection setup via Mongoose
│   ├── controllers/
│   │   └── taskController.js        # Business logic for CRUD, filters & stats
│   ├── middleware/
│   │   └── errorHandler.js          # 404 handler & centralized error middleware
│   ├── models/
│   │   └── Task.js                  # Mongoose schema, enums, validation & indexes
│   ├── routes/
│   │   └── taskRoutes.js            # Express REST endpoints (/stats before /:id)
│   ├── utils/
│   │   ├── apiError.js              # Custom ApiError class with statusCode
│   │   └── taskValidation.js        # Payload validation, ObjectId & regex helpers
│   ├── .env.example                 # Backend environment variable template
│   ├── package.json
│   └── server.js                    # Express app setup and server bootstrap
│
├── .gitignore                       # Excludes node_modules, .env, build outputs
└── README.md
```

---

## 6. MongoDB Schema (`Task`)

Collection: `tasks` (managed by Mongoose model `Task` in `server/models/Task.js`).

| Field | Type | Required | Default | Validation / Notes |
| --- | --- | --- | --- | --- |
| `title` | `String` | Yes | — | Trimmed, max 120 characters |
| `subject` | `String` | Yes | — | Trimmed, max 80 characters |
| `description` | `String` | No | `""` | Trimmed, max 1000 characters |
| `dueDate` | `Date` | Yes | — | Valid date (`YYYY-MM-DD` stored at `00:00:00.000Z` UTC) |
| `priority` | `String` | No | `"Medium"` | Enum: `Low`, `Medium`, `High` |
| `status` | `String` | No | `"Pending"` | Enum: `Pending`, `In Progress`, `Completed` |
| `createdAt` | `Date` | Auto | — | Added via `{ timestamps: true }` |
| `updatedAt` | `Date` | Auto | — | Updated via `{ timestamps: true }` |

**Overdue rule:** A task is considered overdue when `status !== "Completed"` **and** `dueDate < start of current UTC day (00:00:00.000Z)`. The backend appends a computed `isOverdue` boolean to every serialized task response so API consumers and the UI stay consistent.

---

## 7. API Documentation

Base URL (local development): `http://localhost:5000/api`

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check if API server is running | `200 OK` |
| `GET` | `/api/tasks` | Retrieve all tasks (supports filters & sort) | `200 OK` |
| `GET` | `/api/tasks/stats` | Retrieve live dashboard statistics | `200 OK` |
| `GET` | `/api/tasks/:id` | Retrieve a single task by MongoDB ID | `200 OK` |
| `POST` | `/api/tasks` | Create a new task | `201 Created` |
| `PUT` | `/api/tasks/:id` | Update a task (full edit or status-only) | `200 OK` |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID | `200 OK` |

### Query Parameters for `GET /api/tasks`
- `search` — case-insensitive substring match against `title`
- `subject` — exact case-insensitive match against `subject`
- `status` — `Pending`, `In Progress`, or `Completed`
- `priority` — `Low`, `Medium`, or `High`
- `overdue` — set `true` to return incomplete tasks past their due date
- `sort` — `dueDate` *(default ascending)*, `dueDateDesc`, `newest`, `oldest`, `title`

### Example Request: `POST /api/tasks`
```json
{
  "title": "DBMS Normalization Assignment",
  "subject": "Database Systems",
  "description": "Complete up to BCNF with examples",
  "dueDate": "2027-01-10",
  "priority": "High",
  "status": "Pending"
}
```

### Example Response: `GET /api/tasks/stats`
```json
{
  "success": true,
  "data": {
    "totalTasks": 3,
    "pendingTasks": 1,
    "inProgressTasks": 1,
    "completedTasks": 1,
    "overdueTasks": 1,
    "completionRate": 33,
    "subjects": ["Data Structures", "Database Systems", "Operating Systems"],
    "subjectBreakdown": [
      { "subject": "Database Systems", "total": 1, "completed": 0 }
    ],
    "upcomingTasks": []
  }
}
```

### Error Responses
All errors return a consistent JSON structure:
```json
{
  "success": false,
  "message": "Invalid task ID format: not-a-valid-id"
}
```
Handled codes: `400 Bad Request` (validation errors, malformed JSON, invalid MongoDB ObjectId), `404 Not Found` (missing task or route), `409 Conflict` (duplicate key), `500 Internal Server Error`.

---

## 8. Installation & Setup

### Prerequisites
- **Node.js** (v18+ recommended; verified on v22)
- **npm** (comes with Node.js)
- **MongoDB** — either:
  - Local MongoDB Community Server running on `mongodb://127.0.0.1:27017`, **or**
  - Docker: `docker run -d --name studymate-mongo -p 27017:27017 mongo:7`, **or**
  - A free **MongoDB Atlas** cloud cluster

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/studymate-student-task-manager.git
cd studymate-student-task-manager
```

### 2. Install backend dependencies & configure environment
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` and set your `MONGO_URI` (local MongoDB or MongoDB Atlas connection string).

### 3. Install frontend dependencies & configure environment
```bash
cd ../client
npm install
cp .env.example .env
```
For local development, keep `VITE_API_BASE_URL=/api` so Vite proxies requests to `http://localhost:5000`.

---

## 9. Environment Variables

### Backend (`server/.env.example`)
| Variable | Default / Example | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port Express listens on |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/studymate` | MongoDB connection string |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `NODE_ENV` | `development` | Environment mode (`development` or `production`) |

### Frontend (`client/.env.example`)
| Variable | Default / Example | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | Base URL for Axios requests |

> **Security Note:** Never commit `.env` files containing real credentials or passwords. Only `.env.example` templates are tracked in Git.

---

## 10. Running the Application

Open **two terminals** from the project root:

**Terminal 1 – Backend (`server/`):**
```bash
cd server
npm run dev
```
*(Or use `npm start` to run without nodemon.)*
Expected output:
```text
MongoDB connected: 127.0.0.1/studymate
StudyMate server running on http://localhost:5000
```

**Terminal 2 – Frontend (`client/`):**
```bash
cd client
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 11. Screenshots

> Replace these placeholders with actual screenshots captured from your running app (save images inside a `docs/screenshots/` folder before committing).

- **Dashboard (Desktop):** `![StudyMate Dashboard](docs/screenshots/dashboard.png)` *(to be added)*
- **My Tasks with Filters (Desktop):** `![My Tasks View](docs/screenshots/my-tasks.png)` *(to be added)*
- **Add / Edit Task Form:** `![Add Task Form](docs/screenshots/add-task.png)` *(to be added)*
- **Mobile Responsive View:** `![Mobile View](docs/screenshots/mobile-view.png)` *(to be added)*

---

## 12. Testing Documentation

### Backend API Verification (Executed against live MongoDB 7 on `127.0.0.1:27017`)

| # | Test Case | Endpoint / Method | Result |
| --- | --- | --- | --- |
| 0 | Server health check | `GET /api/health` | Passed (`200 OK`) |
| 1 | Create 3 tasks (overdue, in-progress, completed) | `POST /api/tasks` | Passed (`201 Created`, `isOverdue` accurate) |
| 2 | Retrieve all tasks & distinct subjects | `GET /api/tasks` | Passed (`200 OK`, count `3`) |
| 3 | Search & filter (title, subject, status, priority, overdue, invalid status) | `GET /api/tasks?...` | Passed (`200` / `400` as expected) |
| 4 | Retrieve single task by ID | `GET /api/tasks/:id` | Passed (`200 OK`) |
| 5 | Update task title and priority | `PUT /api/tasks/:id` | Passed (`200 OK`) |
| 6 | Update task status only to `Completed` | `PUT /api/tasks/:id` | Passed (`200 OK`, `isOverdue: false`) |
| 7 | Reject 7 invalid payloads (empty title/subject, missing/invalid date, invalid priority/status) | `POST /api/tasks` | Passed (all returned `400 Bad Request`) |
| 8 | Invalid MongoDB ObjectId | `GET /api/tasks/not-a-valid-id` | Passed (`400 Bad Request`) |
| 9 | Nonexistent valid ObjectId | `GET /api/tasks/507f1f77bcf86cd799439011` | Passed (`404 Not Found`) |
| 10 | Verify dashboard statistics | `GET /api/tasks/stats` | Passed (`200 OK`, exact DB counts) |
| 11 | Delete all test tasks and confirm count returns to 0 | `DELETE /api/tasks/:id` | Passed (`200 OK`, `totalTasks: 0`) |

### Frontend Build, Lint & Browser End-to-End Verification
- `npm run lint` (`oxlint`): **0 warnings, 0 errors**.
- `npm run build` (`vite build`): **Succeeded cleanly**.
- **Interactive Browser Verification (`http://127.0.0.1:5173` against live MongoDB 7):**
  - Initial empty state (`0` across all 5 dashboard stats, empty deadline/subject states) — **Passed**
  - Favicon inline SVG added (eliminated `/favicon.ico` `404` console error) — **Passed**
  - Empty form submission triggers inline validation errors (`Task title is required.`, `Subject is required.`) — **Passed**
  - Created 3 tasks via UI (`DBMS Normalization Assignment` overdue, `Operating Systems Lab 4`, `Algorithms Quiz Prep`) — **Passed**
  - Search (`Operating`), Subject (`Database Systems`), Status (`In Progress`), Priority (`High`), Overdue checkbox, and Clear Filters — **Passed**
  - Inline status update (`Algorithms Quiz Prep` → `Completed`, toast + strikethrough styling) — **Passed**
  - Edit Task modal (`OS Lab 4: CPU Scheduling`, priority `High`) — **Passed**
  - Dashboard live counts (`Total: 3`, `Pending: 1`, `In Progress: 1`, `Completed: 1`, `Overdue: 1`, `33%` completion rate, upcoming deadlines, subject progress) — **Passed**
  - Responsive mobile viewport (`390×844`) layout & collapsible sidebar drawer (no horizontal overflow) — **Passed**
  - Sort dropdown `"Due Date (Soonest)"` displays without truncation at `1280×800` — **Passed**
  - Delete confirmation modal verified before deleting each task; all 3 deleted and Dashboard returned to `0` — **Passed**

### Postman Testing Note
You should also import/test the endpoints directly in Postman to capture screenshots or verify your own MongoDB Atlas environment before submitting.

---

## 13. Known Limitations

- **No user authentication:** StudyMate is currently a single-workspace tracker without login/signup, so all tasks live in one shared `tasks` collection.
- **UTC day boundary for overdue dates:** Due dates submitted as `YYYY-MM-DD` are normalized to `00:00:00.000Z` UTC so dates never shift between timezones, which means the overdue cutoff flips at midnight UTC rather than the user's exact local midnight.
- **No pagination yet:** All matching tasks are returned in one response. This is ideal for typical student workloads, though large datasets (1,000+ tasks) would benefit from pagination.
- **State-based navigation:** Navigation switches views using React state (`activeView`) rather than URL routes (`react-router-dom`), so browser back/forward buttons do not switch between Dashboard, My Tasks, and Add New Task.
- **No automated unit/integration test suite committed:** Backend API tests were executed via a verification script against live MongoDB rather than a Jest/Supertest test suite.

---

## 14. Code0 AI Development Experience

Frigga Cloud Labs requires documenting **3–5 development activities** where the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) was used.

> **Important:** The entries below are structured templates prepared for you to complete **after** you genuinely use Code0 inside VS Code. Do not leave placeholder text when submitting—replace each bracketed field with your real prompts, observations, and outcomes.

### Overall Experience Reflection
*[Write 3–4 sentences after using Code0: What felt helpful? Where did you have to double-check or adjust Code0's suggestions? What did you learn?]*

### Activity 1: Reviewing Project Structure
- **Development Activity:** Understanding and reviewing the MERN project folder structure (`client/` and `server/`).
- **Prompt / Task Given to Code0:** *[Paste the exact prompt you gave Code0]*
- **How Code0 Assisted:** *[Summarize Code0's actual explanation or suggestions]*
- **What I Independently Verified:** *[e.g., Checked that `routes/taskRoutes.js`, `controllers/taskController.js`, and `models/Task.js` remained properly separated]*
- **Final Outcome:** *[Describe the actual result or improvement made]*

### Activity 2: Reusable React Task Component
- **Development Activity:** Reviewing or enhancing the reusable `TaskCard.jsx` or `TaskForm.jsx` component.
- **Prompt / Task Given to Code0:** *[Paste the exact prompt you gave Code0]*
- **How Code0 Assisted:** *[Summarize Code0's actual assistance]*
- **What I Independently Verified:** *[e.g., Tested add/edit/status change in browser and checked React console for warnings]*
- **Final Outcome:** *[Describe the actual outcome]*

### Activity 3: Express REST API Review
- **Development Activity:** Creating or reviewing Express REST API endpoints (`server/routes/taskRoutes.js` and `server/controllers/taskController.js`).
- **Prompt / Task Given to Code0:** *[Paste the exact prompt you gave Code0]*
- **How Code0 Assisted:** *[Summarize Code0's actual assistance]*
- **What I Independently Verified:** *[e.g., Verified `/stats` route order before `/:id` and tested every endpoint in Postman]*
- **Final Outcome:** *[Describe the actual outcome]*

### Activity 4: Debugging MongoDB Integration
- **Development Activity:** Checking or troubleshooting MongoDB connection handling and Mongoose queries (`server/config/db.js`, `server/models/Task.js`).
- **Prompt / Task Given to Code0:** *[Paste the exact prompt you gave Code0]*
- **How Code0 Assisted:** *[Summarize Code0's actual assistance]*
- **What I Independently Verified:** *[e.g., Verified live document creation, `timestamps`, and stats aggregation in MongoDB Compass/Atlas]*
- **Final Outcome:** *[Describe the actual outcome]*

### Activity 5: Validation and Error Handling Review
- **Development Activity:** Reviewing input validation and centralized error handling (`server/utils/taskValidation.js`, `server/middleware/errorHandler.js`).
- **Prompt / Task Given to Code0:** *[Paste the exact prompt you gave Code0]*
- **How Code0 Assisted:** *[Summarize Code0's actual assistance]*
- **What I Independently Verified:** *[e.g., Sent empty titles, invalid priority values, and malformed ObjectIds in Postman to confirm `400`/`404` responses]*
- **Final Outcome:** *[Describe the actual outcome]*

---

## 15. Future Improvements

- Add user authentication (JWT + bcrypt) so each student has private tasks.
- Add React Router for shareable URLs and browser history navigation.
- Add pagination on `GET /api/tasks` for larger task lists.
- Add deadline reminder notifications or email digests.
- Add automated unit and API tests using Jest/Vitest and Supertest.
- Add a calendar view alongside the task list.
