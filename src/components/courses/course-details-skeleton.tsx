export default function CourseDetailsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading course details...</span>

      <div
        aria-hidden="true"
        className="space-y-6 motion-safe:animate-pulse"
      >
        <div className="h-5 w-36 rounded bg-border/60" />

        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="aspect-video max-h-96 bg-border/60" />

          <div className="space-y-5 p-6 sm:p-8">
            <div className="flex gap-2">
              <div className="h-6 w-24 rounded-full bg-border/60" />
              <div className="h-6 w-20 rounded-full bg-border/60" />
            </div>

            <div className="h-9 w-3/4 rounded bg-border/60" />

            <div className="space-y-3">
              <div className="h-4 rounded bg-border/60" />
              <div className="h-4 w-5/6 rounded bg-border/60" />
            </div>

            <div className="flex gap-5">
              <div className="h-4 w-24 rounded bg-border/60" />
              <div className="h-4 w-20 rounded bg-border/60" />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="h-6 w-40 rounded bg-border/60" />
          <div className="h-4 rounded bg-border/60" />
          <div className="h-4 w-4/5 rounded bg-border/60" />
          <div className="h-4 w-2/3 rounded bg-border/60" />
        </div>
      </div>
    </div>
  );
}