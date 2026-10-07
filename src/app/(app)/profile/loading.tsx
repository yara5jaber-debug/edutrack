export default function ProfileLoading() {
  return (
    <div role="status" className="space-y-8">
      <span className="sr-only">
        Loading your profile...
      </span>

      <div
        aria-hidden="true"
        className="space-y-8 motion-safe:animate-pulse"
      >
        <div className="space-y-3">
          <div className="h-9 w-44 rounded-lg bg-border" />
          <div className="h-4 w-64 max-w-full rounded bg-border" />
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <div className="rounded-2xl border border-border bg-surface p-6">
            <div className="mx-auto size-24 rounded-full bg-border" />

            <div className="mx-auto mt-5 h-6 w-36 rounded bg-border" />

            <div className="mx-auto mt-3 h-4 w-44 rounded bg-border" />
          </div>

          <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <div className="h-6 w-40 rounded bg-border" />

            <div className="h-12 rounded-lg bg-border" />
            <div className="h-12 rounded-lg bg-border" />
            <div className="h-12 rounded-lg bg-border" />
          </div>
        </div>
      </div>
    </div>
  );
}