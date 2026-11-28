import { describe, expect, it } from "vitest";
import { EQUIPMENT, EQUIPMENT_LABELS } from "./equipment";
import { formatLogged, plannedReps, REP_OPTIONS, startingReps } from "./reps";
import { formatWeight } from "./weights";
import { ExerciseLogSchema, ExerciseSchema } from "./schemas";

describe("reps wheel", () => {
  it("goes from 1 to 30", () => {
    expect(REP_OPTIONS[0]).toBe(1);
    expect(REP_OPTIONS.at(-1)).toBe(30);
  });

  it("reads the first number from the plan's reps text", () => {
    expect(plannedReps("10-12")).toBe(10);
    expect(plannedReps("8")).toBe(8);
    expect(plannedReps("to failure")).toBeNull();
    expect(plannedReps("")).toBeNull();
    expect(plannedReps("100")).toBeNull(); // off the wheel
  });

  it("starts at today's reps, then last time's, then the plan's, then 10", () => {
    expect(startingReps(9, 12, "10-12")).toBe(9);
    expect(startingReps(null, 12, "10-12")).toBe(12);
    expect(startingReps(null, null, "8-10")).toBe(8);
    expect(startingReps(null, null, "")).toBe(10);
    expect(startingReps(99, null)).toBe(30);
  });

  it("formats what was logged", () => {
    expect(formatLogged(80, 10, formatWeight)).toBe("80 lb × 10");
    expect(formatLogged(82.5, null, formatWeight)).toBe("82.5 lb");
    expect(formatLogged(null, 12, formatWeight)).toBe("12 reps");
    expect(formatLogged(null, null, formatWeight)).toBe("");
  });
});

describe("equipment", () => {
  it("has a label for each of the four choices", () => {
    expect(EQUIPMENT.map((e) => EQUIPMENT_LABELS[e])).toEqual(["Dumbbell", "Barbell", "Machine", "Cable"]);
  });

  it("is optional on an exercise, and rejects anything else", () => {
    const base = { name: "Row", sets: 3, reps: "10" };
    expect(ExerciseSchema.safeParse({ ...base, equipment: "cable" }).success).toBe(true);
    expect(ExerciseSchema.safeParse({ ...base, equipment: null }).success).toBe(true);
    expect(ExerciseSchema.safeParse({ ...base, equipment: "kettlebell" }).success).toBe(false);
  });

  it("logs accept reps from 1 to 50, or none", () => {
    const log = { date: "2026-11-28", name: "Row", weight: 80, done: true };
    expect(ExerciseLogSchema.safeParse({ ...log, reps: 10 }).success).toBe(true);
    expect(ExerciseLogSchema.safeParse({ ...log, reps: null }).success).toBe(true);
    expect(ExerciseLogSchema.safeParse({ ...log, reps: 0 }).success).toBe(false);
    expect(ExerciseLogSchema.safeParse({ ...log, reps: 2.5 }).success).toBe(false);
  });
});
