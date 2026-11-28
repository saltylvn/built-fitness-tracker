"use client";

import { useState, useTransition } from "react";
import { logCardioAction, logExerciseAction, type ActionResult } from "@/app/actions";
import type { DayPlan } from "@/lib/schemas";
import type { TodayLog } from "@/lib/tracker";
import { weekdayName } from "@/lib/week";
import { formatWeight, startingWeight, WEIGHT_OPTIONS } from "@/lib/weights";
import WheelPicker from "./WheelPicker";
import { formatCardio } from "@/lib/cardio";
import { EQUIPMENT_LABELS } from "@/lib/equipment";
import { formatLogged, REP_OPTIONS, startingReps } from "@/lib/reps";

type Entry = { weight: number | null; reps: number | null; done: boolean };
const EMPTY: Entry = { weight: null, reps: null, done: false };

export default function TodayCard({
  today,
  day,
  log,
  lastWeights,
  lastReps,
  cardioDone,
}: {
  today: string;
  day: DayPlan;
  log: TodayLog;
  lastWeights: Record<string, number>;
  lastReps: Record<string, number>;
  cardioDone: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [cardio, setCardio] = useState(cardioDone);
  const [entries, setEntries] = useState<Record<string, Entry>>(() =>
    Object.fromEntries(
      day.exercises.map((e) => [e.name, { weight: log[e.name]?.weight ?? null, reps: log[e.name]?.reps ?? null, done: log[e.name]?.done ?? false }]),
    ),
  );
  // The log sheet: which exercise it's open for, and where its weight and reps wheels are.
  const [picking, setPicking] = useState<string | null>(null);
  const [wheel, setWheel] = useState(0);
  const [repsWheel, setRepsWheel] = useState(10);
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
      () => logExerciseAction({ name, weight: next.weight, reps: next.reps, done: next.done }),
      () => setEntries((all) => ({ ...all, [name]: previous })),
    );
  }

  const title = [day.lift && (day.liftName || "Lifting"), day.cardio && "Cardio"].filter(Boolean).join(" + ");

  return (
    <section className="card space-y-4" aria-labelledby="today-title">
      {/* The day in green on the left; the workout's name on the right, on the same line. */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="today-title" className="text-xl font-semibold">
          Today, <span className="text-done">{weekdayName(today)}</span>
        </h2>
        <p className="text-right text-lg font-medium text-ink-2">{title || "Rest day. Enjoy it."}</p>
      </div>

      {day.lift && day.exercises.length === 0 && (
        <p className="text-ink-2">No exercises yet. Tap <b>Edit Workout Plan</b> to add some.</p>
      )}

      {day.lift && day.exercises.length > 0 && (
        <ul className="divide-y divide-line">
          {day.exercises.map((exercise) => {
            const entry = entries[exercise.name] ?? EMPTY;
            const last = lastWeights[exercise.name];
            const lastRep = lastReps[exercise.name] ?? null;
            const logged = formatLogged(entry.weight, entry.reps, formatWeight);
            const sets = [exercise.sets && `${exercise.sets} sets`, exercise.reps && `${exercise.reps} reps`]
              .filter(Boolean)
              .join(" × ");
            const target = [exercise.equipment && EQUIPMENT_LABELS[exercise.equipment], sets].filter(Boolean).join(" · ");
            return (
              <li key={exercise.name} className="space-y-2 py-3">
                <div>
                  <p className="text-lg font-semibold">{exercise.name}{entry.done ? " ✓" : ""}</p>
                  {target && <p className="text-ink-2">{target}</p>}
                  {last !== undefined && <p className="text-ink-3">Last time: {formatLogged(last, lastRep, formatWeight)}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="btn min-w-32 text-lg"
                    aria-label={logged ? `${exercise.name}: ${logged}. Change` : `Log weight and reps for ${exercise.name}`}
                    onClick={() => {
                      setWheel(startingWeight(entry.weight, last));
                      setRepsWheel(startingReps(entry.reps, lastRep, exercise.reps));
                      setPicking(exercise.name);
                    }}
                  >
                    {logged || "Log weight"}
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
          aria-label={`Weight and reps for ${picking}`}
          className="fixed inset-0 z-30 flex items-end bg-black/50"
          onClick={(event) => event.target === event.currentTarget && setPicking(null)}
          onKeyDown={(event) => event.key === "Escape" && setPicking(null)}
        >
          <div className="mx-auto w-full max-w-xl space-y-4 rounded-t-2xl border-t border-line bg-canvas p-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
            <div className="text-center">
              <h3 className="text-xl font-semibold">{picking}</h3>
              <p className="text-ink-2">Swipe up or down to set each one</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="text-center font-medium text-ink-2" aria-hidden>Weight (lb)</p>
                <WheelPicker label={`Weight for ${picking}, in pounds`} options={WEIGHT_OPTIONS} value={wheel} onChange={setWheel} format={formatWeight} />
              </div>
              <div className="space-y-1">
                <p className="text-center font-medium text-ink-2" aria-hidden>Reps</p>
                <WheelPicker label={`Reps for ${picking}`} options={REP_OPTIONS} value={repsWheel} onChange={setRepsWheel} />
              </div>
            </div>
            <button
              type="button"
              className="btn-primary w-full"
              onClick={() => {
                const previous = entries[picking] ?? EMPTY;
                saveExercise(picking, { ...previous, weight: wheel, reps: repsWheel }, previous);
                setPicking(null);
              }}
            >
              Save {formatWeight(wheel)} lb × {repsWheel}
            </button>
            <button type="button" className="btn w-full" onClick={() => setPicking(null)}>Cancel</button>
          </div>
        </div>
      )}
    </section>
  );
}
