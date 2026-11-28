import "server-only";
import { pool } from "./db";
import type { CardioKind } from "./cardio";
import type { Equipment } from "./equipment";
import { DEFAULT_GOALS, defaultPlan, emptyDay } from "./defaults";
import type { CardioLogInput, ExerciseLogInput, Plan } from "./schemas";
import { cleanPriorityLifts } from "./priorityLifts";
import { isoWeekday, weekDates, weekProgress, type WeekProgress } from "./week";

// The data access layer: every query takes the signed-in user's id and is scoped to it.

export type TodayLog = Record<string, { weight: number | null; reps: number | null; done: boolean }>;

export type TrackerData = {
  today: string;
  plan: Plan;
  progress: WeekProgress;
  todayLog: TodayLog;
  cardioDoneToday: boolean;
  /** The most recent weight logged before today, by exercise name. */
  lastWeights: Record<string, number>;
  /** The reps logged with that most recent weight, when there were any. */
  lastReps: Record<string, number>;
  /** The heaviest weight ever logged for each priority lift (missing = none yet). */
  priorityBests: Record<string, number>;
};

type GoalsRow = { workout_days: number; cardio_days: number; priority_lifts: string[] };
type DayRow = { weekday: number; lift: boolean; cardio: boolean; lift_name: string | null; cardio_note: string | null; cardio_kind: CardioKind | null; cardio_minutes: number | null };
type ExerciseRow = { weekday: number; name: string; sets: number | null; reps: string | null; equipment: Equipment | null };

/** Give a brand-new person the starter plan. Safe to run more than once. */
async function ensureStarterPlan(userId: string): Promise<void> {
  const inserted = await pool.query(
    "insert into goals (user_id, workout_days, cardio_days) values ($1, $2, $3) on conflict (user_id) do nothing",
    [userId, DEFAULT_GOALS.workoutDays, DEFAULT_GOALS.cardioDays],
  );
  if (inserted.rowCount === 1) await savePlan(userId, defaultPlan());
}

export async function loadTracker(userId: string, today: string): Promise<TrackerData> {
  await ensureStarterPlan(userId);
  const week = weekDates(today);

  const [goals, days, exercises, liftDates, cardioDates, todayLogs, lastLogs, bests] = await Promise.all([
    pool.query<GoalsRow>("select workout_days, cardio_days, priority_lifts from goals where user_id = $1", [userId]),
    pool.query<DayRow>(
      "select weekday, lift, cardio, lift_name, cardio_note, cardio_kind, cardio_minutes from plan_days where user_id = $1",
      [userId],
    ),
    pool.query<ExerciseRow>(
      "select weekday, name, sets, reps, equipment from plan_exercises where user_id = $1 order by weekday, position",
      [userId],
    ),
    pool.query<{ d: string }>(
      `select distinct to_char(log_date, 'YYYY-MM-DD') as d from exercise_logs
       where user_id = $1 and done and log_date between $2 and $3`,
      [userId, week[0], week[6]],
    ),
    pool.query<{ d: string }>(
      `select to_char(log_date, 'YYYY-MM-DD') as d from cardio_logs
       where user_id = $1 and done and log_date between $2 and $3`,
      [userId, week[0], week[6]],
    ),
    pool.query<{ exercise_name: string; weight: string | null; reps: number | null; done: boolean }>(
      "select exercise_name, weight, reps, done from exercise_logs where user_id = $1 and log_date = $2",
      [userId, today],
    ),
    pool.query<{ exercise_name: string; weight: string; reps: number | null }>(
      `select distinct on (exercise_name) exercise_name, weight, reps from exercise_logs
       where user_id = $1 and log_date < $2 and weight is not null
       order by exercise_name, log_date desc`,
      [userId, today],
    ),
    pool.query<{ exercise_name: string; best: string }>(
      `select l.exercise_name, max(l.weight) as best from exercise_logs l
       join goals g on g.user_id = l.user_id and l.exercise_name = any (g.priority_lifts)
       where l.user_id = $1 and l.weight is not null
       group by l.exercise_name`,
      [userId],
    ),
  ]);

  const plan: Plan = {
    goals: {
      workoutDays: goals.rows[0]?.workout_days ?? DEFAULT_GOALS.workoutDays,
      cardioDays: goals.rows[0]?.cardio_days ?? DEFAULT_GOALS.cardioDays,
    },
    days: Array.from({ length: 7 }, (_, i) => emptyDay(i + 1)),
    priorityLifts: [],
  };
  for (const row of days.rows) {
    Object.assign(plan.days[row.weekday - 1], {
      lift: row.lift,
      cardio: row.cardio,
      liftName: row.lift_name ?? "",
      cardioNote: row.cardio_note ?? "",
      cardioKind: row.cardio_kind,
      cardioMinutes: row.cardio_minutes,
    });
  }
  for (const row of exercises.rows) {
    plan.days[row.weekday - 1].exercises.push({ name: row.name, sets: row.sets, reps: row.reps ?? "", equipment: row.equipment });
  }

  plan.priorityLifts = cleanPriorityLifts(goals.rows[0]?.priority_lifts ?? [], plan.days);

  const todayLog: TodayLog = {};
  for (const row of todayLogs.rows) {
    todayLog[row.exercise_name] = { weight: row.weight === null ? null : Number(row.weight), reps: row.reps, done: row.done };
  }
  const cardioDates_ = cardioDates.rows.map((r) => r.d);

  return {
    today,
    plan,
    progress: weekProgress(today, liftDates.rows.map((r) => r.d), cardioDates_),
    todayLog,
    cardioDoneToday: cardioDates_.includes(today),
    lastWeights: Object.fromEntries(lastLogs.rows.map((r) => [r.exercise_name, Number(r.weight)])),
    lastReps: Object.fromEntries(lastLogs.rows.filter((r) => r.reps !== null).map((r) => [r.exercise_name, r.reps as number])),
    priorityBests: Object.fromEntries(bests.rows.map((r) => [r.exercise_name, Number(r.best)])),
  };
}

