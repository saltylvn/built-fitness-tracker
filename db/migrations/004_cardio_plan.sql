-- Cardio days are now planned with an activity and a number of minutes (no typing),
-- instead of the free-text cardio_note. Additive only: cardio_note stays so nothing is lost.
alter table plan_days
  add column if not exists cardio_kind text
    check (cardio_kind is null or cardio_kind in ('walk', 'bike', 'swim', 'run')),
  add column if not exists cardio_minutes smallint
    check (cardio_minutes is null or cardio_minutes between 5 and 180);

-- The old starter plan's note becomes the same plan in the new columns.
update plan_days
  set cardio_kind = 'walk', cardio_minutes = 30
  where cardio and cardio_kind is null and cardio_note ilike 'walk 30%';
