import type { Plan } from "@/lib/schemas";
import { WEEKDAYS, type WeekProgress } from "@/lib/week";

function GoalLine({ label, done, goal }: { label: string; done: number; goal: number }) {
  const reached = goal > 0 && done >= goal;
  const percent = goal > 0 ? Math.min(100, Math.round((done / goal) * 100)) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-medium">{label}</span>
        <span className={reached ? "font-semibold text-done" : "text-ink-2"}>
          {done} of {goal} days{reached ? " ✓" : ""}
        </span>
      </div>
      <div
        className="mt-1.5 h-3 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-label={`${label}: ${done} of ${goal} days`}
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={done}
      >
        <div className={`h-full rounded-full ${reached ? "bg-done" : "bg-accent"}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function WeekCard({ plan, progress, today }: { plan: Plan; progress: WeekProgress; today: string }) {
  return (
    <section className="card space-y-4" aria-labelledby="week-title">
      <h2 id="week-title" className="text-xl font-semibold">This week</h2>
      <GoalLine label="Workouts" done={progress.workoutDaysDone} goal={plan.goals.workoutDays} />
      <GoalLine label="Cardio" done={progress.cardioDaysDone} goal={plan.goals.cardioDays} />

      <ol className="grid grid-cols-7 gap-1 pt-1">
        {progress.days.map((day, i) => {
          const planned = plan.days[i];
          const isToday = day.date === today;
          const kind = [planned.lift && "Lift", planned.cardio && "Cardio"].filter(Boolean).join(" + ") || "Rest";
          return (
            <li
              key={day.date}
              aria-label={`${WEEKDAYS[i].name}: ${kind}${day.workout ? ", done" : ""}${isToday ? ", today" : ""}`}
              className={`flex flex-col items-center gap-1 rounded-lg py-2 ${isToday ? "bg-surface-2 ring-2 ring-accent-ink" : ""}`}
            >
              <span className="text-sm font-semibold text-ink-2">{WEEKDAYS[i].short}</span>
              <span
                aria-hidden
                className={`flex h-8 w-8 items-center justify-center rounded-full text-base font-bold ${
                  day.workout ? "bg-done text-on-done" : "border border-line-strong text-ink-3"
                }`}
              >
                {day.workout ? "✓" : ""}
              </span>
              <span aria-hidden className="text-[0.72rem] font-semibold text-ink-2">
                {planned.lift && planned.cardio ? "Both" : planned.lift ? "Lift" : planned.cardio ? "Cardio" : "Rest"}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
