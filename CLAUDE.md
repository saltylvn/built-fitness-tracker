@AGENTS.md

# Built - fitness tracker

A one-screen workout tracker for people around 60. Read `docs/design.md` first. **Simplicity is the feature**: no new tabs or screens; text 18px+, tap targets 48px+, every button has words.

## Conventions
- All data access lives in `lib/tracker.ts` and is scoped by the signed-in user's id. Server actions (`app/actions.ts`) check the session and validate input with Zod (`lib/schemas.ts`).
- The app connects as `built_app` (rows only). Schema changes are new files in `db/migrations/`, applied with `npm run db:migrate` (owner URL; it never touches roles or passwords). `npm run db:setup-role` creates `built_app` once per database and won't change an existing password without `--rotate`. Never run migrations against production by hand.
- Dates are the user's local calendar day (`tz` cookie, `lib/week.ts`). Logging is always for today, computed on the server.
- Writes are idempotent upserts. The plan save replaces the plan in one transaction.
- 50-account cap: DB trigger in `002_app.sql` plus `MAX_USERS` in `lib/limits.ts`; keep them in step.
- Weights, reps and cardio minutes are picked on `WheelPicker` (ported from DEVELOP), never typed. Priority lifts are saved by exercise name in `goals.priority_lifts` (max 3).
- Pure logic goes in `lib/` with Vitest tests. Run `npm run lint && npm run typecheck && npm test` before a PR.
- Colors are tokens in `app/globals.css` (Atlas look). The accent is DEVELOP's orange `#ffac60` (owner's choice): near-black text on it (`text-on-accent`), `text-accent-ink` for orange text.
