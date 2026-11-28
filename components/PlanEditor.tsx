"use client";

import { useRef, useState, useTransition } from "react";
import { savePlanAction } from "@/app/actions";
import type { DayPlan, Plan } from "@/lib/schemas";
import { WEEKDAYS } from "@/lib/week";
import { withCardio, withLifting } from "@/lib/defaults";
import { CARDIO_KINDS, CARDIO_LABELS, DEFAULT_CARDIO_MINUTES, MINUTE_OPTIONS } from "@/lib/cardio";
import WheelPicker from "./WheelPicker";
import { EQUIPMENT, EQUIPMENT_LABELS } from "@/lib/equipment";
import { cleanPriorityLifts, exerciseNames, MAX_PRIORITY_LIFTS, togglePriorityLift } from "@/lib/priorityLifts";

function clonePlan(plan: Plan): Plan {
  return structuredClone(plan);
}

function Stepper({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-lg font-medium">{label} <span className="block text-sm font-normal text-ink-3">per week</span></span>
      <div className="flex items-center gap-2" role="group" aria-label={label}>
        <button type="button" className="btn w-12 text-2xl" aria-label={`Fewer ${label.toLowerCase()}`} disabled={value <= 0} onClick={() => onChange(value - 1)}>−</button>
        <span className="w-10 text-center text-2xl font-semibold" aria-live="polite">{value}</span>
        <button type="button" className="btn w-12 text-2xl" aria-label={`More ${label.toLowerCase()}`} disabled={value >= 7} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

function Toggle({ on, label, onChange }: { on: boolean; label: string; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={`min-h-12 flex-1 rounded-lg border px-3 text-base font-semibold ${
        on ? "border-accent-ink bg-accent text-on-accent" : "border-line-strong bg-surface text-ink-2"
      }`}
    >
      {on ? "✓ " : ""}{label}
    </button>
  );
}

function DayEditor({ day, name, onChange }: { day: DayPlan; name: string; onChange: (day: DayPlan) => void }) {
  const set = (patch: Partial<DayPlan>) => onChange({ ...day, ...patch });
  const setExercise = (i: number, patch: Partial<DayPlan["exercises"][number]>) =>
    set({ exercises: day.exercises.map((e, j) => (j === i ? { ...e, ...patch } : e)) });

  return (
    <fieldset className="card space-y-3">
      <legend className="sr-only">{name}</legend>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold" aria-hidden>{name}</h3>
        {!day.lift && !day.cardio && <span className="text-ink-3">Rest day</span>}
      </div>
      <div className="flex gap-2">
        <Toggle on={day.lift} label="Lifting" onChange={(lift) => onChange(withLifting(day, lift))} />
        <Toggle on={day.cardio} label="Cardio" onChange={(cardio) => onChange(withCardio(day, cardio))} />
      </div>

      {day.lift && (
        <div className="space-y-3 border-t border-line pt-3">
          <label className="block space-y-1">
            <span className="label">Workout name</span>
            <input className="field" maxLength={40} placeholder="e.g. Upper body" value={day.liftName} onChange={(e) => set({ liftName: e.target.value })} />
          </label>

          <ol className="space-y-3">
            {day.exercises.map((exercise, i) => (
              <li key={i} className="space-y-2 rounded-lg bg-surface-2 p-3">
                <label className="block space-y-1">
                  <span className="label">Exercise {i + 1}</span>
                  <input className="field" maxLength={60} placeholder="e.g. Leg press" value={exercise.name} onChange={(e) => setExercise(i, { name: e.target.value })} />
                </label>
                <div className="space-y-1">
                  <span className="label" id={`equipment-${day.weekday}-${i}`}>Done with</span>
                  <div role="radiogroup" aria-labelledby={`equipment-${day.weekday}-${i}`} className="grid grid-cols-2 gap-2">
                    {EQUIPMENT.map((kind) => {
                      const on = exercise.equipment === kind;
                      return (
                        <button
                          key={kind}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          // Tapping the chosen one again clears it.
                          onClick={() => setExercise(i, { equipment: on ? null : kind })}
                          className={`min-h-12 rounded-lg border text-base font-semibold ${
                            on ? "border-accent-ink bg-accent text-on-accent" : "border-line-strong bg-surface text-ink-2"
                          }`}
                        >
                          {on ? "✓ " : ""}
                          {EQUIPMENT_LABELS[kind]}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <label className="block flex-1 space-y-1">
                    <span className="label">Sets</span>
                    <input
                      className="field"
                      inputMode="numeric"
                      value={exercise.sets ?? ""}
                      onChange={(e) => {
                        const n = parseInt(e.target.value, 10);
                        setExercise(i, { sets: Number.isFinite(n) ? Math.min(20, Math.max(1, n)) : null });
                      }}
                    />
                  </label>
                  <label className="block flex-1 space-y-1">
                    <span className="label">Reps</span>
                    <input className="field" maxLength={20} placeholder="10-12" value={exercise.reps} onChange={(e) => setExercise(i, { reps: e.target.value })} />
                  </label>
                  <button
                    type="button"
                    className="btn text-danger"
                    onClick={() => set({ exercises: day.exercises.filter((_, j) => j !== i) })}
                    aria-label={`Remove ${exercise.name || `exercise ${i + 1}`}`}
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ol>
          {day.exercises.length < 30 && (
            <button type="button" className="btn w-full" onClick={() => set({ exercises: [...day.exercises, { name: "", sets: 3, reps: "10", equipment: null }] })}>
              + Add exercise
            </button>
          )}
        </div>
      )}

      {day.cardio && (
        <div className="space-y-3 border-t border-line pt-3">
          <div className="space-y-1">
            <span className="label" id={`cardio-kind-${day.weekday}`}>Cardio</span>
            <div role="radiogroup" aria-labelledby={`cardio-kind-${day.weekday}`} className="grid grid-cols-4 gap-2">
              {CARDIO_KINDS.map((kind) => {
                const on = day.cardioKind === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => set({ cardioKind: kind, cardioMinutes: day.cardioMinutes ?? DEFAULT_CARDIO_MINUTES, cardioNote: "" })}
                    className={`min-h-12 rounded-lg border text-base font-semibold ${
                      on ? "border-accent-ink bg-accent text-on-accent" : "border-line-strong bg-surface text-ink-2"
                    }`}
                  >
                    {CARDIO_LABELS[kind]}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-1">
            <span className="label">Minutes</span>
            <WheelPicker
              rows={3}
              label={`${name} cardio minutes`}
              options={MINUTE_OPTIONS}
              value={day.cardioMinutes ?? DEFAULT_CARDIO_MINUTES}
              onChange={(cardioMinutes) => set({ cardioMinutes })}
              format={(m) => `${m} min`}
            />
          </div>
        </div>
      )}
    </fieldset>
  );
}

function PriorityPicker({ names, picks, onChange }: { names: string[]; picks: string[]; onChange: (picks: string[]) => void }) {
  const full = picks.length >= MAX_PRIORITY_LIFTS;
  return (
    <section className="card space-y-3" aria-labelledby="priority-pick-title">
      <div>
        <h3 id="priority-pick-title" className="text-xl font-semibold">Priority lifts</h3>
        <p className="text-ink-2">
          Pick up to 3 exercises to focus on. Built shows your best weight for each. ({picks.length} of 3 picked)
        </p>
      </div>
      {names.length === 0 ? (
        <p className="text-ink-3">Add exercises to a lifting day first.</p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {names.map((name) => {
            const on = picks.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                disabled={!on && full}
                onClick={() => onChange(togglePriorityLift(picks, name))}
                className={`min-h-12 rounded-lg border px-3 text-left text-base font-semibold disabled:opacity-50 ${
                  on ? "border-accent-ink bg-accent text-on-accent" : "border-line-strong bg-surface text-ink-2"
                }`}
              >
                {on ? "★ " : "☆ "}
                {name}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function PlanEditor({ plan }: { plan: Plan }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => clonePlan(plan));
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const dialogRef = useRef<HTMLDialogElement>(null);

  // The panel is opened and closed directly (not from an effect), so it is already on screen
  // when its contents first render. The minute wheels need that to scroll to their value.
  const close = () => dialogRef.current?.close();

  function openEditor() {
    setDraft(clonePlan(plan));
    setError(null);
    setOpen(true);
    dialogRef.current?.showModal();
  }

  function save() {
    setError(null);
    const days = draft.days.map((d) => ({ ...d, exercises: d.exercises.filter((e) => e.name.trim() !== "") }));
    const cleaned: Plan = { ...draft, days, priorityLifts: cleanPriorityLifts(draft.priorityLifts, days) };
    startSaving(async () => {
      const result = await savePlanAction(cleaned);
      if (result.ok) close();
      else setError(result.error);
    });
  }

  return (
    <>
      <button type="button" className="btn-primary w-full" onClick={openEditor}>
        Edit Workout Plan
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="plan-title"
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-canvas p-0 text-ink backdrop:bg-black/40"
      >
        {open && (
        <div className="mx-auto flex min-h-full max-w-xl flex-col">
          <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-canvas px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <button type="button" className="btn" onClick={close}>Cancel</button>
            <h2 id="plan-title" className="whitespace-nowrap text-lg font-semibold">Your Plan</h2>
            <button type="button" className="btn-primary min-h-12 px-4 text-base" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </header>

          <div className="flex-1 space-y-5 px-4 py-5 pb-[max(2rem,env(safe-area-inset-bottom))]">
            {error && <p role="alert" className="card border-danger font-medium text-danger">{error}</p>}

            <section className="card space-y-4" aria-labelledby="goals-title">
              <h3 id="goals-title" className="text-xl font-semibold">Weekly goals</h3>
              <Stepper
                label="Workout days"
                value={draft.goals.workoutDays}
                onChange={(workoutDays) => setDraft({ ...draft, goals: { ...draft.goals, workoutDays } })}
              />
              <Stepper
                label="Cardio days"
                value={draft.goals.cardioDays}
                onChange={(cardioDays) => setDraft({ ...draft, goals: { ...draft.goals, cardioDays } })}
              />
            </section>

            <section className="space-y-3" aria-labelledby="days-title">
              <h3 id="days-title" className="text-xl font-semibold">Your week</h3>
              <p className="text-ink-2">Tap Lifting or Cardio for each day. Leave both off for a rest day.</p>
              {draft.days.map((day, i) => (
                <DayEditor
                  key={day.weekday}
                  day={day}
                  name={WEEKDAYS[i].name}
                  onChange={(next) => setDraft({ ...draft, days: draft.days.map((d, j) => (j === i ? next : d)) })}
                />
              ))}
            </section>

            <PriorityPicker
              names={exerciseNames(draft.days)}
              picks={cleanPriorityLifts(draft.priorityLifts, draft.days)}
              onChange={(priorityLifts) => setDraft({ ...draft, priorityLifts })}
            />

            <button type="button" className="btn-primary w-full" onClick={save} disabled={saving}>
              {saving ? "Saving…" : "Save plan"}
            </button>
          </div>
        </div>
        )}
      </dialog>
    </>
  );
}
