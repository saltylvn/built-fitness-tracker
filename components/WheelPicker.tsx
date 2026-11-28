"use client";

import { memo, useCallback, useEffect, useRef } from "react";

// Ported from DEVELOP (wellness-tracker/components/WheelPicker.tsx), with bigger rows and
// text for Built. An iPhone-style scroll wheel: an ordinary scrollable list that snaps one
// row at a time (CSS scroll-snap); the row in the middle band is the chosen value.
// Works with touch, mouse wheel, and the arrow keys.

const ITEM_HEIGHT = 56; // px per row

type Props = {
  label: string;
  options: number[];
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  rows?: 3 | 5; // rows you can see; 3 is more compact
};

// memo() = React skips redrawing a row unless its own text or "selected" state changed,
// so moving the wheel redraws 2 rows instead of all of them.
const WheelRow = memo(function WheelRow({
  index,
  text,
  selected,
  onPick,
}: {
  index: number;
  text: string;
  selected: boolean;
  onPick: (index: number) => void;
}) {
  return (
    <div
      role="option"
      aria-selected={selected}
      onClick={() => onPick(index)}
      className={`flex snap-center snap-always items-center justify-center tabular-nums ${
        selected ? "text-4xl font-semibold text-ink" : "text-2xl text-ink-3"
      }`}
      style={{ height: ITEM_HEIGHT }}
    >
      {text}
    </div>
  );
});

export default function WheelPicker({ label, options, value, onChange, format = String, rows = 5 }: Props) {
  const PAD = ((rows - 1) / 2) * ITEM_HEIGHT; // lets the first and last rows reach the middle
  const scroller = useRef<HTMLDivElement>(null);
  const syncing = useRef(false); // true while WE scroll the wheel to match an outside change
  const syncTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastEmitted = useRef<number | null>(null); // the value this wheel itself last reported

  const selectedIndex = Math.max(0, options.indexOf(value));

  // When the value changes from OUTSIDE the wheel (the sheet opens), scroll to match.
  // Skipped for changes the wheel just made itself, so it never fights your finger.
  useEffect(() => {
    const el = scroller.current;
    if (!el || lastEmitted.current === value) return;
    syncing.current = true;
    el.scrollTo({ top: selectedIndex * ITEM_HEIGHT });
    clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      syncing.current = false;
    }, 250);
  }, [value, selectedIndex]);

  useEffect(() => () => clearTimeout(syncTimer.current), []);

  // The chosen value follows the middle row LIVE, so what's highlighted is what gets saved.
  function handleScroll() {
    const el = scroller.current;
    if (!el || syncing.current) return;
    const index = Math.min(options.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT)));
    const picked = options[index];
    lastEmitted.current = picked;
    if (picked !== value) onChange(picked);
  }

  const goTo = useCallback(
    (index: number) => {
      const clamped = Math.min(options.length - 1, Math.max(0, index));
      scroller.current?.scrollTo({ top: clamped * ITEM_HEIGHT, behavior: "smooth" });
    },
    [options.length],
  );

  return (
    <div className="relative" style={{ height: ITEM_HEIGHT * rows }}>
      <div
        ref={scroller}
        role="listbox"
        aria-label={label}
        tabIndex={0}
        onScroll={handleScroll}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp") {
            event.preventDefault();
            goTo(selectedIndex - 1);
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            goTo(selectedIndex + 1);
          }
        }}
        className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain rounded-xl border border-line bg-surface [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingTop: PAD, paddingBottom: PAD }}
      >
        {options.map((option, index) => (
          <WheelRow key={option} index={index} text={format(option)} selected={option === value} onPick={goTo} />
        ))}
      </div>

      {/* The band marking the selected row, and soft fades at the top and bottom. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 rounded-lg border-y-2 border-accent-ink"
        style={{ top: PAD, height: ITEM_HEIGHT }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-px top-px rounded-t-xl bg-gradient-to-b from-[var(--surface)] to-transparent"
        style={{ height: PAD * 0.7 }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-px bottom-px rounded-b-xl bg-gradient-to-t from-[var(--surface)] to-transparent"
        style={{ height: PAD * 0.7 }}
      />
    </div>
  );
}
