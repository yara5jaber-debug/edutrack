export default function CoursesListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading courses"
      className="mt-8"
    >
      <span className="sr-only">Loading courses...</span>

      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="h-16 rounded-2xl border border-border bg-surface" />

        <div className="mb-5 mt-8 h-5 w-40 rounded bg-border" />

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <div className="aspect-video bg-border" />

              <div className="space-y-4 p-5">
                <div className="flex justify-between gap-3">
                  <div className="h-3 w-24 rounded bg-border" />
                  <div className="h-4 w-16 rounded-full bg-border" />
                </div>

                <div className="h-5 w-4/5 rounded bg-border" />

                <div className="space-y-2">
                  <div className="h-3 w-full rounded bg-border" />
                  <div className="h-3 w-3/4 rounded bg-border" />
                </div>

                <div className="flex items-center gap-2">
                  <div className="size-6 rounded-full bg-border" />
                  <div className="h-3 w-24 rounded bg-border" />
                </div>

                <div className="pt-2">
                  <div className="mb-2 h-3 w-2/3 rounded bg-border" />
                  <div className="h-1.5 rounded-full bg-border" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}