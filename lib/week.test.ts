import { describe, expect, it } from "vitest";
import { addDays, isDateString, isoWeekday, safeTimeZone, todayIn, weekDates, weekProgress } from "./week";

describe("dates", () => {
  it("knows the weekday, Monday = 1 and Sunday = 7", () => {
    expect(isoWeekday("2026-11-23")).toBe(1);
    expect(isoWeekday("2026-11-29")).toBe(7);
  });

  it("builds a Monday-to-Sunday week, across a month end", () => {
    expect(weekDates("2026-12-02")).toEqual([
      "2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06",
    ]);
    expect(weekDates("2026-11-29")[0]).toBe("2026-11-23"); // Sunday belongs to the week before
  });

  it("adds days across a year end", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("validates date strings", () => {
    expect(isDateString("2026-02-28")).toBe(true);
    expect(isDateString("2026-02-30")).toBe(false);
    expect(isDateString("26-2-1")).toBe(false);
  });

  it("uses the user's time zone for today", () => {
    const lateEvening = new Date("2026-11-28T03:30:00Z"); // Nov 27, 10:30 pm in New York
    expect(todayIn("America/New_York", lateEvening)).toBe("2026-11-27");
    expect(todayIn("Europe/London", lateEvening)).toBe("2026-11-28");
  });

  it("falls back to a default for an unknown time zone", () => {
    expect(safeTimeZone("Not/AZone")).toBe("America/New_York");
    expect(safeTimeZone(undefined)).toBe("America/New_York");
  });
});

describe("weekProgress", () => {
  it("counts a day once, whether it was lifting, cardio or both", () => {
    const p = weekProgress(
      "2026-11-25",
      ["2026-11-23", "2026-11-25", "2026-11-25"],
      ["2026-11-25", "2026-11-26"],
    );
    expect(p.workoutDaysDone).toBe(3); // Mon, Wed, Thu
    expect(p.cardioDaysDone).toBe(2);
    expect(p.days.map((d) => d.workout)).toEqual([true, false, true, true, false, false, false]);
  });

  it("ignores days from other weeks", () => {
    const p = weekProgress("2026-11-25", ["2026-11-22", "2026-11-30"], ["2026-11-16"]);
    expect(p.workoutDaysDone).toBe(0);
    expect(p.cardioDaysDone).toBe(0);
  });
});
