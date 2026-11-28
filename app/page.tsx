import { Suspense } from "react";
import SignIn from "@/components/SignIn";
import SignOutButton from "@/components/SignOutButton";
import TimeZoneSync from "@/components/TimeZoneSync";
import TodayCard from "@/components/TodayCard";
import WeekCard from "@/components/WeekCard";
import PlanEditor from "@/components/PlanEditor";
import PriorityLifts from "@/components/PriorityLifts";
import { currentToday, currentUserId } from "@/lib/session";
import { loadTracker, todaysPlan } from "@/lib/tracker";

// The whole app is this one page.
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-16 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <Suspense fallback={<Loading />}>
        <Dashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function Loading() {
  return (
    <div className="space-y-4" aria-busy="true">
      <h1 className="text-3xl font-semibold tracking-tight">Built</h1>
      <p className="text-ink-3">Loading…</p>
    </div>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const userId = await currentUserId();
  if (!userId) {
    const { error } = await searchParams;
    return <SignIn error={typeof error === "string" ? error : undefined} />;
  }

  const data = await loadTracker(userId, await currentToday());
  const today = todaysPlan(data);

  return (
    <div className="space-y-5">
      <TimeZoneSync />
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-3 text-3xl font-semibold tracking-tight">
          {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG */}
          <img src="/icon.svg" alt="" width={40} height={40} />
          Built
        </h1>
        <SignOutButton />
      </header>
      <PriorityLifts lifts={data.plan.priorityLifts} bests={data.priorityBests} />
      <WeekCard plan={data.plan} progress={data.progress} today={data.today} />
      <PlanEditor plan={data.plan} />
      <TodayCard
        key={data.today}
        today={data.today}
        day={today}
        log={data.todayLog}
        lastWeights={data.lastWeights}
        lastReps={data.lastReps}
        cardioDone={data.cardioDoneToday}
      />
    </div>
  );
}
