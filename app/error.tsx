"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="pt-container grid justify-items-center py-24 text-center">
      <p className="pt-eyebrow">Something went wrong</p>
      <h1 className="display-lg mt-3 mb-4">We couldn&rsquo;t load this page</h1>
      <p className="mb-8 max-w-[48ch] text-ink-muted">
        If this is a fresh deploy, check that every environment variable in the README is set.
      </p>
      <button className="pt-btn pt-btn--primary" onClick={reset}>Try again</button>
    </main>
  );
}
