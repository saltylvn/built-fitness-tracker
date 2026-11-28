"use client";

// Shown when the page fails to load (for example, the connection dropped).
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-6 px-4 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="text-lg text-ink-2">Nothing was lost. Check your internet connection, then try again.</p>
      <button type="button" className="btn-primary w-full" onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
