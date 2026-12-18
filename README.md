# SGNBF Donation Portal

Next.js frontend and FastAPI backend for Sri Guru Narasimha Billion Foundation Trust.

## Local development with SQLite

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

By default, development uses `backend/sgnbf.db`, creates the local schema, and seeds development admin/category/fund records. The development administrator is **not safe for deployment**.

Open a second PowerShell window at the repository root to run the frontend:

```powershell
cd frontend
npm install
npm run dev
```

## Local PostgreSQL with Docker Compose

Docker must be installed and running. From the repository root:

```powershell
Copy-Item .env.example .env
```

Change the local-only PostgreSQL password in `.env`, then start the database:

```powershell
docker compose up -d db
```

Create `backend/.env` with development settings and a matching database URL:

```dotenv
ENVIRONMENT=development
DATABASE_URL=postgresql+psycopg://sgnbf_app:YOUR_LOCAL_PASSWORD@localhost:5432/sgnbf
JWT_SECRET=generate-a-random-local-secret
ADMIN_EMAIL=admin@localhost
ADMIN_PASSWORD=use-a-local-development-password
CORS_ORIGINS=http://localhost:3000
```

Run migrations and start the API:

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
alembic upgrade head
python -m uvicorn app.main:app --reload
```

The Compose database is for local development only; its sample credentials must never be reused in production.

## Production setup (Vercel + Supabase + Render)

The frontend is deployed to Vercel, PostgreSQL is hosted on Supabase, and the FastAPI backend is deployed separately to Render using the root `render.yaml` Blueprint. Configure values in each provider's environment-variable settings—**do not commit `.env` files or put backend secrets in `NEXT_PUBLIC_*` variables**.

1. Create a Supabase project and copy its PostgreSQL connection URI from **Connect**. Use the Supavisor session-pooler URI if the direct database host is not reachable from Render. Change the URI scheme to `postgresql+psycopg://` and retain the SSL requirement.
2. Push this repository to a private GitHub repository.
3. In Render, create a Blueprint from that repository. Set the prompted variables:
   - `PYTHON_VERSION=3.13.4` (matches the backend's tested Python runtime and pinned psycopg binary)
   - `DATABASE_URL`: the Supabase URI from step 1
   - `JWT_SECRET`: generate a unique random value of at least 32 characters, for example with `python -c "import secrets; print(secrets.token_urlsafe(48))"`
   - `ADMIN_EMAIL`: verified administrator email
   - `ADMIN_PASSWORD`: unique 20–72 byte password (bcrypt's maximum)
   - `CORS_ORIGINS`: the exact HTTPS Vercel origin, without URL paths or trailing slash (set this after the first Vercel deployment)
   - Leave `SMS_ENABLED=false` until MSG91 sender ID, DLT template and credentials are configured.
4. The Render start command runs `alembic upgrade head` before starting the API, so the first deployment initializes the Supabase schema. Keep this as a single backend instance while using startup migrations; if you later scale to multiple instances, move migrations to a one-time pre-deploy step.
5. In Vercel, import the same repository and set the project root to `frontend`. The production frontend defaults to the Render API URL in its client configuration; set `NEXT_PUBLIC_API_URL` if deploying the API at a different origin.
6. Update Render's `CORS_ORIGINS` to the final Vercel URL, then redeploy the backend. Add a custom domain later in Vercel and update CORS to that domain if you use one.

The backend production settings require:

- `ENVIRONMENT=production`
- `DATABASE_URL=postgresql+psycopg://...` using the provider's SSL settings
- `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CORS_ORIGINS` as above

For MSG91 notifications after manual approval, set `SMS_ENABLED=true`, `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, and `MSG91_SENDER_ID` in Render only, after the provider and DLT setup is complete.

Production configuration fails closed if SQLite, the development password/email, placeholder secrets, or non-HTTPS/wildcard CORS origins are supplied. API documentation is disabled in production.

For other hosting providers, run this before starting the production backend, from the backend directory:

```powershell
alembic upgrade head
```

The initial schema is in `backend/alembic/versions`. For future schema changes, create and review a migration before deploying:

```powershell
alembic revision --autogenerate -m "Describe schema change"
alembic upgrade head
```

The first production startup bootstraps the administrator from `ADMIN_EMAIL` and `ADMIN_PASSWORD`; the password is stored as a bcrypt hash. To explicitly create or rotate an account later, update those settings and run this command after migrations. It updates the matching email only; changing the email creates another administrator and does not deactivate the previous account.

```powershell
python -m app.manage_admin
```

Configure managed database backups and test restores, restrict database network access to the API service, and apply shared rate limiting at the hosting gateway if running multiple API replicas. The app's login rate limit is per process. Domain purchase and DNS setup remain with the trust's chosen registrar.

## Security notes

- Admin routes require a signed bearer token and privileged role.
- Admin login is limited to five attempts per minute per source IP.
- Production requires an explicit PostgreSQL URL, strong secrets, and HTTPS CORS origins.
- Use only verified KBL credit records to approve UPI donations. The static QR does not send payment notifications to the portal.
- Donation intake does not request birth year; previously recorded values are preserved but not used in verification.
- No bank login credentials, UPI PINs, or OTPs belong in this application.

## Admin panel

The admin panel separates the manual verification queue from donation records. Records support donor/ID/mobile/UTR search, payment-status and date filters, and paginated results. Opening a donation shows its donor contact/location summary, fund/category, verification notes and actions, SMS delivery status, and admin activity. Authorized administrators can download CSV exports using the active search/status/date filters; exports contain donation identifiers and transaction details but exclude donor contact information. Approval still requires a submitted UTR, a matching bank-credit amount, an administrator note, and explicit bank-record confirmation.
