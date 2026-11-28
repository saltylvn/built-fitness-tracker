# Built - fitness tracker: design

## Why
A workout tracker for people around 60 (the owner's dad, father-in-law and friends). It's a much simpler cousin of DEVELOP (`wellness-tracker`). It has one screen, large type and nothing to get lost in.

## Goals
- Weekly goals: **workout days per week** and **cardio days per week**, with progress shown for this week.
- A weekly plan: each weekday is **Lifting**, **Cardio**, both, or rest.
- **Edit Workout Plan**: set those days and the goals, plus the exercises for each lifting day (name, sets, reps).
- At the gym: today's exercises, each with weight and reps scroll wheels side by side (weight in 2.5 lb steps, reps 1-30; both start at last time's) and a **Done** checkbox.
- Each planned exercise can be marked **Dumbbell, Barbell, Machine or Cable** (optional), shown under its name.
- **Priority lifts**: up to 3 exercises picked from the plan; a small row at the top of the page shows the best weight for each, every day.
- On cardio days: a **"Cardio done today"** checkbox.

## Non-goals (Not Doing)
- Tabs, nutrition, weight, water, streaks, AI coach, gym barcode (all in DEVELOP).
- Browsing past days or charts. Only this week and today are shown.
- Email/password accounts. Google sign-in only.

## Anti-goals
- Anything that makes a 65-year-old hunt for a button: small text, icons without words, hidden gestures, more than one screen.

## Constraints
- At most **50 accounts**, enforced in the database (trigger) and in the auth hook (friendly message).
- $0: Neon free tier, Vercel Hobby, Google OAuth (free).

## Approaches considered
1. **Next.js + Better Auth (Google) + Neon via `pg`** *(chosen)*. This is the owner's default stack: a single dependency talks to the database, and the auth tables live in our own Postgres.
2. Neon Auth (managed Better Auth). There's less code, but the SDK is newer, and Google sign-in in production still needs your own Google credentials.
3. Copy DEVELOP and delete features. DEVELOP is built on Supabase auth and RLS, so it's the wrong base for Neon and carries far more code than Built needs.

## Data model (Neon Postgres)
- Better Auth tables: `user`, `session`, `account`, `verification`.
- `goals(user_id pk, workout_days, cardio_days, priority_lifts text[] ≤ 3)`: defaults 6 and 3 (set by the app).
- `plan_days(user_id, weekday 1-7, lift, cardio, lift_name, cardio_kind, cardio_minutes, cardio_note [legacy])`: one row per weekday.
- `plan_exercises(id, user_id, weekday, position, name, sets, reps, equipment)`: the lifting list for a day.
- `exercise_logs(user_id, log_date, exercise_name, weight, reps, done)`: keyed by name, so history survives plan edits. Saving is an idempotent upsert.
- `cardio_logs(user_id, log_date, done)`: idempotent upsert.
- A day counts as "worked out" if any exercise is done or cardio is done that day.
- Dates are the user's local calendar date. The browser's time zone is kept in a cookie.

## Security
- Every query is scoped by the signed-in user's id, on the server only. Inputs are validated with Zod.
- The app connects as a least-privilege role (`built_app`: read and write rows only). Migrations run as the owner.
- Secrets live in `.env.local` and Vercel env vars only.

## Screen (one page)
```
Built                                   Sign out
★ Bench press 95 lb   ★ Leg press 180 lb
This week     Workouts 2 of 3   Cardio 1 of 2
              M  T  W  T  F  S  S   (✓ on days done)
[ Edit Workout Plan ]
Today, Thursday: Lifting · Upper body
  Bench press   Barbell · 3 × 10   [ 95 lb × 10 ]   [✓ Done]
  Rows          3 × 12   [    ] lb   [  Done]
  Cardio: Walk · 30 min  [✓ Cardio done today]
```
Edit Workout Plan opens a full-screen panel on the same page, with Save and Cancel.
Base text is 18px, buttons and checkboxes are 48px or larger, contrast is high, and every button has words.

## Decisions (28 Nov 2026, from a review of DEVELOP)
- Lift logging stays **one weight + Done** per exercise (not DEVELOP's per-set logging): fewest taps.
- **Today only**: the week row is not tappable; no logging past days.
- Cardio is planned with a **Walk / Bike / Swim / Run picker and a minutes wheel**, no typing.
- Brought over from DEVELOP: the scroll wheel (`WheelPicker`), "Last time" weight, and 3 priority lifts.
- Not brought over: streaks, rest-day activities, timed sets, supersets, gym barcode.
