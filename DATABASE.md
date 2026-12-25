# Phase 3 · Database and API

The dashboard and home page still use session storage. This phase adds a separate server API. A request reaches a route in src/app/api. The service in src/lib/services calls the Prisma client, which sends SQL to PostgreSQL. Only the server reads DATABASE_URL.

## Fresh checkout

1. Use Node 24 LTS and npm. Run `npm ci` to install packages and generate the Prisma client.
2. Create an empty PostgreSQL database and a dedicated login that owns it. Copy .env.example to .env and replace DATABASE_URL with your connection URL. Encode special characters in the password. Keep .env private.
3. Run `npm run db:migrate` to apply committed SQL migrations, then `npm run dev`. After schema changes, run `npm run db:generate` and restart Next.js.
4. When ready, run `npm run admin:create` in an interactive terminal once. It prompts for an email and a password twice, hides input and stores a salted scrypt hash. Login arrives in Phase 5. Never use real inbox data in this preview.

## Existing Windows development machine

The isolated PostgreSQL 18 cluster persists under LocalAppData. After a reboot, run these commands from PowerShell in the project folder if PostgreSQL is stopped.

```powershell
$ctl = ".local/node_modules/@embedded-postgres/windows-x64/native/bin/pg_ctl.exe"
$root = Join-Path $env:LOCALAPPDATA MyPortfolioPostgres
& $ctl status -D "$root/pgdata"
& $ctl start -D "$root/pgdata" -l "$root/postgres.log" -o "-h 127.0.0.1 -p 55438"
```

Stop with `& $ctl stop -D "$root/pgdata" -m fast`. If the tools are missing, restore with `npm.cmd install --prefix .local @embedded-postgres/windows-x64@18.7.0-beta.19`. The app uses portfolio_app. Keep the cluster administrator's cluster.env in the local database folder private.

## API tests

Open /api/skills, /api/projects or /api/experience in the browser. Empty lists are expected. Each also supports GET by /:id. GET /api/profile returns 404 until a profile exists. No preview entries are imported. GET /api/admin/messages returns 401 until Auth.js. Content mutations arrive with CRUD and authorization. POST /api/contact accepts JSON with name, email, subject and message. It saves a row and returns its ID. The UI does not send these requests yet.

Run `npm run lint`, `npm run typecheck`, and `npm run build`. With local Chrome installed and the local test database selected, run the following in PowerShell. The database test inserts one unique contact and removes it after verification.

```powershell
$env:TEST_LOCAL_DB = "1"
npx.cmd playwright test --workers=1
Remove-Item Env:TEST_LOCAL_DB
```

Keep this development build private. Add abuse protection for contact submissions before deployment.