import { z } from "zod";
import { CARDIO_KINDS } from "./cardio";
import { EQUIPMENT } from "./equipment";
import { isDateString } from "./week";

// Every server action validates its input with these before touching the database.

const dateString = z.string().refine(isDateString, "Invalid date");
const trimmed = (max: number) => z.string().trim().max(max);

export const ExerciseSchema = z.object({
  name: trimmed(60).min(1, "Every exercise needs a name"),
  sets: z.number().int().min(1).max(20).nullable(),
  reps: trimmed(20),
  equipment: z.enum(EQUIPMENT).nullable(),
});

export const DayPlanSchema = z
  .object({
    weekday: z.number().int().min(1).max(7),
    lift: z.boolean(),
    cardio: z.boolean(),
    liftName: trimmed(40),
    cardioNote: trimmed(80),
    cardioKind: z.enum(CARDIO_KINDS).nullable(),
    cardioMinutes: z.number().int().min(5).max(180).nullable(),
    exercises: z.array(ExerciseSchema).max(30),
  })
  .refine(
    (day) => new Set(day.exercises.map((e) => e.name.toLowerCase())).size === day.exercises.length,
    { message: "Two exercises on the same day have the same name", path: ["exercises"] },
  );

export const PlanSchema = z
  .object({
    goals: z.object({
      workoutDays: z.number().int().min(0).max(7),
      cardioDays: z.number().int().min(0).max(7),
    }),
    days: z.array(DayPlanSchema).length(7),
    priorityLifts: z.array(trimmed(60).min(1)).max(3),
  })
  .refine((plan) => plan.days.every((d, i) => d.weekday === i + 1), {
    message: "Days must be Monday to Sunday",
    path: ["days"],
  });

export const ExerciseLogSchema = z.object({
  date: dateString,
  name: trimmed(60).min(1),
  weight: z.number().min(0).max(2000).nullable(),
  reps: z.number().int().min(1).max(50).nullable(),
  done: z.boolean(),
});

export const CardioLogSchema = z.object({
  date: dateString,
  done: z.boolean(),
});

export type Exercise = z.infer<typeof ExerciseSchema>;
export type DayPlan = z.infer<typeof DayPlanSchema>;
export type Plan = z.infer<typeof PlanSchema>;
export type ExerciseLogInput = z.infer<typeof ExerciseLogSchema>;
export type CardioLogInput = z.infer<typeof CardioLogSchema>;
