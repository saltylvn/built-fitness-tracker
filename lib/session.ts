import "server-only";
import { cookies, headers } from "next/headers";
import { auth } from "./auth";
import { hourIn } from "./greeting";
import { safeTimeZone, todayIn } from "./week";

export const TZ_COOKIE = "tz";

/** The signed-in user's id, or null. */
export async function currentUserId(): Promise<string | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session?.user.id ?? null;
}

/** Today in the user's time zone (from the cookie their browser sets). */
export async function currentToday(): Promise<string> {
  const tz = (await cookies()).get(TZ_COOKIE)?.value;
  return todayIn(safeTimeZone(tz));
}

/** The signed-in user's id and name, or null. */
export async function currentUser(): Promise<{ id: string; name: string } | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session ? { id: session.user.id, name: session.user.name } : null;
}

/** The hour (0-23) right now in the user's time zone. */
export async function currentHour(): Promise<number> {
  const tz = (await cookies()).get(TZ_COOKIE)?.value;
  return hourIn(safeTimeZone(tz));
}
