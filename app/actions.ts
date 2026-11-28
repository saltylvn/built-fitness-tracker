"use server";

import { refresh } from "next/cache";
import { CardioLogSchema, ExerciseLogSchema, PlanSchema } from "@/lib/schemas";
import { currentToday, currentUserId } from "@/lib/session";
import { isPlannedExercise, logCardio, logExercise, savePlan } from "@/lib/tracker";
import { isoWeekday } from "@/lib/week";

export type ActionResult = { ok: true } | { ok: false; error: string };

const NOT_SIGNED_IN: ActionResult = { ok: false, error: "Please sign in again." };
const SAVE_FAILED: ActionResult = { ok: false, error: "That didn't save. Please try again." };

function firstIssue(error: { issues: { message: string }[] }): ActionResult {
  return { ok: false, error: error.issues[0]?.message ?? "Please check your entries." };
}

export async function savePlanAction(input: unknown): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return NOT_SIGNED_IN;
  const parsed = PlanSchema.safeParse(input);
  if (!parsed.success) return firstIssue(parsed.error);
  try {
    await savePlan(userId, parsed.data);
  } catch (error) {
    console.error("savePlan failed", { userId, error });
    return SAVE_FAILED;
  }
  refresh();
  return { ok: true };
}

// Logging is always for today, worked out on the server, so a stale page can't log a wrong day.
export async function logExerciseAction(input: { name: string; weight: number | null; reps: number | null; done: boolean }): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return NOT_SIGNED_IN;
  const parsed = ExerciseLogSchema.safeParse({ ...input, date: await currentToday() });
  if (!parsed.success) return firstIssue(parsed.error);
  try {
    // Only exercises on today's plan can be logged, so the log can't be filled with made-up rows.
    if (!(await isPlannedExercise(userId, isoWeekday(parsed.data.date), parsed.data.name))) {
      return { ok: false, error: "That exercise isn't on today's plan." };
    }
    await logExercise(userId, parsed.data);
  } catch (error) {
    console.error("logExercise failed", { userId, error });
    return SAVE_FAILED;
  }
  refresh();
  return { ok: true };
}

export async function logCardioAction(input: { done: boolean }): Promise<ActionResult> {
  const userId = await currentUserId();
  if (!userId) return NOT_SIGNED_IN;
  const parsed = CardioLogSchema.safeParse({ ...input, date: await currentToday() });
  if (!parsed.success) return firstIssue(parsed.error);
  try {
    await logCardio(userId, parsed.data);
  } catch (error) {
    console.error("logCardio failed", { userId, error });
    return SAVE_FAILED;
  }
  refresh();
  return { ok: true };
}
