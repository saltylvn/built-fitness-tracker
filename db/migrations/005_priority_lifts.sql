-- Up to three exercises a person is focusing on, saved by name (as DEVELOP does),
-- so they follow the exercise across days. Additive only.
alter table goals
  add column if not exists priority_lifts text[] not null default '{}'
    check (cardinality(priority_lifts) <= 3);
