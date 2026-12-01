"use client";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <section className="py-16">
      <h1 className="font-display text-3xl font-extrabold">This page could not be read</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">{error.message}</p>
      <button type="button" onClick={reset} className="mt-4 rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">
        Try again
      </button>
    </section>
  );
}
