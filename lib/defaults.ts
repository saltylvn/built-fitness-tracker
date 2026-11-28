import type { DayPlan, Plan } from "./schemas";

// The starter plan every new person gets, so the first screen is never empty:
// full-body lifting Monday, Wednesday and Friday; a 30-minute walk Tuesday and Thursday.

const STARTER_EXERCISES = [
  { name: "Leg press", sets: 3, reps: "10-12" },
  { name: "Chest press", sets: 3, reps: "10-12" },
  { name: "Seated row", sets: 3, reps: "10-12" },
  { name: "Shoulder press", sets: 2, reps: "10-12" },
];

export const DEFAULT_GOALS = { workoutDays: 3, cardioDays: 2 };

export function emptyDay(weekday: number): DayPlan {
  return { weekday, lift: false, cardio: false, liftName: "", cardioNote: "", exercises: [] };
}

export function defaultPlan(): Plan {
  const days = Array.from({ length: 7 }, (_, i) => emptyDay(i + 1));
  for (const weekday of [1, 3, 5]) {
    days[weekday - 1] = {
      ...days[weekday - 1],
      lift: true,
      liftName: "Full body",
      exercises: STARTER_EXERCISES.map((e) => ({ ...e })),
    };
  }
  for (const weekday of [2, 4]) {
    days[weekday - 1] = { ...days[weekday - 1], cardio: true, cardioNote: "Walk 30 minutes" };
  }
  return { goals: { ...DEFAULT_GOALS }, days };
}
