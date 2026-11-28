// Priority lifts: up to three exercises you're focusing on, chosen from your plan by name.

export const MAX_PRIORITY_LIFTS = 3;

type DayLike = { lift: boolean; exercises: { name: string }[] };

/** Every exercise name on a lifting day, once each (ignoring case), in plan order. */
export function exerciseNames(days: DayLike[]): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const day of days) {
    if (!day.lift) continue;
    for (const { name } of day.exercises) {
      const trimmed = name.trim();
      if (trimmed === "" || seen.has(trimmed.toLowerCase())) continue;
      seen.add(trimmed.toLowerCase());
      names.push(trimmed);
    }
  }
  return names;
}

/** Keeps only picks that are still in the plan, at most three. */
export function cleanPriorityLifts(picks: string[], days: DayLike[]): string[] {
  const names = exerciseNames(days);
  const byLower = new Map(names.map((n) => [n.toLowerCase(), n]));
  const kept: string[] = [];
  for (const pick of picks) {
    const match = byLower.get(pick.trim().toLowerCase());
    if (match && !kept.includes(match)) kept.push(match);
  }
  return kept.slice(0, MAX_PRIORITY_LIFTS);
}

/** Tapping a name adds it (if there's room) or removes it. */
export function togglePriorityLift(picks: string[], name: string): string[] {
  if (picks.includes(name)) return picks.filter((p) => p !== name);
  return picks.length >= MAX_PRIORITY_LIFTS ? picks : [...picks, name];
}
