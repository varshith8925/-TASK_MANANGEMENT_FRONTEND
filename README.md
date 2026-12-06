# Kanban Board – Task Management

A responsive, real-time Kanban board for team task management and progress tracking.
Teams create workspaces, organise work across **Pending**, **In Progress** and **Completed** columns,
collaborate with subtasks and comments, and follow progress on a productivity dashboard.

> **Status:** this repository contains the complete **frontend**. It ships with a built-in demo
> mode (browser storage) so the whole app is usable without a server, and a ready-made API client
> for the Node.js / Express / Socket.io backend described below.

## Features

**Authentication & workspaces**
- Register / login with JWT, protected routes, automatic logout when the token expires (`401`)
- Create workspaces and switch between them
- Role-based access: **Admin** can invite members and delete tasks, **Member** can create and edit tasks

**Interactive Kanban board**
- Drag and drop tasks between Pending, In Progress and Completed (`@hello-pangea/dnd`)
- Optimistic updates: the UI moves instantly, then the new `status` and `order` are saved with `PUT /api/tasks/:id`
- If saving fails the board re-syncs from the server
- Search and filter by priority or assignee

**Advanced task management**
- Rich text description (bold, italic, underline, lists), sanitised before it is stored or shown
- Priority levels, due dates, assignee
- Overdue tasks are highlighted (due date in the past and not Completed)
- Subtask checklist with progress bar
- Comments with author and timestamp

**Real-time collaboration**
- Socket.io client joins the workspace room and listens for `task_created`, `task_updated`, `task_deleted`
- The Redux store updates immediately, no page reload

**Analytics dashboard (Recharts)**
- Total, completed, pending, in-progress and overdue counts
- Overall completion percentage
- Line chart: tasks completed over time (last 14 days)
- Pie chart: task distribution by assignee

## Tech stack

| Area | Technology |
|---|---|
| UI | React 19, Vite |
| State | Redux Toolkit, React Redux |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 |
| Drag and drop | @hello-pangea/dnd |
| Charts | Recharts |
| HTTP | Axios (JWT `Bearer` token interceptor) |
| Real-time | Socket.io client |

## Getting started

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

The app starts on <http://localhost:5173>.

| Script | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run the linter |

### Environment variables

Create a `.env` file in the project root (all optional):

```
VITE_USE_MOCK=true
VITE_API_URL=/api
VITE_SOCKET_URL=
```

| Variable | Default | Meaning |
|---|---|---|
| `VITE_USE_MOCK` | `true` | `true` = demo mode (data in browser localStorage). `false` = use the real backend |
| `VITE_API_URL` | `/api` | Base URL of the REST API |
| `VITE_SOCKET_URL` | same origin | Socket.io server URL |

## Demo mode

With `VITE_USE_MOCK=true` (the default) the app runs entirely in the browser. The demo backend mirrors the
real API behaviour, including role checks, `401` / `403` errors and the ordering rule, so you can try every feature:

1. Open the app and **register** an account, then create a **workspace**. You become its Admin.
2. Create tasks, drag them between columns, add subtasks and comments, then open the **Dashboard**.
3. To try **invites**: log out, register a second account, log back in as the first, and use **Invite** with the second account's email.
4. To see **real-time updates**: open the app in two browser tabs and change a task in one tab. The other updates instantly.

Demo data lives in the browser's localStorage. Clear site data to reset it.

## Project structure

```
src/
├── app/store.js              Redux store
├── features/
│   ├── auth/                 login, register, logout
│   ├── workspaces/           workspaces, members, roles
│   ├── tasks/                tasks, drag and drop moves, subtasks, comments
│   └── analytics/            dashboard data
├── services/
│   ├── api.js                chooses demo or real API
│   ├── realApi.js            Axios client for the Express backend
│   ├── mockApi.js            browser-only demo backend
│   ├── socket.js             Socket.io client (and demo broadcast)
│   └── config.js             environment settings
├── hooks/useRealtime.js      subscribes the store to socket events
├── components/               Board, Column, TaskCard, TaskModal, charts, ...
├── pages/                    Login, Register, Board, Dashboard
└── utils/                    ordering rule, dates, sanitiser, constants
```

## Backend contract

The API client (`src/services/realApi.js`) expects these endpoints. Protected routes need
`Authorization: Bearer <JWT>`; errors use `{ "error": "message" }` with proper status codes.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register, returns `{ token, user }` |
| POST | `/api/auth/login` | Login, returns `{ token, user }` or `401` |
| GET / POST | `/api/workspaces` | List my workspaces / create one |
| GET | `/api/workspaces/:id` | Workspace with members |
| POST | `/api/workspaces/:id/invite` | Invite a member (Admin only) |
| GET / POST | `/api/workspaces/:id/tasks` | List / create tasks |
| PUT | `/api/tasks/:id` | Update details, status or order |
| DELETE | `/api/tasks/:id` | Delete a task (Admin only) |
| POST | `/api/tasks/:id/subtasks` | Add a subtask |
| PUT / DELETE | `/api/tasks/:id/subtasks/:subtaskId` | Update / remove a subtask |
| POST | `/api/tasks/:id/comments` | Add a comment |
| GET | `/api/workspaces/:id/analytics` | Dashboard statistics |

Accessing a workspace you do not belong to returns `403 Forbidden`.

**Socket.io events** (server to workspace room): `task_created`, `task_updated`, `task_deleted`.
Clients send `join_workspace` / `leave_workspace` with the workspace id.

**Ordering rule:** `order` is the 0-based position inside a column (workspace + status). When a task moves, the
backend removes it from its old column, inserts it at the new index, and renumbers both columns so indices stay
contiguous with no duplicates. The frontend applies the same rule (`src/utils/ordering.js`), so concurrent
moves converge on the same result.

**Overdue tasks:** a task is overdue when its UTC `dueDate` is in the past and its status is not `Done`.

## Task data

```json
{
  "id": "uuid",
  "title": "Setup Database",
  "description": "<p>rich text</p>",
  "status": "Pending | Processing | Done",
  "priority": "Low | Medium | High",
  "dueDate": "2026-12-10T23:59:59.000Z",
  "order": 0,
  "workspaceId": "uuid",
  "assigneeId": "uuid | null",
  "subtasks": [{ "id": "uuid", "title": "...", "isCompleted": false, "taskId": "uuid" }],
  "comments": [{ "id": "uuid", "content": "...", "userId": "uuid", "taskId": "uuid", "createdAt": "..." }]
}
```

## Team

Team 36 – Code Risers

| Member | Responsibility |
|---|---|
| Arun | Foundation, authentication and workspaces |
| Varshith| Kanban board and task features |
| Dileep | API layer, real-time and dashboard |

