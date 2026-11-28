import { formatWeight } from "@/lib/weights";

// A small row at the very top of the page, every day: the priority lifts side by side,
// each with its PR (personal record): the heaviest weight ever logged for it. Names are never cut off; a long one wraps onto a second line.
export default function PriorityLifts({ lifts, bests }: { lifts: string[]; bests: Record<string, number> }) {
  if (lifts.length === 0) return null;
  return (
    <ul
      aria-label="Priority lifts"
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${lifts.length}, minmax(0, 1fr))` }}
    >
      {lifts.map((name) => (
        <li key={name} className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm leading-snug">
          <p className="font-medium [overflow-wrap:anywhere]">
            <span aria-hidden className="text-accent-ink">★ </span>
            {name}
          </p>
          <p className="font-semibold text-accent-ink">
            {bests[name] !== undefined ? `PR ${formatWeight(bests[name])} lb` : "PR: log a weight"}
          </p>
        </li>
      ))}
    </ul>
  );
}
