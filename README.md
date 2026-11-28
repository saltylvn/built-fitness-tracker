# Built - fitness tracker

A simple, one-screen workout tracker for people in their 50s and 60s.

- **Weekly goals:** workout days and cardio days per week, with this week's progress.
- **Your week:** each day is Lifting, Cardio, both, or rest.
- **Edit Workout Plan:** set the days, the goals and each lifting day's exercises (sets and reps).
- **At the gym:** today's exercises, each with a weight scroll wheel and a Done checkbox, plus a "Cardio done today" checkbox.

Big text, big buttons, and every button has words. Sign in with Google. Limited to 50 accounts.

## Stack
Next.js 16 (App Router) + TypeScript, Tailwind CSS v4, Better Auth (Google), Neon Postgres via `pg`, Zod, Vitest. Hosted on Vercel.

## Setup
1. `cp .env.example .env.local` and fill it in (Neon owner and `built_app` URLs, `BETTER_AUTH_SECRET` from `openssl rand -base64 32`, Google OAuth client).
2. `npm install`
3. `npm run db:setup-role`: creates the least-privilege `built_app` role (once per database; it never changes an existing password unless you pass `--rotate`).
4. `npm run db:migrate`: applies `db/migrations/*.sql`. It never touches roles or passwords.
5. `npm run dev`

## Checks
`npm run lint`, `npm run typecheck`, `npm test`. CI runs all three on every PR.

Design notes: [docs/design.md](docs/design.md).
