import { Suspense } from "react";
import SignIn from "@/components/SignIn";
import SignOutButton from "@/components/SignOutButton";
import TimeZoneSync from "@/components/TimeZoneSync";
import TodayCard from "@/components/TodayCard";
import WeekCard from "@/components/WeekCard";
import PlanEditor from "@/components/PlanEditor";
import { greeting } from "@/lib/greeting";
import { currentHour, currentToday, currentUser } from "@/lib/session";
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
  const user = await currentUser();
  if (!user) {
    const { error } = await searchParams;
    return <SignIn error={typeof error === "string" ? error : undefined} />;
  }

  const [data, hour] = await Promise.all([loadTracker(user.id, await currentToday()), currentHour()]);
  const today = todaysPlan(data);

  return (
    <div className="space-y-5">
      <TimeZoneSync />
      <header className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG */}
        <img src="/icon.svg" alt="" width={52} height={52} />
        <div>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">Built</h1>
          <p className="text-lg text-ink-2">{greeting(hour, user.name)}</p>
        </div>
      </header>
      <WeekCard plan={data.plan} progress={data.progress} today={data.today} />
      <PlanEditor plan={data.plan} />
      <TodayCard
        key={data.today}
        today={data.today}
        day={today}
        log={data.todayLog}
        lastWeights={data.lastWeights}
        priorityLifts={data.plan.priorityLifts}
        priorityBests={data.priorityBests}
        cardioDone={data.cardioDoneToday}
      />
      {/* Sign out sits at the very bottom, out of the way of everyday taps. */}
      <footer className="flex justify-center pt-4">
        <SignOutButton />
      </footer>
    </div>
  );
}
