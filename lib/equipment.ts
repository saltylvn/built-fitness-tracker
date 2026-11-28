// What an exercise is done with. Optional: an exercise with none set just shows its name.

export const EQUIPMENT = ["dumbbell", "barbell", "machine", "cable"] as const;
export type Equipment = (typeof EQUIPMENT)[number];

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  dumbbell: "Dumbbell",
  barbell: "Barbell",
  machine: "Machine",
  cable: "Cable",
};
