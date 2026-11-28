import { describe, expect, it } from "vitest";
import { formatCardio, MINUTE_OPTIONS } from "./cardio";

describe("cardio plan", () => {
  it("offers 5 to 120 minutes in steps of 5", () => {
    expect(MINUTE_OPTIONS[0]).toBe(5);
    expect(MINUTE_OPTIONS.at(-1)).toBe(120);
    expect(MINUTE_OPTIONS).toContain(30);
  });

  it("shows the activity and minutes", () => {
    expect(formatCardio({ cardioKind: "walk", cardioMinutes: 30, cardioNote: "" })).toBe("Walk · 30 min");
    expect(formatCardio({ cardioKind: "bike", cardioMinutes: null, cardioNote: "" })).toBe("Bike");
  });

  it("falls back to an old typed note, or nothing", () => {
    expect(formatCardio({ cardioKind: null, cardioMinutes: null, cardioNote: "Elliptical 20" })).toBe("Elliptical 20");
    expect(formatCardio({ cardioKind: null, cardioMinutes: null, cardioNote: "" })).toBe("");
  });
});
