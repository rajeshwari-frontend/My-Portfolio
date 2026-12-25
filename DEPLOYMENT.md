# Phase 6 · Uploads and release checks

## Local preview

Use Node 24 LTS. See [database setup](DATABASE.md) for PostgreSQL, migration and sign-in instructions. Restart the server with `npm run dev`. Use http://localhost:3000/admin/profile or /admin/projects. Select a file, wait for the uploaded status, then save the record. Clear its URL and save to remove it from the public page. Existing external HTTPS links still work.

The local server writes to .local/media only when NEXTAUTH_URL is a loopback HTTP origin and all three Supabase variables are empty. Chrome tests use .local/test-media and the disposable portfolio_test database. Both directories are ignored by Git. Back up media alongside PostgreSQL. Database backups contain paths only.

Uploads accept JPEG, PNG or WebP images up to 25 megapixels and PDF résumés up to 30 pages. The input limit is 4 MiB. Sharp rotates, resizes and converts images to WebP. PDF checks reject encrypted, malformed and some interactive documents. They cannot certify a file is malware-free. Only upload trusted documents intended for public download.

POST /api/admin/upload requires an admin session. A file gets a random name. GET /media/{name} serves it only while a saved profile or project references its path. Replacing, removing or abandoning an upload leaves the old file in private storage. Review unused files before manual cleanup. Existing external URLs follow the external provider's access rules.

## Release checklist

1. Use an HTTPS Node.js host capable of running Next.js and sharp, with a request size limit above 4 MiB. Static hosting cannot serve these routes.
2. Create a separate managed PostgreSQL database. Set DATABASE_URL using the provider's TLS settings. Back up existing data before deploying migrations.
3. Create a **private** Supabase Storage bucket allowing application/pdf and image/webp, with at least 4 MiB per file. Configure SUPABASE_URL (https://your-project.supabase.co), SUPABASE_BUCKET (bucket name) and SUPABASE_STORAGE_KEY (server-only Supabase secret or legacy service role key). Never expose the key in browser code. Copy any published files from .local/media into the bucket root under the original names if transferring the corresponding database records.
4. Set NEXTAUTH_URL to the public origin without a trailing slash. Generate a fresh NEXTAUTH_SECRET using the instructions in DATABASE.md. Configure these settings through the host's secret manager.
5. Run `npm ci` with dev dependencies, `npm run db:migrate`, `npm run lint`, `npm run typecheck`, `npm run build` and `npm start`. Use a single migration job per release. Create the initial admin once with `npm run admin:create` from a trusted terminal using the target database. Save a profile and SEO settings.
6. Run `node scripts/check-deployment.mjs` with deployment variables. It performs read-only checks for the origin, secret length, private bucket, database, profile and admin. Verify upload and download permissions separately with one trusted file. Check /robots.txt, /sitemap.xml, a project detail URL and the Open Graph tags. Keep admin and API routes out of shared caches.
7. Run `npx playwright test` only with the separate disposable test database configured in DATABASE.md. Set upstream traffic limits and verify backups before publishing.
