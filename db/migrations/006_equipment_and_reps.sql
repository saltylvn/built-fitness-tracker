-- Each planned exercise can say what it's done with, and a logged exercise can record reps.
-- Additive only: both columns are optional, so existing plans and logs are untouched.
alter table plan_exercises
  add column if not exists equipment text
    check (equipment is null or equipment in ('dumbbell', 'barbell', 'machine', 'cable'));

alter table exercise_logs
  add column if not exists reps smallint
    check (reps is null or reps between 1 and 50);
