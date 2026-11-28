import { formatWeight } from "@/lib/weights";

// A small row at the very top of the page, every day: each priority lift with its best weight.
export default function PriorityLifts({ lifts, bests }: { lifts: string[]; bests: Record<string, number> }) {
  if (lifts.length === 0) return null;
  return (
    <ul aria-label="Priority lifts" className="flex flex-wrap gap-2">
      {lifts.map((name) => (
        <li
          key={name}
          className="flex max-w-full items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1 text-sm"
        >
          <span aria-hidden className="text-accent-ink">★</span>
          <span className="min-w-0 truncate font-medium">{name}</span>
          <span className="shrink-0 font-semibold text-accent-ink">
            {bests[name] !== undefined ? `${formatWeight(bests[name])} lb` : "no best yet"}
          </span>
        </li>
      ))}
    </ul>
  );
}
