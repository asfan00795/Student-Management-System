# Student Management System

Full-stack student CRUD application: React/Vite frontend, Express REST API, TiDB Cloud database.

## Project structure

- `backend/sql/schema.sql` — database and table setup plus sample rows
- `backend/src/db.js` — TiDB connection pool (TLS)
- `backend/src/server.js` — REST endpoints
- `frontend/src/App.jsx` — student directory, dashboard, create/edit/delete/search/filter UI

## Run locally

1. Create a TiDB Cloud cluster and copy its connection details.
2. In TiDB SQL Editor, execute `backend/sql/schema.sql`.
3. In `backend`, run `npm install`, copy `.env.example` to `.env`, and fill in TiDB credentials.
4. Run `npm run dev` (API at `http://localhost:5001`).
5. In `frontend`, run `npm install`, copy `.env.example` to `.env`, then `npm run dev` (Vite at `http://localhost:5173`).
6. Test API routes with Postman before deploying.

## API

- `GET /` — API status
- `GET /api/health` — database connectivity
- `GET /api/students` — list; optional `?q=rahul&course=Computer%20Science`
- `GET /api/students/:id` — one student
- `POST /api/students` — create
- `PUT /api/students/:id` — update
- `DELETE /api/students/:id` — delete
- `GET /api/dashboard` — summary

POST/PUT JSON body: `full_name`, `email`, `course`, `year_of_study` (1-6), optional `phone`, `address`.

## Render deployment

Deploy backend as a Web Service with root directory `backend`, build command `npm install`, start command `npm start`. Add `PORT` (Render supplies it), `DB_HOST`, `DB_PORT=4000`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=student_management`, and `FRONTEND_URL` (the deployed frontend URL). Never commit `.env`.

Deploy frontend as a Static Site with root directory `frontend`, build command `npm install && npm run build`, publish directory `dist`. Add `VITE_API_URL` equal to the backend Render URL (no trailing slash), then redeploy after setting it. Set backend `FRONTEND_URL` to the exact frontend URL and redeploy backend.
