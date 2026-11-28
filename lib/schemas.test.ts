import { describe, expect, it } from "vitest";
import { ExerciseLogSchema, PlanSchema } from "./schemas";
import { defaultPlan } from "./defaults";

describe("PlanSchema", () => {
  it("accepts the starter plan", () => {
    expect(PlanSchema.safeParse(defaultPlan()).success).toBe(true);
  });

  it("rejects two exercises with the same name on one day", () => {
    const plan = defaultPlan();
    plan.days[0].exercises = [
      { name: "Squat", sets: 3, reps: "10", equipment: null },
      { name: "squat ", sets: 3, reps: "10", equipment: null },
    ];
    expect(PlanSchema.safeParse(plan).success).toBe(false);
  });

  it("rejects a goal over 7 days", () => {
    const plan = defaultPlan();
    plan.goals.workoutDays = 8;
    expect(PlanSchema.safeParse(plan).success).toBe(false);
  });

  it("rejects days out of order", () => {
    const plan = defaultPlan();
    plan.days.reverse();
    expect(PlanSchema.safeParse(plan).success).toBe(false);
  });

  it("rejects an exercise with no name", () => {
    const plan = defaultPlan();
    plan.days[0].exercises.push({ name: "   ", sets: null, reps: "", equipment: null });
    expect(PlanSchema.safeParse(plan).success).toBe(false);
  });
});

describe("ExerciseLogSchema", () => {
  it("accepts a weight or no weight", () => {
    expect(ExerciseLogSchema.safeParse({ date: "2026-11-27", name: "Rows", weight: 95, reps: 10, done: true }).success).toBe(true);
    expect(ExerciseLogSchema.safeParse({ date: "2026-11-27", name: "Rows", weight: null, reps: null, done: false }).success).toBe(true);
  });

  it("rejects a bad date or a negative weight", () => {
    expect(ExerciseLogSchema.safeParse({ date: "2026-13-01", name: "Rows", weight: 5, reps: 10, done: true }).success).toBe(false);
    expect(ExerciseLogSchema.safeParse({ date: "2026-11-27", name: "Rows", weight: -1, reps: 10, done: true }).success).toBe(false);
  });
});
