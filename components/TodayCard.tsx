"use client";

import { useEffect, useState, useTransition } from "react";
import { logCardioAction, logExerciseAction, type ActionResult } from "@/app/actions";
import type { DayPlan } from "@/lib/schemas";
import type { TodayLog } from "@/lib/tracker";
import { weekdayName } from "@/lib/week";
import { formatWeight, snapWeight, startingWeight, WEIGHT_OPTIONS, WEIGHT_STEP } from "@/lib/weights";
import { todayStatus } from "@/lib/todayStatus";
import WheelPicker from "./WheelPicker";
import { formatCardio } from "@/lib/cardio";

type Entry = { weight: number | null; done: boolean };

export default function TodayCard({
  today,
  day,
  log,
  lastWeights,
  priorityLifts,
  priorityBests,
  cardioDone,
}: {
  today: string;
  day: DayPlan;
  log: TodayLog;
  lastWeights: Record<string, number>;
  priorityLifts: string[];
  priorityBests: Record<string, number>;
  cardioDone: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [cardio, setCardio] = useState(cardioDone);
  const [entries, setEntries] = useState<Record<string, Entry>>(() =>
    Object.fromEntries(
      day.exercises.map((e) => [e.name, { weight: log[e.name]?.weight ?? null, done: log[e.name]?.done ?? false }]),
    ),
  );
  // The weight sheet: which exercise it's open for, and where its wheel is.
  const [picking, setPicking] = useState<string | null>(null);
  const [wheel, setWheel] = useState(0);
  const [, startTransition] = useTransition();

  function run(save: () => Promise<ActionResult>, undo: () => void) {
    setError(null);
    startTransition(async () => {
      const result = await save();
      if (!result.ok) {
        undo();
        setError(result.error);
      }
    });
  }

  function saveExercise(name: string, next: Entry, previous: Entry) {
    setEntries((all) => ({ ...all, [name]: next }));
    run(
      () => logExerciseAction({ name, weight: next.weight, done: next.done }),
      () => setEntries((all) => ({ ...all, [name]: previous })),
    );
  }

  // While the weight sheet is open, the page behind it can't scroll, and Escape closes it.
  useEffect(() => {
    if (!picking) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setPicking(null);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [picking]);

  const status = todayStatus(day, Object.fromEntries(Object.entries(entries).map(([name, e]) => [name, e.done])), cardio);

  const title = [day.lift && (day.liftName || "Lifting"), day.cardio && "Cardio"].filter(Boolean).join(" + ");

  return (
    <section className="card space-y-4" aria-labelledby="today-title">
      <div>
        <h2 id="today-title" className="text-xl font-semibold">Today, {weekdayName(today)}</h2>
        <p className="text-lg text-ink-2">{title || "Rest day. Enjoy it."}</p>
      </div>

      {status.total > 0 && (
        <p
          role="status"
          className={`rounded-lg px-4 py-3 text-lg font-semibold ${
            status.allDone ? "bg-done text-on-done" : "bg-surface-2 text-ink-2"
          }`}
        >
          {status.allDone ? "✓ All done for today. Nice work!" : `${status.done} of ${status.total} done`}
        </p>
      )}

      {day.lift && priorityLifts.length > 0 && (
        <div aria-labelledby="priority-title" className="space-y-2">
          <h3 id="priority-title" className="label">Priority lifts</h3>
          <ul className="space-y-2">
            {priorityLifts.map((name) => (
              <li key={name} className="flex items-center justify-between gap-3 rounded-lg border border-line-strong px-3 py-2">
                <span className="min-w-0 truncate font-semibold">
                  <span aria-hidden className="text-accent-ink">★ </span>
                  {name}
                </span>
                <span className="shrink-0 font-semibold text-accent-ink">
                  {priorityBests[name] !== undefined ? `Best ${formatWeight(priorityBests[name])} lb` : "No best yet"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {day.lift && day.exercises.length === 0 && (
        <p className="text-ink-2">No exercises yet. Tap <b>Edit Workout Plan</b> to add some.</p>
      )}

      {day.lift && day.exercises.length > 0 && (
        <ul className="divide-y divide-line">
          {day.exercises.map((exercise) => {
            const entry = entries[exercise.name] ?? { weight: null, done: false };
            const last = lastWeights[exercise.name];
            const target = [exercise.sets && `${exercise.sets} sets`, exercise.reps && `${exercise.reps} reps`]
              .filter(Boolean)
              .join(" × ");
            return (
              <li key={exercise.name} className="space-y-2 py-3">
                <div>
                  <p className="text-lg font-semibold">{exercise.name}{entry.done ? " ✓" : ""}</p>
                  {target && <p className="text-ink-2">{target}</p>}
                  {last !== undefined && <p className="text-ink-3">Last time: {formatWeight(last)} lb</p>}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="btn min-w-32 text-lg"
                    aria-label={
                      entry.weight === null
                        ? `Set weight for ${exercise.name}`
                        : `Weight for ${exercise.name}: ${formatWeight(entry.weight)} pounds. Change`
                    }
                    onClick={() => {
                      setWheel(startingWeight(entry.weight, last));
                      setPicking(exercise.name);
                    }}
                  >
                    {entry.weight === null ? "Set weight" : `${formatWeight(entry.weight)} lb`}
                  </button>
                  <label className={`btn ml-auto min-w-28 cursor-pointer select-none ${entry.done ? "border-done bg-done text-on-done" : ""}`}>
                    <input
                      type="checkbox"
                      className="h-6 w-6"
                      checked={entry.done}
                      onChange={(e) => saveExercise(exercise.name, { ...entry, done: e.target.checked }, entry)}
                    />
                    Done
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {day.cardio && (
        <div className="space-y-2 border-t border-line pt-4">
          {formatCardio(day) && <p className="text-lg"><span className="font-semibold">Cardio:</span> {formatCardio(day)}</p>}
          <label
            className={`flex min-h-16 cursor-pointer select-none items-center gap-4 rounded-lg border px-4 text-lg font-semibold ${
              cardio ? "border-done bg-done text-on-done" : "border-line-strong"
            }`}
          >
            <input
              type="checkbox"
              className="h-7 w-7"
              checked={cardio}
              onChange={(e) => {
                const next = e.target.checked;
                setCardio(next);
                run(() => logCardioAction({ done: next }), () => setCardio(!next));
              }}
            />
            Cardio done today
          </label>
        </div>
      )}

      {error && <p role="alert" className="font-medium text-danger">{error}</p>}

      {picking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Weight for ${picking}`}
          className="fixed inset-0 z-30 flex items-end bg-black/50"
          onClick={(event) => event.target === event.currentTarget && setPicking(null)}
        >
          <div className="mx-auto w-full max-w-xl space-y-4 rounded-t-2xl border-t border-line bg-canvas p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            <div className="text-center">
              <h3 className="text-xl font-semibold">{picking}</h3>
              <p className="text-ink-2">Scroll, or tap − and +, to set your weight</p>
            </div>
            <WheelPicker label={`Weight for ${picking}, in pounds`} options={WEIGHT_OPTIONS} value={wheel} onChange={setWheel} format={formatWeight} />
            {/* For anyone who finds scrolling fiddly: one tap = 2.5 lb. */}
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn text-lg" disabled={wheel <= 0} onClick={() => setWheel(snapWeight(wheel - WEIGHT_STEP))}>
                − {WEIGHT_STEP} lb
              </button>
              <button type="button" className="btn text-lg" onClick={() => setWheel(snapWeight(wheel + WEIGHT_STEP))}>
                + {WEIGHT_STEP} lb
              </button>
            </div>
            <button
              type="button"
              className="btn-primary w-full"
              onClick={() => {
                const previous = entries[picking] ?? { weight: null, done: false };
                saveExercise(picking, { ...previous, weight: wheel }, previous);
                setPicking(null);
              }}
            >
              Save {formatWeight(wheel)} lb
            </button>
            <button type="button" className="btn w-full" onClick={() => setPicking(null)}>Cancel</button>
          </div>
        </div>
      )}
    </section>
  );
}
