# Taskflow – Task Management System

Taskflow is a small task management app for keeping everyday work visible. It lets a single user record tasks, set status and priority, track due dates, and quickly find work that needs attention.

<img width="947" height="452" alt="image" src="https://github.com/user-attachments/assets/b87d78c3-4fbc-4c84-a47a-c0109c4f2d43" />
]

## Features and workflows

- Create, edit, and delete tasks with a title, description, status, priority, and optional due date.
- Update status directly from a task card.
- Search task titles and descriptions, filter by status and priority, and sort by creation date, due date, or priority.
- See live totals for all tasks and each status.
- Identify overdue tasks and get clear loading, empty, error, and confirmation states.

## Tech stack

- React 19 and Vite 8
- Axios
- Node.js, Express 5, and Mongoose 9
- MongoDB

## Architecture

```mermaid
flowchart LR
  Browser[React dashboard] -->|Axios /api| API[Express API]
  API --> Routes[Task routes]
  Routes --> Controller[Task controller]
  Controller --> Model[Mongoose Task model]
  Model --> DB[(MongoDB)]
```

```text
backend/
  config/db.js             MongoDB connection
  controllers/taskController.js
  middleware/errorMiddleware.js
  models/Task.js
  routes/taskRoutes.js
  server.js
frontend/src/
  components/              Navbar, StatsBar, TaskCard, TaskForm
  pages/Dashboard.jsx
  services/taskService.js
  App.jsx
  index.css
```

## Setup

Requirements: Node.js compatible with Vite 8 and a MongoDB connection string.

1. Install backend dependencies: `cd backend` then `npm install`.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` to your MongoDB connection string. Keep this file private.
3. Install frontend dependencies: `cd ../frontend` then `npm install`.
4. Copy `frontend/.env.example` to `frontend/.env` if you need to override the API address. The default is `http://localhost:5000/api`.

## Run locally

Start the API in one terminal from `backend/`:

```sh
npm start
```

Start the web app in another terminal from `frontend/`:

```sh
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`. The API health endpoint is `http://localhost:5000/api/health`.

## API reference

All task paths start with `/api/tasks`. JSON task fields are `title`, `description`, `status`, `priority`, and `dueDate`.

| Method | Path | Query parameters / body | Success | Other responses |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | — | 200, `{ "status": "ok", "database": "connected" }` | — |
| GET | `/api/tasks/stats` | — | 200, `{ "total": 0, "pending": 0, "inProgress": 0, "completed": 0 }` | 500 |
| GET | `/api/tasks` | Optional `status`, `priority`, `search`, `sort` (`newest`, `dueDate`, `priority`) | 200, task array | 400 invalid enum filter |
| GET | `/api/tasks/:id` | — | 200, task | 400 malformed ID; 404 missing task |
| POST | `/api/tasks` | `{ "title": "Prepare demo", "description": "", "status": "Pending", "priority": "Medium", "dueDate": null }` | 201, task | 400 invalid input |
| PUT | `/api/tasks/:id` | Any allowed task fields, e.g. `{ "status": "In Progress" }` | 200, updated task | 400 malformed ID or invalid input; 404 missing task |
| DELETE | `/api/tasks/:id` | — | 200, `{ "message": "Task deleted successfully", "id": "…" }` | 400 malformed ID; 404 missing task |

The title is required and must contain 3–100 characters. Descriptions are limited to 500 characters. Due dates accept a valid date string, `null`, or an empty string (stored as `null`).

## Verification summary

Checks executed for this copy:

- Passed `node --check` for `server.js`, `config/db.js`, `models/Task.js`, `controllers/taskController.js`, `routes/taskRoutes.js`, and `middleware/errorMiddleware.js`.
- Started the backend against the configured MongoDB; it connected and listened on port 5000 without Express or Mongoose warnings.
- Passed live HTTP checks: health, stats, task list, malformed and missing IDs, empty/short/whitespace titles, invalid ISO due date, malformed JSON, valid create/update, invalid update, search, empty filters, status and priority filters, invalid enum filter, priority sorting, and unknown route.
- Deleted the uniquely named temporary task after CRUD checks.
- Passed frontend `npm run lint` with no warnings and `npm run build` using Vite 8.4.6.
- Confirmed `.env`, `node_modules`, and `dist` are ignored, and no root `package-lock.json` exists.

## Known limitations

- Single-user app with no authentication or authorization.
- Task list has no pagination.
- No drag-and-drop ordering or collaboration features.
- Priority sorting uses the fixed order High, Medium, Low.

## Screenshots 

<img width="377" height="428" alt="image" src="https://github.com/user-attachments/assets/47e78ee8-12a4-4dff-91e0-a70d622f0241" />
<img width="943" height="443" alt="image" src="https://github.com/user-attachments/assets/2b86ad5d-ef66-47ea-8b4e-ee7a5b3827af" />
<img width="946" height="432" alt="image" src="https://github.com/user-attachments/assets/9f62b4ac-36b4-4280-baf7-c5c2c5f21093" />








