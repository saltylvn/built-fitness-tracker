"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const ERRORS: Record<string, string> = {
  user_cap_reached: "Built is full right now. Please ask the person who invited you.",
};

export default function SignIn({ error }: { error?: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const message = error ? (ERRORS[error] ?? "Sign-in didn't work. Please try again.") : null;

  async function signIn() {
    setBusy(true);
    setFailed(false);
    const { error: signInError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: "/",
      errorCallbackURL: "/",
    });
    if (signInError) {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[80dvh] flex-col justify-center gap-8 text-center">
      <div className="space-y-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- tiny local SVG, no optimization needed */}
        <img src="/icon.svg" alt="" width={96} height={96} className="mx-auto" />
        <h1 className="text-5xl font-semibold tracking-tight">Built</h1>
        <p className="text-xl text-ink-2">Your weekly workouts, simply.</p>
      </div>
      <button type="button" className="btn-primary w-full" onClick={signIn} disabled={busy}>
        {busy ? "Opening Google…" : "Sign in with Google"}
      </button>
      {(message || failed) && (
        <p role="alert" className="font-medium text-danger">{message ?? "Sign-in didn't work. Please try again."}</p>
      )}
    </div>
  );
}
