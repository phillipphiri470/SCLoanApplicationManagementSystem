# Loan Application Management System

A web dashboard for Spectrum Credit staff to manage loan applications. After signing in, staff can create, view, search, filter, edit and delete applications for the Civil Servant, SME and Nkwazi loan products. Each application gets a unique reference and moves through the `Pending`, `Approved` and `Rejected` statuses. Summary cards show the state of the pipeline at a glance. 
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
| Backend | Node.js, Express | Railway |
| Frontend | React, Vite, React Router, Axios | Vercel |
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
4. Click **Connect**, open the **Connection String** tab, set **Method** to **Session pooler**, and copy the URI (its host ends in `pooler.supabase.com`). Replace the password placeholder with your database password and use the result as `DATABASE_URL`. 



Check the connection and create the first staff login:

```bash
cd backend
node scripts/test-connection.js
# Set username, plainPassword and role (e.g. 'staff') in scripts/seed-user.js,
# run it, then clear the values again so they are never committed.
node scripts/seed-user.js
```

## Deployment


### Backend → Railway

1. In Railway, choose **New Project → Deploy from GitHub repo** and select this repository.
2. In the service's **Settings**, set **Root Directory** to `backend`. Railway detects Node, runs `npm install`, and then runs `npm start` (`node src/server.js`).
3. In the service's **Variables** tab, add `DATABASE_URL` and `JWT_SECRET`, then click **Deploy** to apply them. `FRONTEND_ORIGIN` is added once the frontend is live. Do not set `PORT`: Railway provides it, and the server reads `process.env.PORT`.
4. Under **Settings → Networking**, click **Generate Domain**. This public URL is the backend URL.

### Frontend → Vercel

1. In Vercel, choose **Add New → Project** and import this repository.
2. Set **Root Directory** to `frontend`. Vercel detects Vite automatically: the build command is `npm run build` and the output directory is `dist`.
3. Under **Environment Variables**, add `VITE_API_URL` the Railway domain followed by `/api`. Vite builds this value into the bundle, so redeploy whenever you change it.
4. Deploy. `frontend/vercel.json` sends every route back to `index.html`, so links such as `/applications/new` keep working when the page is refreshed.

### Connect the two

Copy the Vercel production URL into Railway's `FRONTEND_ORIGIN` variable, without a trailing slash, then click **Deploy** to apply the change. Then sign in on the live site to confirm that the frontend can reach the API.

## API documentation

Base URL: `https://scloanapplicationmanagementsystem-production.up.railway.app/api`. Requests and responses are JSON.

### Authentication

Sign in with `POST /auth/login` to get a token. Send it on every `/applications` request in the header `Authorization: Bearer <token>`. Tokens expire after 8 hours.

### Endpoints

| Method | Path | Auth | Description | Success |
| --- | --- | --- | --- | --- |
| `POST` | `/auth/login` | No | Sign in and get a token | `200` |
| `GET` | `/applications` | Yes | List applications, newest first. Optional query: `search` (matches client name or reference, case-insensitive), `status` | `200` |
| `GET` | `/applications/summary` | Yes | Counts for the summary cards | `200` |
| `GET` | `/applications/:id` | Yes | Get one application by its UUID | `200` |
| `POST` | `/applications` | Yes | Create an application | `201` |
| `PUT` | `/applications/:id` | Yes | Replace every editable field of an application | `200` |
| `DELETE` | `/applications/:id` | Yes | Delete an application | `200` |

### Login

```http
POST /api/auth/login
Content-Type: application/json

{ "username": "staff", "password": "secret" }
```

```json
{ "token": "eyJhbGciOi...", "username": "jdoe", "role": "staff" }
```

A wrong username or password returns `401` with `{ "error": "Invalid username or password" }`.

### Application fields

`POST` and `PUT` take the same body. Any other fields are ignored, so `id`, `application_ref` and `created_by` cannot be set by the client.

| Field | Type | Rules |
| --- | --- | --- |
| `client_name` | string | Required, 2–150 characters |
| `nrc_number` | string | Required, format `123456/78/9` |
| `loan_product` | string | Required: `Civil Servant`, `SME` or `Nkwazi` |
| `loan_amount` | number or numeric string | Required, greater than 0, at most 9999999999.99, up to 2 decimal places |
| `branch` | string | Required: `Woodlands`, `Avondale`, `East Park`, `Chalala`, `Ndola`, `Kitwe`, `Kabwe`, `Choma` or `Mazabuka` |
| `application_date` | string | Required, `YYYY-MM-DD`, not in the future |
| `status` | string | `Pending`, `Approved` or `Rejected`. Optional on create (defaults to `Pending`), required on update |

Example request:

```http
POST /api/applications
Authorization: Bearer <token>
Content-Type: application/json

{
  "client_name": "Mary Banda",
  "nrc_number": "123456/78/9",
  "loan_product": "SME",
  "loan_amount": 25000,
  "branch": "Kitwe",
  "application_date": "2026-12-01"
}
```

Example response (`201`). `GET /applications/:id`, `POST` and `PUT` return one application in this shape, and `GET /applications` returns an array of them:

```json
{
  "id": "3f1c2a9e-8b4d-4c2e-9a7f-1d2e3f4a5b6c",
  "application_ref": "SC-2026-0007",
  "client_name": "Mary Banda",
  "nrc_number": "123456/78/9",
  "loan_product": "SME",
  "loan_amount": 25000,
  "branch": "Kitwe",
  "application_date": "2026-12-01",
  "status": "Pending",
  "created_by": "b2a1c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  "created_at": "2026-12-01T09:15:42.120Z",
  "updated_at": "2026-12-01T09:15:42.120Z"
}
```

`application_ref` is generated by the server as `SC-<year>-<sequence>`. References are never reused, even after a delete.

`GET /applications/summary` returns:

```json
{ "total": 12, "pending": 5, "approved": 4, "rejected": 3 }
```

`DELETE /applications/:id` returns `{ "message": "Application deleted" }`.

### Errors

Errors are returned as JSON with an `error` key.

| Status | When | Body |
| --- | --- | --- |
| `400` | Validation failed | `{ "error": ["nrc_number: must be in the format 123456/78/9", ...] }` (one message per invalid field) |
| `400` | Malformed JSON or URL | `{ "error": "Invalid request" }` |
| `401` | Missing token / bad token / bad credentials | `{ "error": "Authentication required" }`, `{ "error": "Invalid or expired token" }` or `{ "error": "Invalid username or password" }` |
| `404` | Unknown application id, or unknown route | `{ "error": "Application not found" }` or `{ "error": "Route not found" }` |
| `500` | Unexpected server error | `{ "error": "Internal server error" }` |

## Git workflow

Each piece of work was built on its own feature branch (`feature/project-scaffold`, `feature/authentication`, `feature/loan`, `checkout/dashboard-ui`, `deployment-prep`,`fix-branch`). Each branch was merged into `main` through a GitHub pull request, so `main` only contains reviewed, working milestones.


