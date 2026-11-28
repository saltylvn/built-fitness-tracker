// The weight wheel: 0, 2.5, 5 ... 500 lb (the same 2.5 lb steps as DEVELOP).

export const WEIGHT_STEP = 2.5;
export const WEIGHT_MAX = 500;
export const DEFAULT_WEIGHT = 50;

export const WEIGHT_OPTIONS: number[] = Array.from({ length: WEIGHT_MAX / WEIGHT_STEP + 1 }, (_, i) => i * WEIGHT_STEP);

/** 45 -> "45", 47.5 -> "47.5" */
export function formatWeight(weight: number): string {
  return Number.isInteger(weight) ? String(weight) : weight.toFixed(1);
}

/** The nearest value the wheel can show (so an old typed-in weight still lands on a row). */
export function snapWeight(weight: number): number {
  const snapped = Math.round(weight / WEIGHT_STEP) * WEIGHT_STEP;
  return Math.min(WEIGHT_MAX, Math.max(0, snapped));
}

/** Where the wheel starts: today's weight, else last time's, else a light default. */
export function startingWeight(today: number | null | undefined, lastTime: number | null | undefined): number {
  return snapWeight(today ?? lastTime ?? DEFAULT_WEIGHT);
}
