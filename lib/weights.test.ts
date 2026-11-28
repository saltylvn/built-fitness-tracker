import { describe, expect, it } from "vitest";
import { formatWeight, snapWeight, startingWeight, WEIGHT_OPTIONS } from "./weights";

describe("weight wheel", () => {
  it("goes from 0 to 500 in 2.5 lb steps", () => {
    expect(WEIGHT_OPTIONS[0]).toBe(0);
    expect(WEIGHT_OPTIONS[1]).toBe(2.5);
    expect(WEIGHT_OPTIONS.at(-1)).toBe(500);
  });

  it("formats whole and half weights", () => {
    expect(formatWeight(45)).toBe("45");
    expect(formatWeight(47.5)).toBe("47.5");
  });

  it("snaps to a row on the wheel and stays in range", () => {
    expect(snapWeight(121)).toBe(120);
    expect(snapWeight(123.9)).toBe(125);
    expect(snapWeight(9999)).toBe(500);
    expect(WEIGHT_OPTIONS).toContain(snapWeight(33.3));
  });

  it("starts at today's weight, then last time's, then the default", () => {
    expect(startingWeight(80, 60)).toBe(80);
    expect(startingWeight(null, 60)).toBe(60);
    expect(startingWeight(null, null)).toBe(50);
    expect(startingWeight(0, 60)).toBe(0); // 0 is a real choice (bodyweight)
  });
});
