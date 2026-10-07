"use client";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ reset }: ErrorPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <section
        aria-labelledby="error-heading"
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center"
      >
        <p className="text-sm font-semibold text-primary">
          EduTrack
        </p>

        <h1
          id="error-heading"
          className="mt-4 text-2xl font-semibold text-foreground"
        >
          Something went wrong
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted">
          We could not load this page. Please try again.
        </p>

        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Try again
        </button>
      </section>
    </div>
  );
}