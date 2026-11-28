-- Built's own tables. Every row belongs to one user and is removed with them.

-- At most 50 accounts. The advisory lock makes two sign-ups at the same moment wait in line,
-- so the count can't be beaten by a race. Keep MAX_USERS in lib/limits.ts in step.
create or replace function enforce_user_cap() returns trigger
language plpgsql as $$
begin
  perform pg_advisory_xact_lock(50050);
  if (select count(*) from "user") >= 50 then
    raise exception 'user_cap_reached' using errcode = 'P0001';
  end if;
  return new;
end $$;

create trigger user_cap_before_insert
  before insert on "user"
  for each row execute function enforce_user_cap();

-- Weekly goals.
create table goals (
  user_id       text primary key references "user" (id) on delete cascade,
  workout_days  smallint not null default 3 check (workout_days between 0 and 7),
  cardio_days   smallint not null default 2 check (cardio_days between 0 and 7),
  updated_at    timestamptz not null default now()
);

-- The weekly plan: one row per weekday (1 = Monday ... 7 = Sunday).
create table plan_days (
  user_id      text not null references "user" (id) on delete cascade,
  weekday      smallint not null check (weekday between 1 and 7),
  lift         boolean not null default false,
  cardio       boolean not null default false,
  lift_name    text check (char_length(lift_name) <= 40),
  cardio_note  text check (char_length(cardio_note) <= 80),
  updated_at   timestamptz not null default now(),
  primary key (user_id, weekday)
);

-- The exercises on a lifting day.
create table plan_exercises (
  id        uuid primary key default gen_random_uuid(),
  user_id   text not null references "user" (id) on delete cascade,
  weekday   smallint not null check (weekday between 1 and 7),
  position  smallint not null check (position between 0 and 29),
  name      text not null check (char_length(name) between 1 and 60),
  sets      smallint check (sets between 1 and 20),
  reps      text check (char_length(reps) <= 20),
  unique (user_id, weekday, position)
);

-- What was done at the gym, by exercise name (so history survives plan edits).
create table exercise_logs (
  user_id        text not null references "user" (id) on delete cascade,
  log_date       date not null, -- the user's local calendar day
  exercise_name  text not null check (char_length(exercise_name) between 1 and 60),
  weight         numeric(6, 1) check (weight between 0 and 2000),
  done           boolean not null default false,
  updated_at     timestamptz not null default now(),
  primary key (user_id, log_date, exercise_name)
);

-- Cardio done (or not) on a day.
create table cardio_logs (
  user_id     text not null references "user" (id) on delete cascade,
  log_date    date not null,
  done        boolean not null,
  updated_at  timestamptz not null default now(),
  primary key (user_id, log_date)
);
