# Spectrum Credit — Loan Application Management System

A web dashboard for Spectrum Credit staff to manage loan applications. After signing in, staff can create, view, search, filter, edit and delete applications for the Civil Servant, SME and Nkwazi loan products. Each application gets a unique reference (`SC-<year>-<sequence>`) and moves through the `Pending`, `Approved` and `Rejected` statuses. Summary cards show the state of the pipeline at a glance. A JWT-protected Express API serves the React frontend and stores data in PostgreSQL.

## Submission details

| Item | Value |
| --- | --- |
| Live application URL | https://sc-loan-application-management-syst.vercel.app |
| Backend API URL | https://scloanapplicationmanagementsystem-production.up.railway.app |
| Source code repository | https://github.com/phillipphiri470/SCLoanApplicationManagementSystem |
| Database technology & hosting | PostgreSQL, hosted on Supabase (AWS eu-west-1, Ireland) |

## Tech stack

| Layer | Technology | Hosting |
| --- | --- | --- |
| Backend | Node.js, Express 5, `pg`, JWT (`jsonwebtoken`), `bcrypt` | Railway |
| Frontend | React 19, Vite, React Router, Axios | Vercel |
| Database | PostgreSQL | Supabase |

## Repository layout

```
backend/     Express API (src/), SQL migrations (migrations/), helper scripts (scripts/)
frontend/    React + Vite single-page app
```

## Local setup

Prerequisites: Node.js 20.19+ (or 22.12+), npm, and a Supabase project (see [Database setup](#database-setup)).

```bash
git clone https://github.com/phillipphiri470/SCLoanApplicationManagementSystem.git
cd SCLoanApplicationManagementSystem

# Backend
cd backend
npm install
cp .env.example .env      # then fill in the values
npm run dev               # or: npm start

# Frontend (in a second terminal)
cd frontend
npm install
cp .env.example .env      # then fill in the values
npm run dev               # serves on port 5173
```

### Environment variables

Never commit `.env` files. Only the `.env.example` templates are tracked.

**Backend (`backend/.env`)**

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Supabase Postgres connection string (use the connection **pooler** string) |
| `JWT_SECRET` | Long random string used to sign login tokens |
| `PORT` | Port the API listens on. Railway sets this automatically. Locally, it defaults to 5000 if left empty. |
| `FRONTEND_ORIGIN` | The one frontend origin allowed by CORS (a single URL, no trailing slash) |

**Frontend (`frontend/.env`)**

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API, including the `/api` suffix |

For local development, `FRONTEND_ORIGIN` is the Vite dev server's origin on port 5173. `VITE_API_URL` is the backend's local address on its `PORT` with `/api` appended.

## Database setup

The schema is in `backend/migrations/`. Apply the files in numeric order to a new Supabase project:

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**. Paste the contents of `backend/migrations/001_init.sql` and run it.
3. Do the same for `backend/migrations/002_application_ref_counters.sql`.
4. Click **Connect**, open the **Connection String** tab, set **Method** to **Session pooler**, and copy the URI (its host ends in `pooler.supabase.com`). Replace the password placeholder with your database password and use the result as `DATABASE_URL`. Use the pooler rather than the direct connection, because the direct host is IPv6-only and Railway cannot reach it.

You can apply the migrations with `psql` instead:

```bash
psql "$DATABASE_URL" -f backend/migrations/001_init.sql
psql "$DATABASE_URL" -f backend/migrations/002_application_ref_counters.sql
```

Check the connection and create the first staff login:

```bash
cd backend
node scripts/test-connection.js
# Set username, plainPassword and role (e.g. 'staff') in scripts/seed-user.js,
# run it, then clear the values again so they are never committed.
node scripts/seed-user.js
```

## Deployment

Deploy in this order: database, backend, frontend. Then go back and set the backend's CORS origin.

### Backend → Railway

1. In Railway, choose **New Project → Deploy from GitHub repo** and select this repository.
2. In the service's **Settings**, set **Root Directory** to `backend`. Railway detects Node, runs `npm install`, and then runs `npm start` (`node src/server.js`).
3. In the service's **Variables** tab, add `DATABASE_URL` and `JWT_SECRET`, then click **Deploy** to apply them. `FRONTEND_ORIGIN` is added once the frontend is live. Do not set `PORT`: Railway provides it, and the server reads `process.env.PORT`.
4. Under **Settings → Networking**, click **Generate Domain**. This public URL is the backend URL.

### Frontend → Vercel

1. In Vercel, choose **Add New → Project** and import this repository.
2. Set **Root Directory** to `frontend`. Vercel detects Vite automatically: the build command is `npm run build` and the output directory is `dist`.
3. Under **Environment Variables** (later at **Project Settings → Environment Variables**), add `VITE_API_URL` = the Railway domain followed by `/api`. Vite builds this value into the bundle, so redeploy whenever you change it.
4. Deploy. `frontend/vercel.json` sends every route back to `index.html`, so links such as `/applications/new` keep working when the page is refreshed.

### Connect the two

Copy the Vercel production URL into Railway's `FRONTEND_ORIGIN` variable, without a trailing slash, then click **Deploy** to apply the change. Then sign in on the live site to confirm that the frontend can reach the API.

## Git workflow

Each piece of work was built on its own feature branch (`feature/project-scaffold`, `feature/authentication`, `feature/loan`, `checkout/dashboard-ui`, `deployment-prep`). Each branch was merged into `main` through a GitHub pull request, so `main` only contains reviewed, working milestones.

### Commit milestones

Commit messages follow a Conventional Commits style. The project history maps to these milestones:

| Milestone | Branch / PR |
| --- | --- |
| `scaffold: project setup and database schema` | `feature/project-scaffold` (#1) |
| `chore(db): configure Supabase pooled connection and seed script` | `feature/project-scaffold` (#1) |
| `feat: authentication and login page` | `feature/authentication` (#2) |
| `feat: loan application CRUD API` | `feature/loan` (#3) |
| `feat: dashboard and application management UI` | `checkout/dashboard-ui` (#4) |
| `chore: deployment config and docs` | `deployment-prep` |
