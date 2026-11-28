import "server-only";
import { cookies, headers } from "next/headers";
import { auth } from "./auth";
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