/** Replace the whole plan in one transaction, so a failed save changes nothing. */
export async function savePlan(userId: string, plan: Plan): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query(
      `insert into goals (user_id, workout_days, cardio_days, priority_lifts) values ($1, $2, $3, $4)
       on conflict (user_id) do update set workout_days = excluded.workout_days,
         cardio_days = excluded.cardio_days, priority_lifts = excluded.priority_lifts, updated_at = now()`,
      [userId, plan.goals.workoutDays, plan.goals.cardioDays, cleanPriorityLifts(plan.priorityLifts, plan.days)],
    );
    // Four round trips in all (not one per row): rows go in as arrays and Postgres unnests them.
    await client.query(
      `insert into plan_days (user_id, weekday, lift, cardio, lift_name, cardio_note, cardio_kind, cardio_minutes)
       select $1, * from unnest($2::smallint[], $3::boolean[], $4::boolean[], $5::text[], $6::text[], $7::text[], $8::smallint[])
       on conflict (user_id, weekday) do update set lift = excluded.lift, cardio = excluded.cardio,
         lift_name = excluded.lift_name, cardio_note = excluded.cardio_note,
         cardio_kind = excluded.cardio_kind, cardio_minutes = excluded.cardio_minutes, updated_at = now()`,
      [
        userId,
        plan.days.map((d) => d.weekday),
        plan.days.map((d) => d.lift),
        plan.days.map((d) => d.cardio),
        plan.days.map((d) => d.liftName || null),
        plan.days.map((d) => d.cardioNote || null),
        plan.days.map((d) => d.cardioKind),
        plan.days.map((d) => d.cardioMinutes),
      ],
    );
    await client.query("delete from plan_exercises where user_id = $1", [userId]);
    const rows = plan.days.flatMap((d) => d.exercises.map((e, position) => ({ ...e, weekday: d.weekday, position })));
    if (rows.length > 0) {
      await client.query(
        `insert into plan_exercises (user_id, weekday, position, name, sets, reps, equipment)
         select $1, * from unnest($2::smallint[], $3::smallint[], $4::text[], $5::smallint[], $6::text[], $7::text[])`,
        [
          userId,
          rows.map((r) => r.weekday),
          rows.map((r) => r.position),
          rows.map((r) => r.name),
          rows.map((r) => r.sets),
          rows.map((r) => r.reps || null),
          rows.map((r) => r.equipment),
        ],
      );
    }
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

/** True when `name` is an exercise on that weekday's lifting plan (the only things that can be logged). */
export async function isPlannedExercise(userId: string, weekday: number, name: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `select 1 from plan_exercises e
     join plan_days d on d.user_id = e.user_id and d.weekday = e.weekday and d.lift
     where e.user_id = $1 and e.weekday = $2 and e.name = $3`,
    [userId, weekday, name],
  );
  return (rowCount ?? 0) > 0;
}

/** Save one exercise for a day. Repeating the same save leaves one row (idempotent). */
export async function logExercise(userId: string, log: ExerciseLogInput): Promise<void> {
  await pool.query(
    `insert into exercise_logs (user_id, log_date, exercise_name, weight, reps, done) values ($1, $2, $3, $4, $5, $6)
     on conflict (user_id, log_date, exercise_name) do update
       set weight = excluded.weight, reps = excluded.reps, done = excluded.done, updated_at = now()`,
    [userId, log.date, log.name, log.weight, log.reps, log.done],
  );
}

export async function logCardio(userId: string, log: CardioLogInput): Promise<void> {
  await pool.query(
    `insert into cardio_logs (user_id, log_date, done) values ($1, $2, $3)
     on conflict (user_id, log_date) do update set done = excluded.done, updated_at = now()`,
    [userId, log.date, log.done],
  );
}

export function todaysPlan(data: TrackerData) {
  return data.plan.days[isoWeekday(data.today) - 1];
}
