// The reps wheel: 1, 2 ... 30.

export const REPS_MAX = 30;
export const DEFAULT_REPS = 10;
export const REP_OPTIONS: number[] = Array.from({ length: REPS_MAX }, (_, i) => i + 1);

/** The first number in a plan's reps text: "10-12" -> 10, "8" -> 8, "" -> null. */
export function plannedReps(text: string | null | undefined): number | null {
  const match = (text ?? "").match(/\d+/);
  if (!match) return null;
  const n = Number(match[0]);
  return n >= 1 && n <= REPS_MAX ? n : null;
}

/** Where the wheel starts: today's reps, else last time's, else the plan's, else 10. */
export function startingReps(today: number | null | undefined, lastTime: number | null | undefined, planText?: string | null): number {
  const pick = today ?? lastTime ?? plannedReps(planText) ?? DEFAULT_REPS;
  return Math.min(REPS_MAX, Math.max(1, Math.round(pick)));
}

/** "80 lb × 10", "80 lb", "10 reps", or "" when nothing is logged. */
export function formatLogged(weight: number | null, reps: number | null, formatWeight: (w: number) => string): string {
  if (weight !== null && reps !== null) return `${formatWeight(weight)} lb × ${reps}`;
  if (weight !== null) return `${formatWeight(weight)} lb`;
  if (reps !== null) return `${reps} reps`;
  return "";
}
