// Cardio plans: an activity plus minutes, e.g. "Walk · 30 min".

export const CARDIO_KINDS = ["walk", "bike", "swim", "run"] as const;
export type CardioKind = (typeof CARDIO_KINDS)[number];

export const CARDIO_LABELS: Record<CardioKind, string> = { walk: "Walk", bike: "Bike", swim: "Swim", run: "Run" };

export const DEFAULT_CARDIO_KIND: CardioKind = "walk";
export const DEFAULT_CARDIO_MINUTES = 30;

// 5, 10 ... 120
export const MINUTE_OPTIONS: number[] = Array.from({ length: 24 }, (_, i) => (i + 1) * 5);

/** "Walk · 30 min", "Walk", an old typed note, or "" when nothing is planned. */
export function formatCardio(plan: { cardioKind: CardioKind | null; cardioMinutes: number | null; cardioNote: string }): string {
  if (!plan.cardioKind) return plan.cardioNote;
  const label = CARDIO_LABELS[plan.cardioKind];
  return plan.cardioMinutes ? `${label} · ${plan.cardioMinutes} min` : label;
}
