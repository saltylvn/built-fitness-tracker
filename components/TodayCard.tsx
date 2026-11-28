"use client";

import { useState, useTransition } from "react";
import { logCardioAction, logExerciseAction, type ActionResult } from "@/app/actions";
import type { DayPlan } from "@/lib/schemas";
import type { TodayLog } from "@/lib/tracker";
import { weekdayName } from "@/lib/week";

function parseWeight(text: string): number | null {
  const n = Number(text.trim());
  return text.trim() === "" || !Number.isFinite(n) ? null : Math.round(n * 10) / 10;
}

export default function TodayCard({
  today,
  day,
  log,
  cardioDone,
}: {
  today: string;
  day: DayPlan;
  log: TodayLog;
  cardioDone: boolean;
}) {
  const [error, setError] = useState<string | null>(null);
  const [cardio, setCardio] = useState(cardioDone);
  const [entries, setEntries] = useState(() =>
    Object.fromEntries(
      day.exercises.map((e) => [e.name, { weight: log[e.name]?.weight?.toString() ?? "", done: log[e.name]?.done ?? false }]),
    ),
  );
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

  function saveExercise(name: string, next: { weight: string; done: boolean }, previous: { weight: string; done: boolean }) {
    setEntries((all) => ({ ...all, [name]: next }));
    run(
      () => logExerciseAction({ name, weight: parseWeight(next.weight), done: next.done }),
      () => setEntries((all) => ({ ...all, [name]: previous })),
    );
  }

  const title = [day.lift && (day.liftName || "Lifting"), day.cardio && "Cardio"].filter(Boolean).join(" + ");

  return (
    <section className="card space-y-4" aria-labelledby="today-title">
      <div>
        <h2 id="today-title" className="text-xl font-semibold">Today, {weekdayName(today)}</h2>
        <p className="text-lg text-ink-2">{title || "Rest day. Enjoy it."}</p>
      </div>

      {day.lift && day.exercises.length === 0 && (
        <p className="text-ink-2">No exercises yet. Tap <b>Edit Workout Plan</b> to add some.</p>
      )}

      {day.lift && day.exercises.length > 0 && (
        <ul className="divide-y divide-line">
          {day.exercises.map((exercise) => {
            const entry = entries[exercise.name] ?? { weight: "", done: false };
            const id = `w-${exercise.name.replace(/\W+/g, "-")}`;
            const target = [exercise.sets && `${exercise.sets} sets`, exercise.reps && `${exercise.reps} reps`]
              .filter(Boolean)
              .join(" × ");
            return (
              <li key={exercise.name} className="space-y-2 py-3">
                <div>
                  <p className="text-lg font-semibold">{exercise.name}{entry.done ? " ✓" : ""}</p>
                  {target && <p className="text-ink-2">{target}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <label htmlFor={id} className="sr-only">Weight for {exercise.name}, in pounds</label>
                  <div className="flex items-center gap-2">
                    <input
                      id={id}
                      className="field w-24 text-center"
                      inputMode="decimal"
                      placeholder="0"
                      value={entry.weight}
                      onChange={(e) => setEntries((all) => ({ ...all, [exercise.name]: { ...entry, weight: e.target.value } }))}
                      onBlur={(e) => {
                        const saved = log[exercise.name]?.weight?.toString() ?? "";
                        if (e.target.value !== saved) saveExercise(exercise.name, { ...entry, weight: e.target.value }, { ...entry, weight: saved });
                      }}
                    />
                    <span className="text-ink-2" aria-hidden>lb</span>
                  </div>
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
          {day.cardioNote && <p className="text-lg"><span className="font-semibold">Cardio:</span> {day.cardioNote}</p>}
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
    </section>
  );
}
