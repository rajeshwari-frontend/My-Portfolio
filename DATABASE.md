# Phase 4 · Persistent portfolio

## Local setup

PostgreSQL needs to be running. On a fresh checkout use Node 24 LTS and npm, run `npm ci`, copy .env.example to .env and set DATABASE_URL to a dedicated PostgreSQL database you own. Keep credentials out of Git. Run `npm run db:migrate` to apply committed migrations. After changing the models run `npm run db:generate` and restart Next.js.

Once per database run `npm run admin:create` in an interactive terminal. The prompt asks for an email and a password of 15–256 characters twice. It hides the password and stores a salted scrypt hash. Run `npm run dev` and visit http://localhost:3000/admin to sign in. On a fresh database save Profile before Settings. Until a profile exists the homepage shows a coming-soon message.

The Phase 4 login uses one eight-hour session per account. Signing in again replaces the previous session. An HTTP-only cookie holds a random token and the database stores its digest. Sign out revokes it. This interim implementation is for local development. Phase 5 will introduce Auth.js. Add login and contact throttling before deployment.

## How a change travels

The editor checks the fields, sends JSON to a route handler, then refreshes server data after a successful write. The handler checks the session and request header, validates input, and calls the Prisma service. Related links and technologies update in the same transaction as their parent. The public page uses the same database directly on the server. Messages stay in the protected inbox. Browser preview storage is no longer used or imported.

- GET /api/profile and PATCH /api/profile for the singleton profile. PATCH /api/settings changes SEO.
- GET and POST /api/skills, /api/projects and /api/experience. Append /{id} for GET, PATCH and DELETE. PATCH takes all editor fields for that section. Dates use YYYY-MM, proficiency uses a numeric string and toggles use Yes or No.
- POST /api/contact accepts name, email, subject and message. It stores a message without sending email.
- GET /api/admin/messages lists messages. PATCH or DELETE /api/admin/messages/{id} to update read state or remove a message.
- Admin mutations require a session and the X-Portfolio-Action header set to edit. Only contact submission is public.

## Windows database startup

Use PowerShell from this machine’s project directory after a reboot. Only start the cluster if status says it is stopped.

```powershell
$ctl = ".local/node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe"
$root = Join-Path $env:LOCALAPPDATA MyPortfolioPostgres
& $ctl status -D "$root/pgdata"
& $ctl start -D "$root/pgdata" -l "$root/postgres.log" -o "-h 127.0.0.1 -p 55438"
```

To stop run `& $ctl stop -D "$root/pgdata" -m fast`. Restore tools with `npm.cmd install --prefix .local @embedded-postgres/windows-x64@18.7.0-beta.19`. Keep cluster.env under LocalAppData private.

## Tests

Run `npm run lint`, `npm run typecheck`, then `npm run build`. With Chrome installed, run `npx playwright test`. Tests start the production server on port 3217. They reset all portfolio tables in the dedicated disposable portfolio_test database before each suite. Never store real data there.

This machine is configured. Elsewhere, create an empty local database called portfolio_test, apply the same migrations to it, and put its DATABASE_URL in .local/test.env using host 127.0.0.1. The production and development database must be separate from this test database.