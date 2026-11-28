// How far along today's workout is: "2 of 5 done", and whether everything is ticked.

export type TodayStatus = { done: number; total: number; allDone: boolean };

export function todayStatus(
  day: { lift: boolean; cardio: boolean; exercises: { name: string }[] },
  exerciseDone: Record<string, boolean | undefined>,
  cardioDone: boolean,
): TodayStatus {
  const lifts = day.lift ? day.exercises : [];
  const total = lifts.length + (day.cardio ? 1 : 0);
  const done = lifts.filter((e) => exerciseDone[e.name]).length + (day.cardio && cardioDone ? 1 : 0);
  return { done, total, allDone: total > 0 && done === total };
}
