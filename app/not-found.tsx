import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-6 px-4 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="text-lg text-ink-2">Built has just one page. Let&apos;s take you back to it.</p>
      <Link href="/" className="btn-primary w-full">
        Go to Built
      </Link>
    </main>
  );
}
