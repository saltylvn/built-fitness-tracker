import { describe, expect, it } from "vitest";
import { firstName, greeting, hourIn } from "./greeting";
import { todayStatus } from "./todayStatus";

describe("greeting", () => {
  it("uses the time of day and the first name", () => {
    expect(greeting(7, "Robert Smith")).toBe("Good morning, Robert");
    expect(greeting(13, "Robert")).toBe("Good afternoon, Robert");
    expect(greeting(20, "")).toBe("Good evening");
  });

  it("never shows an email address as a name", () => {
    expect(firstName("bob@example.com")).toBe("");
    expect(firstName(null)).toBe("");
  });

  it("reads the hour in the user's time zone", () => {
    const t = new Date("2026-11-28T03:30:00Z");
    expect(hourIn("America/New_York", t)).toBe(22);
    expect(hourIn("Europe/London", t)).toBe(3);
  });
});

describe("todayStatus", () => {
  const day = { lift: true, cardio: true, exercises: [{ name: "A" }, { name: "B" }] };

  it("counts exercises and cardio", () => {
    expect(todayStatus(day, { A: true }, false)).toEqual({ done: 1, total: 3, allDone: false });
    expect(todayStatus(day, { A: true, B: true }, true)).toEqual({ done: 3, total: 3, allDone: true });
  });

  it("ignores exercises on a day that isn't a lifting day, and a rest day is never 'all done'", () => {
    expect(todayStatus({ ...day, lift: false }, { A: true }, true)).toEqual({ done: 1, total: 1, allDone: true });
    expect(todayStatus({ lift: false, cardio: false, exercises: [] }, {}, false).allDone).toBe(false);
  });
});
