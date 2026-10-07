export default function CoursesListSkeleton() {
  return (
    <div role="status" className="mt-8">
      <span className="sr-only">Loading courses...</span>

      <div
        aria-hidden="true"
        className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-2xl border border-border bg-surface motion-safe:animate-pulse"
          >
            <div className="aspect-video bg-border/60" />

            <div className="space-y-4 p-5">
              <div className="flex gap-2">
                <div className="h-6 w-20 rounded-full bg-border/60" />
                <div className="h-6 w-16 rounded-full bg-border/60" />
              </div>

              <div className="h-6 w-4/5 rounded bg-border/60" />

              <div className="space-y-2">
                <div className="h-4 rounded bg-border/60" />
                <div className="h-4 w-3/4 rounded bg-border/60" />
              </div>

              <div className="flex gap-4 pt-2">
                <div className="h-4 w-20 rounded bg-border/60" />
                <div className="h-4 w-20 rounded bg-border/60" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}