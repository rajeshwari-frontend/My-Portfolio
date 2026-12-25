# Phase 5 · Persistent portfolio

## Local setup

PostgreSQL needs to be running. On a fresh checkout use Node 24 LTS and npm, run `npm ci`, copy .env.example to .env and set DATABASE_URL to a dedicated PostgreSQL database you own. Keep credentials out of Git. Run `npm run db:migrate` to apply committed migrations. After changing the models run `npm run db:generate` and restart Next.js.

Once per database run `npm run admin:create` in an interactive terminal. The prompt asks for an email and a password of 15–256 characters twice. It hides the password and stores a salted scrypt hash. Run `npm run dev` and visit http://localhost:3000/admin to sign in. On a fresh database save Profile before Settings. Until a profile exists the homepage shows a coming-soon message.

## Authentication

Set NEXTAUTH_URL to the exact browser origin, locally http://localhost:3000. Use the public HTTPS origin in production. On a fresh checkout generate NEXTAUTH_SECRET with a password manager or the command below. Save the value in .env locally or in the deployment secret manager. Use a separate stable secret per environment. Restart Next.js after changing .env.

    node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"

Auth.js (next-auth 4) verifies the existing admin email and scrypt password through the Credentials provider. There is no public registration. The encrypted session cookie contains a random identifier. PostgreSQL stores its digest and an absolute eight-hour expiry. Signing in again replaces the current session. Signing out revokes it. Old Phase 4 cookies are ignored. Admin pages, inbox reads and writes check the session on the server.

## Rate limits

PostgreSQL counts requests in 15-minute windows. Five login attempts per normalized email are allowed before a cooldown. A successful login resets that email's count. There are also 30 attempts per site per window and at most two password checks at once per server process. Contact submissions allow five per normalized email and 60 site-wide per window. Excess submissions return HTTP 429 with Retry-After in seconds. Invalid form data does not count. Email counter keys are HMACs. Shared ceilings can temporarily block legitimate users during high traffic. Configure upstream traffic controls before public deployment.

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