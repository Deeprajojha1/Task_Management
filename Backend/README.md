# Backend API (Express + MongoDB)

Backend service for Employee Task Management System.

## Tech

- Node.js + Express
- MongoDB + Mongoose
- JWT Auth
- Cookie-based session support
- Role middleware (`ADMIN`, `EMPLOYEE`)

## Run

```bash
cd Backend
npm install
npm run dev
```

Server: `http://localhost:3000`

## Environment Variables

Create `Backend/.env`:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
DB_NAME=Assesment
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
COOKIE_NAME=token
COOKIE_EXPIRE=7
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## Auth Rules

- Token can come from:
  - HTTP-only cookie (`COOKIE_NAME`)
  - `Authorization: Bearer <token>` header
- Protected routes use `auth` middleware
- Admin-only routes use `isAdmin` middleware

## Data Models

### User

- `name`
- `email` (unique)
- `password` (hashed)
- `role` -> `ADMIN | EMPLOYEE`

### Task

- `title`
- `description`
- `priority` -> `LOW | MEDIUM | HIGH`
- `deadline` (Date)
- `status` -> `PENDING | IN_PROGRESS | COMPLETED | EXPIRED`
- `assignedTo` -> User ref
- `createdBy` -> User ref

## Status Lifecycle

- New task defaults to `PENDING`
- User/Admin can set:
  - `PENDING`
  - `IN_PROGRESS`
  - `COMPLETED`
- `EXPIRED` is **system-managed**
  - Deadline passed and status is not completed -> backend marks `EXPIRED`
  - Manual `EXPIRED` updates are blocked

## API Endpoints

Base URL: `http://localhost:3000/api`

### Auth

- `POST /auth/register` -> Register user
- `POST /auth/login` -> Login user
- `POST /auth/logout` -> Logout (auth required)
- `GET /auth/me` -> Current user profile (auth required)
- `GET /auth/users?role=EMPLOYEE` -> List users (admin only)

### Tasks

- `POST /tasks` -> Create task (admin only)
- `GET /tasks` -> Get all tasks (admin only)
- `GET /tasks/my` -> Get my tasks (auth required)
- `GET /tasks/:id` -> Get task details by id (admin/assignee/creator)
- `PATCH /tasks/:id/status` -> Update task status (admin or assignee)
- `PUT /tasks/:id` -> Update full task (admin only)
- `DELETE /tasks/:id` -> Delete task (admin only)

## Request Examples

### Create Task

```json
{
  "title": "Assignment Submission Review",
  "description": "Review submissions and finalize marks.",
  "priority": "HIGH",
  "deadline": "2026-03-01T12:30:00.000Z",
  "assignedTo": "65f1b8a6c9d2e74f1a2b3c4d"
}
```

### Update Status

```json
{
  "status": "IN_PROGRESS"
}
```

## Error Format

Validation failures return:

```json
{
  "message": "Validation failed",
  "errors": {
    "title": "Title is required"
  }
}
```
