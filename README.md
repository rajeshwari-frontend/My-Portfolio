# Portfolio · Phase 2

Use Node 24 LTS or a compatible newer version. Run `npm ci` on a fresh checkout and `npm run dev`. Visit http://localhost:3000 and http://localhost:3000/admin in the same tab. Use npm.cmd if PowerShell blocks npm.ps1.

## Preview boundaries

The admin dashboard is public. Do not deploy with real data. No environment variables, credentials, storage provider or database are needed. Only use sample messages and trusted public HTTPS asset URLs. No mail is sent. Closing the tab ends the preview session. Clear the portfolio-preview-v2 session storage key and refresh to reset manually.

## Follow an edit

1. Next.js uses src/app/(public) for public routes. Parentheses keep the group name out of URLs. The optional catch-all admin route checks the section name before rendering.
2. src/features/preview/data.ts contains starter values. Edit the mock profile and skill percentages to reflect real information. Projects and work experience start empty.
3. The shared Editor uses React Hook Form for inputs and Zod rules in fields.ts to report mistakes. Records handles lists and confirmation dialogs. The store saves a snapshot to sessionStorage and tells subscribed components to render again. A refresh hydrates the server preview with that tab's saved state.
4. Future API handlers will check authorization and validate input again before Prisma writes to PostgreSQL. Browser validation alone cannot protect a database. SEO settings are drafts until server integration. File uploads and authentication are deferred.
5. Tailwind uses the tokens in src/styles/theme.css across both layouts. For example, text-accent references --color-accent.

## Test

- Edit Profile and use View portfolio to see the result. Add a project and open its detail page. Check the navigation, forms and dialogs with a keyboard and a narrow viewport.
- Submit a dummy contact message and open Preview inbox to mark it read or delete it.
- Run `npm run lint`, `npm run typecheck`, and `npm run build` with the dev server stopped.
- With Chrome installed and port 3217 free, run `npx playwright test` after building. Playwright starts a temporary local production server.
