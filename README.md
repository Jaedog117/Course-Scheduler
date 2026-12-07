# Aurora CS Course Scheduler (Final Milestone)

A full-stack app that displays the Aurora CS Developer Track course catalog, tracks which courses a student has completed, and shows which courses are available or locked based on prerequisites.

The Final Milestone adds **real authentication**. Students register and log in, the AuthServer issues a **JWT**, and the course API only accepts requests that carry a valid token. Each student sees and saves only their own completion history.

**Course:** CSC3700, Advanced Web Application Development, Fall 2026
**Authors:** Johnny Christiansen & Jaedon Vaughn
**Branch:** `M3---Course-Scheduler`

## Tech Stack

| Layer     | Technology                                     | Runs on               |
| --------- | ---------------------------------------------- | --------------------- |
| Front end | React + Vite + Bootstrap + React Router        | http://localhost:5173 |
| Auth API  | Node + Express + bcrypt + jsonwebtoken + mysql2 | http://localhost:3001 |
| Course API| Node + Express + jsonwebtoken + mysql2         | http://localhost:3002 |
| Database  | MySQL (team database)                          | class MySQL server    |

The AuthServer and the NodeServer never talk to each other. They share one secret (`ACCESS_TOKEN_SECRET`): the AuthServer signs tokens with it and the NodeServer verifies them.

## Prerequisites

