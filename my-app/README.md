# Frontend (React + Redux + Vite)

Frontend app for Employee Task Management System.

## Tech

- React 19
- Redux Toolkit + React Redux
- React Router
- React Icons
- `react-loader-spinner` (`ThreeDots`) + custom clip-loader CSS

## Run

```bash
cd my-app
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Scripts

- `npm run dev` -> local development
- `npm run build` -> production build
- `npm run lint` -> lint check
- `npm run preview` -> preview production build

## Folder Structure

```text
my-app/
├── src/
│   ├── components/
│   │   ├── Login/
│   │   ├── Dashboard/
│   │   ├── Tasks/
│   │   ├── Users/
│   │   ├── Common/
│   │   └── customHooks/
│   ├── services/
│   ├── constants/
│   ├── context/
│   ├── hooks/
│   ├── App.jsx
│   └── main.jsx
└── redux/
    ├── store.js
    └── slices/
```

## Routing

Defined in `src/App.jsx`:

- `/login`
- `/admin/dashboard`
- `/employee/dashboard`
- `/tasks/:taskId` (task details page)
- `*` -> Page Not Found

## Auth Flow

- Custom hook `useGetCurrentUser` runs on app load.
- Calls backend `GET /api/auth/me`.
- If authenticated:
  - user stays logged in even after tab close/reopen
  - redirected to role dashboard automatically
- If not authenticated:
  - redirected to `/login`

## State Management

Redux store slices:

- `authSlice` -> user auth/session state
- `taskSlice` -> task list + fetch status + errors
- `userSlice` -> employee list + fetch status + errors

Fetch status uses:

- `initial`
- `pending`
- `failure`
- `success`

## API Layer

Centralized service files:

- `src/services/apiClient.js` -> base URL and request handling
- `src/services/authService.js` -> auth/user calls
- `src/services/taskService.js` -> task CRUD/status/details calls

Base URL:

- `http://localhost:3000/api`

## UI Flow

### Admin

1. Login
2. Dashboard loads users + tasks
3. Create/edit/delete/assign/update tasks
4. Click any task card -> go to details page

### Employee

1. Login
2. See assigned tasks
3. Update status
4. Click task card -> view details page

## Task Details Page

Route: `/tasks/:taskId`

- Fetches single task details
- Shows metadata (creator, assignee, deadline, priority)
- Allows status update

## Responsive Notes

- Dashboards are mobile-responsive
- Fixed top header
- Compact mobile action buttons
- No horizontal overflow on small screens

## Important Behavior

- Task status `EXPIRED` is system-managed from backend
- Frontend displays `EXPIRED` but disables manual selection
