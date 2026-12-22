# To-Do Planner (full stack)

A to-do application with accounts. The React frontend talks to an Express and MongoDB REST API, and every task belongs to the person who created it.

## Folders

| Folder | What is inside |
| --- | --- |
| `frontend/` | React app built with Vite: login, signup, dashboard |
| `backend/` | Express API: JWT authentication, task routes, Mongoose models, tests |
| `SETUP.md` | Database and environment variable guide |

## Quick start

You need Node.js 20.19 or newer and a running MongoDB server.

```
npm run setup
npm run dev
```

Open http://localhost:5173 and create an account. If something does not start, see [SETUP.md](SETUP.md).

| Command | What it does |
| --- | --- |
| `npm run setup` | Installs everything and creates `backend/.env` with new random keys |
| `npm run dev` | Starts the API on port 4000 and the frontend on port 5173 |
| `npm test` | Runs the API tests against a separate test database |
| `npm run build`, then `npm start` | Builds the frontend and serves the whole app from port 4000 |

## API

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | 201 | 400, 409, 429 |
| POST | `/api/auth/login` | 200 | 400, 401, 429 |
| POST | `/api/auth/refresh` | 200, or 204 when there is no cookie | 401 |
| POST | `/api/auth/logout` | 204 | |
| GET | `/api/tasks` (`?completed=true` or `false`) | 200 | 400, 401 |
| POST | `/api/tasks` | 201 | 400, 401 |
| GET | `/api/tasks/:id` | 200 | 400, 401, 404 |
| PUT, PATCH | `/api/tasks/:id` | 200 | 400, 401, 404 |
| DELETE | `/api/tasks/:id` | 204 | 400, 401, 404 |

All task routes need an `Authorization: Bearer <token>` header.

## How login works

1. Signup or login returns a 15-minute access token. The frontend keeps it in memory and sends it with every task request.
2. The same response sets a 7-day refresh token in an HttpOnly cookie, which JavaScript cannot read.
3. When the page reloads or the access token expires, the frontend uses the cookie to get a new access token.
4. Logging out clears the cookie. Without a session, the dashboard redirects to the login page.
