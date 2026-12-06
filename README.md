# Kanban Board – Frontend

A responsive Kanban board for team task management and progress tracking, built with React.
Create workspaces, organise tasks across **Pending**, **In Progress** and **Completed**, collaborate with
subtasks and comments, and monitor productivity on a live dashboard.

This repository contains the **frontend application**. It runs fully in the browser using a built-in
demo data layer, so no server is needed to use or demo it.

## Features

**Authentication & workspaces**
- Register and login, protected routes, session kept across reloads
- Create workspaces and switch between them
- Roles: **Admin** can invite members and delete tasks, **Member** can create and edit tasks

**Kanban board**
- Drag and drop tasks between Pending, In Progress and Completed
- Positions are saved: tasks keep their order after a reload
- Instant, optimistic updates while dragging
- Search and filter by priority or assignee

**Task management**
- Create, edit and delete tasks
- Rich text description (bold, italic, underline, bulleted and numbered lists)
- Priority (Low, Medium, High), due date and assignee
- Overdue tasks highlighted automatically
- Subtask checklist with a progress bar
- Comments with author and time

**Real-time updates**
- Changes made in one browser tab appear instantly in other open tabs, without a refresh

**Dashboard**
- Total, completed, pending, in-progress and overdue task counts
- Overall completion percentage
- Line chart of tasks completed over time
- Pie chart of tasks per assignee

## Tech stack

| Area | Technology |
|---|---|
| UI | React 19, Vite |
| State management | Redux Toolkit, React Redux |
| Routing | React Router |
| Styling | Tailwind CSS |
| Drag and drop | @hello-pangea/dnd |
| Charts | Recharts |

## Getting started

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:5173>.

| Script | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run the linter |

## How to use the app

1. **Register** an account and **log in**.
2. Create a **workspace**. You become its Admin.
3. Click **+ New task** (or the **+** on a column) to add tasks with a description, priority, due date and assignee.
4. **Drag** tasks between columns. Click a task to edit it, add subtasks, or write comments.
5. Open the **Dashboard** tab to see progress and charts.

To try **inviting a teammate**: log out, register a second account, log back in as the first, and use **Invite** with the second account's email.
To see **live updates**: open the app in two browser tabs and change a task in one of them.

Data is stored in the browser (localStorage). Clear the site data to reset everything.

## Project structure

```
src/
├── app/
│   └── store.js              Redux store
├── features/                 Redux slices (state and actions)
│   ├── auth/
│   ├── workspaces/
│   ├── tasks/
│   └── analytics/
├── components/               Reusable UI
│   ├── Board, Column, TaskCard        drag-and-drop board
│   ├── TaskModal, RichTextEditor      create and edit tasks
│   ├── SubtaskList, CommentSection    task details
│   ├── StatsCards, CompletionChart,
│   │   AssigneeChart                  dashboard widgets
│   └── Navbar, Layout, Modal, ...     app shell and shared UI
├── pages/                    Login, Register, Board, Dashboard
├── services/                 data layer (api, demo backend, live updates)
├── hooks/useRealtime.js      keeps the store in sync with live updates
└── utils/                    ordering, dates, sanitiser, constants
```

## How it works

- **State:** Redux Toolkit slices hold the user, workspaces, tasks and analytics. Components read state with
  selectors and change it by dispatching async actions.
- **Drag and drop:** dropping a task moves it in the store immediately, then saves its new column and position.
  If saving fails, the board reloads the correct data.
- **Ordering:** each task has a position inside its column. Moving a task renumbers the affected columns so
  positions never repeat (`src/utils/ordering.js`).
- **Security:** rich text is sanitised before it is saved or shown, and a protected route sends logged-out users to the login page.
- **Data layer:** all data access goes through `src/services/api.js`. The default is the browser-based demo
  backend, so every feature works offline.

## Connecting a backend (optional)

The data layer is designed to switch to a REST and WebSocket server without changing any UI code.
Create a `.env` file and set:

```
VITE_USE_MOCK=false
VITE_API_URL=/api
```

`src/services/realApi.js` lists the endpoints the frontend expects.

## Team

Team 3– Code Risers

| Member | Responsibility |
|---|---|
| Arun | Foundation, authentication and workspaces |
| Varshith | Kanban board and task features |
| Dileep | Data layer, real-time updates and dashboard |