- [Node.js](https://nodejs.org/) v20.19+ (or v22.12+) and npm
- Access to a MySQL database (credentials from the team credential sheet)

## How to Run

You will run **three programs in three terminals**.

1. **Clone the repo and check out the final milestone branch**

   ```bash
   git clone https://github.com/Jaedog117/Course-Scheduler
   cd Course-Scheduler
   git checkout M3---Course-Scheduler
   ```

2. **Generate the shared secret** (run once, copy the output)

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Create `auth-server/.env`** from the example (it is not committed to git):

   ```bash
   # Windows (Command Prompt)
   copy auth-server\.env.example auth-server\.env

   # Mac / Linux / PowerShell
   cp auth-server/.env.example auth-server/.env
   ```

   ```
   ACCESS_TOKEN_SECRET=<paste the generated secret>
   PORT=3001
   DB_HOST=...
   DB_USER=...
   DB_PASSWORD=...
   DB_NAME=...
   CLIENT_ORIGIN=http://localhost:5173
   ```

4. **Create `server/.env`** the same way. `ACCESS_TOKEN_SECRET` must be **exactly the same value** as in `auth-server/.env`:

   ```bash
   # Windows (Command Prompt)
   copy server\.env.example server\.env

   # Mac / Linux / PowerShell
   cp server/.env.example server/.env
   ```

   ```
   ACCESS_TOKEN_SECRET=<same value as auth-server/.env>
   PORT=3002
   DB_HOST=...
   DB_USER=...
   DB_PASSWORD=...
   DB_NAME=...
   CLIENT_ORIGIN=http://localhost:5173
   ```

5. **Create the React `.env`** in the project root:

   ```bash
   # Windows (Command Prompt)
   copy .env.example .env

   # Mac / Linux / PowerShell
   cp .env.example .env
   ```

   ```
   VITE_API_BASE_URL=http://localhost:3002
   VITE_AUTH_URL=http://localhost:3001
   ```

6. **Set up the database.** Run these scripts against your database **in this order** (phpMyAdmin's SQL tab works fine):

   1. `server/sql/schema.sql` (drops and recreates every table, so it also resets the database)
   2. `server/sql/seed.sql`
   3. `server/sql/migration.sql` (adds the `password_hash` column; run it once, right after the two scripts above)

7. **Seed the test users** (hashes the passwords with bcrypt):

   ```bash
   cd auth-server
   npm install
   node util/seed.js
   ```

8. **Start the AuthServer** (terminal 1, from `auth-server/`; leave it running)

   ```bash
   node server.js
   ```

9. **Start the NodeServer** (terminal 2)

   ```bash
   cd server
   npm install
   npm run dev
   ```

10. **Start the React app** (terminal 3, from the project root)

    ```bash
    npm install
    npm run dev
    ```

11. Open **http://localhost:5173**. You will be sent to the login page.

### Test accounts

| Username   | Password      | Starts with                 |
| ---------- | ------------- | --------------------------- |
| `student1` | `password123` | CSC1700 and CSC2200 completed |
| `student2` | `password123` | nothing completed           |
| `student3` | `password123` | nothing completed           |

You can also create your own account on the Register page.

## API

### AuthServer (port 3001)

| Method | Route     | Purpose                                         | Success | Errors   |
| ------ | --------- | ----------------------------------------------- | ------- | -------- |
| POST   | /register | Create a user (password stored as a bcrypt hash)| 201     | 400, 409 |
| POST   | /login    | Check the password and return `{ accessToken }` | 200     | 400, 401 |

The token is a JWT with the payload `{ id, name }` that expires after 1 hour.

### NodeServer (port 3002)

All routes start with `/api`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Route               | Protected | Purpose                                               | Success | Errors             |
| ------ | ------------------- | --------- | ----------------------------------------------------- | ------- | ------------------ |
| GET    | /api/courses        | No        | All courses, each with a `prerequisites` array        | 200     |                    |
| GET    | /api/courses/:id    | No        | One course                                            | 200     | 404                |
| POST   | /api/courses        | Yes       | Create a course and its prerequisite rows             | 201     | 400, 401/403       |
| PUT    | /api/courses/:id    | Yes       | Update a course and replace its prerequisites         | 200     | 400, 401/403, 404  |
| DELETE | /api/courses/:id    | Yes       | Delete a course                                       | 200     | 401/403, 404       |
| GET    | /api/completions    | Yes       | The logged-in student's completed course ids          | 200     | 401/403            |
| PUT    | /api/completions    | Yes       | Replace the student's completed list (prereqs enforced)| 200    | 400, 401/403       |

A missing token returns **401**; an invalid or expired token returns **403**. The user id always comes from the verified token (`req.user.id`), never from the request.

`server/requests.http` has a test for every route, including the 10 required auth cases. Run the **Login** request first: it stores the token the other requests use.

## Features

- Register and log in; passwords are stored only as bcrypt hashes
- JWT authentication with an `authenticateToken` middleware on every protected route
- `RequireAuth` wrapper: the home page redirects to `/login` when there is no valid token
- Each student has their own completion history
- Course catalog loaded from the Express API with a custom `useFetch` hook (sends the token automatically)
- Loading and error states
- Checkbox to mark courses Completed, enforced by prerequisites (front end **and** server)
- Unchecking a course automatically unchecks every course that depends on it
- Completed / Available / Locked status badges
- Filter: All Courses, Completed Only, Remaining
- Progress summary (X of N completed, available, locked)
- Save button writes progress to the database; reloading the page shows the saved state
- Navbar with Home, About, Login/Logout, and Register; the About page shows version 3.0.0

## Project Structure

```
auth-server/
  util/database.js, seed.js     mysql2 pool; seeds the hashed test users
  server.js                     POST /register and POST /login
  .env.example                  Template for auth-server/.env
server/
  sql/schema.sql, seed.sql, migration.sql
  routes/                       courses.js, completions.js
  util/                         database.js, courseData.js, validateCourse.js, authenticateToken.js
  server.js                     Express app (port 3002)
  requests.http                 API tests (WebStorm HTTP Client)
  .env.example                  Template for server/.env
src/
  components/                   CourseCard, CourseList, NavBar, ProgressSummary, RequireAuth
  hooks/useFetch.js             Data fetching hook (adds the Authorization header)
  pages/                        HomePage, AboutPage, LoginPage, RegisterPage
  utils/auth.js                 Token helpers
.env.example                    Template for the React .env
```
