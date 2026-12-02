# Built - fitness tracker

A simple, one-screen workout tracker for people in their 50s and 60s.

**[Open the app](https://built-fitness-tracker.vercel.app)** (sign in with Google; limited to 50 accounts)

- **Weekly goals:** workout days and cardio days per week, with this week's progress.
- **Your week:** each day is Lifting, Cardio, both, or rest.
- **Edit Workout Plan:** set the days, the goals and each lifting day's exercises (sets and reps).
- **At the gym:** today's exercises, each with a weight scroll wheel and a Done checkbox, plus a "Cardio done today" checkbox.

Big text, big buttons, and every button has words. Sign in with Google. Limited to 50 accounts.

## Stack
Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, Better Auth (Google), Neon Postgres via `pg`, Zod, Vitest. Hosted on Vercel.

## Where to look in the code

| What you want to judge | Read this |
| --- | --- |
| A least-privilege database login: the app connects as `built_app`, which can read and write rows but cannot change tables, drop anything or create roles | [db/migrations/003_app_role_grants.sql](db/migrations/003_app_role_grants.sql) |
| Every server action checks the session, then validates its input with Zod before touching the database | [app/actions.ts](app/actions.ts), [lib/schemas.ts](lib/schemas.ts) |
| The Content Security Policy, with the reason it uses `'unsafe-inline'` instead of a nonce written next to it, and a test | [lib/securityHeaders.ts](lib/securityHeaders.ts) |
| The 50-account limit, enforced by a database trigger and mirrored in code | [db/migrations/002_app.sql](db/migrations/002_app.sql), [lib/limits.ts](lib/limits.ts) |
| Pure logic with tests beside it: the week, cardio, reps and weights | [lib/](lib) |

## Setup
1. `cp .env.example .env.local` and fill it in (Neon owner and `built_app` URLs, `BETTER_AUTH_SECRET` from `openssl rand -base64 32`, Google OAuth client).
2. `npm install`
3. `npm run db:setup-role`: creates the least-privilege `built_app` role (once per database; it never changes an existing password unless you pass `--rotate`).
4. `npm run db:migrate`: applies `db/migrations/*.sql`. It never touches roles or passwords.
5. `npm run dev`

## Checks
`npm run lint`, `npm run typecheck`, `npm test`. CI runs all three on every PR.

Design notes: [docs/design.md](docs/design.md).
