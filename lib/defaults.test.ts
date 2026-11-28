import { describe, expect, it } from "vitest";
import { defaultPlan, emptyDay, withLifting } from "./defaults";

describe("defaultPlan", () => {
  it("sets goals that match the plan: 6 workout days, 3 cardio days", () => {
    expect(defaultPlan().goals).toEqual({ workoutDays: 6, cardioDays: 3 });
  });

  it("starts with Upper Body Monday, Legs Wednesday, Upper Body Friday, 4 exercises each", () => {
    const { days } = defaultPlan();
    expect([days[0].liftName, days[2].liftName, days[4].liftName]).toEqual(["Upper Body", "Legs", "Upper Body"]);
    for (const i of [0, 2, 4]) expect(days[i].exercises).toHaveLength(4);
    expect(days.map((d) => d.cardio)).toEqual([false, true, false, true, false, true, false]);
    expect(days[6].lift || days[6].cardio).toBe(false); // Sunday is rest
  });
});

describe("withLifting", () => {
  it("fills an empty day with 4 starter exercises", () => {
    const day = withLifting(emptyDay(6), true);
    expect(day.lift).toBe(true);
    expect(day.exercises).toHaveLength(4);
    expect(day.liftName).toBe("Full body");
  });

  it("keeps a day's own exercises and name", () => {
    const own = { ...emptyDay(2), liftName: "Legs", exercises: [{ name: "Squat", sets: 3, reps: "8" }] };
    const day = withLifting(own, true);
    expect(day.exercises).toEqual(own.exercises);
    expect(day.liftName).toBe("Legs");
  });

  it("turning Lifting off keeps the exercises for next time", () => {
    const day = withLifting(defaultPlan().days[0], false);
    expect(day.lift).toBe(false);
    expect(day.exercises).toHaveLength(4);
  });

  it("gives each day its own copy", () => {
    const a = withLifting(emptyDay(6), true);
    const b = withLifting(emptyDay(7), true);
    a.exercises[0].name = "Changed";
    expect(b.exercises[0].name).toBe("Leg press");
  });
});
