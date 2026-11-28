import { describe, expect, it } from "vitest";
import { defaultPlan } from "./defaults";
import { cleanPriorityLifts, exerciseNames, togglePriorityLift } from "./priorityLifts";

const days = defaultPlan().days;

describe("priority lifts", () => {
  it("lists each exercise once, from lifting days only", () => {
    const names = exerciseNames(days);
    expect(names).toContain("Chest press");
    expect(names.filter((n) => n === "Chest press")).toHaveLength(1); // on Monday and Friday
    expect(names).toHaveLength(8);
    expect(exerciseNames([{ lift: false, exercises: [{ name: "Squat" }] }])).toEqual([]);
  });

  it("adds up to three and removes on a second tap", () => {
    let picks: string[] = [];
    for (const n of ["A", "B", "C", "D"]) picks = togglePriorityLift(picks, n);
    expect(picks).toEqual(["A", "B", "C"]);
    expect(togglePriorityLift(picks, "B")).toEqual(["A", "C"]);
  });

  it("drops picks that left the plan", () => {
    expect(cleanPriorityLifts(["leg press", "Deadlift", "Chest press", "Leg press"], days)).toEqual(["Leg press", "Chest press"]);
  });
});
