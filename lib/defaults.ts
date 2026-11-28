import { DEFAULT_CARDIO_KIND, DEFAULT_CARDIO_MINUTES } from "./cardio";
import type { DayPlan, Exercise, Plan } from "./schemas";

// The starter plan every new person gets, so the first screen is never empty:
// Upper Body Monday and Friday, Legs Wednesday (4 machine exercises each, gentle on joints),
// and a 30-minute walk Tuesday, Thursday and Saturday. Goals match: 6 workout days, 3 cardio days.

const UPPER_BODY: Exercise[] = [
  { name: "Chest press", sets: 3, reps: "10-12", equipment: "machine" },
  { name: "Seated row", sets: 3, reps: "10-12", equipment: "cable" },
  { name: "Lat pulldown", sets: 3, reps: "10-12", equipment: "cable" },
  { name: "Shoulder press", sets: 2, reps: "10-12", equipment: "machine" },
];

const LEGS: Exercise[] = [
  { name: "Leg press", sets: 3, reps: "10-12", equipment: "machine" },
  { name: "Leg extension", sets: 3, reps: "10-12", equipment: "machine" },
  { name: "Leg curl", sets: 3, reps: "10-12", equipment: "machine" },
  { name: "Calf raise", sets: 2, reps: "12-15", equipment: "machine" },
];

/** What a day gets when Lifting is turned on and it has no exercises yet. */
export const STARTER_EXERCISES: Exercise[] = [
  { name: "Leg press", sets: 3, reps: "10-12", equipment: "machine" },
  { name: "Chest press", sets: 3, reps: "10-12", equipment: "machine" },
  { name: "Seated row", sets: 3, reps: "10-12", equipment: "cable" },
  { name: "Shoulder press", sets: 2, reps: "10-12", equipment: "machine" },
];

const STARTER_LIFT_DAYS: { weekday: number; name: string; exercises: Exercise[] }[] = [
  { weekday: 1, name: "Upper Body", exercises: UPPER_BODY },
  { weekday: 3, name: "Legs", exercises: LEGS },
  { weekday: 5, name: "Upper Body", exercises: UPPER_BODY },
];

export const DEFAULT_GOALS = { workoutDays: 6, cardioDays: 3 };

export function emptyDay(weekday: number): DayPlan {
  return { weekday, lift: false, cardio: false, liftName: "", cardioNote: "", cardioKind: null, cardioMinutes: null, exercises: [] };
}

/** Turning Lifting on for a day with no exercises fills it with the 4 starter exercises. */
export function withLifting(day: DayPlan, lift: boolean): DayPlan {
  if (!lift || day.exercises.length > 0) return { ...day, lift };
  return {
    ...day,
    lift,
    liftName: day.liftName || "Full body",
    exercises: STARTER_EXERCISES.map((e) => ({ ...e })),
  };
}

/** Turning Cardio on for a day with no cardio plan gives it a 30-minute walk. */
export function withCardio(day: DayPlan, cardio: boolean): DayPlan {
  if (!cardio || day.cardioKind) return { ...day, cardio };
  return { ...day, cardio, cardioKind: DEFAULT_CARDIO_KIND, cardioMinutes: DEFAULT_CARDIO_MINUTES, cardioNote: "" };
}

export function defaultPlan(): Plan {
  const days = Array.from({ length: 7 }, (_, i) => emptyDay(i + 1));
  for (const { weekday, name, exercises } of STARTER_LIFT_DAYS) {
    days[weekday - 1] = {
      ...days[weekday - 1],
      lift: true,
      liftName: name,
      exercises: exercises.map((e) => ({ ...e })),
    };
  }
  for (const weekday of [2, 4, 6]) {
    days[weekday - 1] = withCardio(days[weekday - 1], true);
  }
  return { goals: { ...DEFAULT_GOALS }, days, priorityLifts: [] };
}
