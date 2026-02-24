# Employee Task Management System

Mini SaaS-style full-stack application with role-based access for **Admin** and **Employee**.

This repository has two main apps:
- `Backend/` -> Express + MongoDB API
- `my-app/` -> React + Redux frontend

## Project Structure

```text
webgharAssement/
├── Backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── models/
│   ├── config/
│   └── server.js
└── my-app/
    ├── src/
    │   ├── components/
    │   ├── services/
    │   ├── constants/
    │   ├── context/
    │   └── hooks/
    └── redux/
        ├── store.js
        └── slices/
```

## Quick Start

Open 2 terminals from project root:

### 1) Start Backend

```bash
cd Backend
npm install
npm run dev
```

Backend default URL: `http://localhost:3000`

### 2) Start Frontend

```bash
cd my-app
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`

## Full App Flow

### Authentication Flow

1. User opens frontend.
2. `useGetCurrentUser` hook calls `GET /api/auth/me`.
3. If auth cookie/token valid:
   - Redux auth state becomes authenticated.
   - User auto-redirects to role dashboard:
     - `ADMIN` -> `/admin/dashboard`
     - `EMPLOYEE` -> `/employee/dashboard`
4. If not authenticated:
   - User is routed to `/login`.

### Task Flow

1. Admin creates task with title, description, priority, deadline, assignee.
2. Employee sees assigned tasks in their dashboard.
3. Employee/Admin updates task status (`PENDING`, `IN_PROGRESS`, `COMPLETED`).
4. If deadline passes and task is not completed:
   - Backend auto-changes status to `EXPIRED`.
   - `EXPIRED` is system-managed (manual set is blocked).

### Details Page Flow

1. User clicks a task card.
2. Frontend navigates to `/tasks/:taskId`.
3. Frontend fetches `GET /api/tasks/:id`.
4. Task details page shows full metadata and status controls.

## Role-Based Capabilities

### Admin

- Login / Logout
- Create task
- Edit task
- Delete task
- Assign task to employee
- View all tasks
- Update task status
- View dashboard metrics

### Employee

- Login / Logout
- View assigned tasks
- View task details
- Update own task status
- View dashboard metrics

## Dashboard Metrics

### Admin Dashboard

- Total Tasks
- Completed Tasks
- Pending Tasks
- Expired Tasks
- Total Users

### Employee Dashboard

- My Tasks
- Completed Tasks
- Pending Tasks
- Expired Tasks

## API + UI Docs

- Backend detailed docs: [Backend/README.md](./Backend/README.md)
- Frontend detailed docs: [my-app/README.md](./my-app/README.md)
