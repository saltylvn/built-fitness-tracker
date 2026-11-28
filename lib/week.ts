// Pure date helpers. Dates are plain "YYYY-MM-DD" strings in the user's own calendar,
// so "today" and the week never shift at midnight UTC.

export const DEFAULT_TIME_ZONE = "America/New_York";

export const WEEKDAYS = [
  { weekday: 1, short: "M", name: "Monday" },
  { weekday: 2, short: "T", name: "Tuesday" },
  { weekday: 3, short: "W", name: "Wednesday" },
  { weekday: 4, short: "T", name: "Thursday" },
  { weekday: 5, short: "F", name: "Friday" },
  { weekday: 6, short: "S", name: "Saturday" },
  { weekday: 7, short: "S", name: "Sunday" },
] as const;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** A time zone the runtime knows, or the default. */
export function safeTimeZone(tz: string | undefined | null): string {
  if (!tz) return DEFAULT_TIME_ZONE;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

/** Today's date in a time zone, as YYYY-MM-DD. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTimeZone(timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** 1 = Monday ... 7 = Sunday. */
export function isoWeekday(date: string): number {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  return day === 0 ? 7 : day;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** The Monday-to-Sunday dates of the week that contains `date`. */
export function weekDates(date: string): string[] {
  const monday = addDays(date, 1 - isoWeekday(date));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function weekdayName(date: string): string {
  return WEEKDAYS[isoWeekday(date) - 1].name;
}

export type WeekProgress = {
  workoutDaysDone: number;
  cardioDaysDone: number;
  /** One entry per day, Monday first. */
  days: { date: string; workout: boolean; cardio: boolean }[];
};

/**
 * A day counts as a workout day if any exercise or cardio was done that day.
 * Only days in this week (Monday to Sunday) count.
 */
export function weekProgress(
  today: string,
  exerciseDoneDates: Iterable<string>,
  cardioDoneDates: Iterable<string>,
): WeekProgress {
  const lifted = new Set(exerciseDoneDates);
  const cardio = new Set(cardioDoneDates);
  const days = weekDates(today).map((date) => ({
    date,
    cardio: cardio.has(date),
    workout: lifted.has(date) || cardio.has(date),
  }));
  return {
    days,
    workoutDaysDone: days.filter((d) => d.workout).length,
    cardioDaysDone: days.filter((d) => d.cardio).length,
  };
}
