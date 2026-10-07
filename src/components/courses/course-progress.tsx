type CourseProgressProps = {
  completedCount: number;
  totalLessons: number;
};

export default function CourseProgress({
  completedCount,
  totalLessons,
}: CourseProgressProps) {
  const percentage =
    totalLessons > 0
      ? Math.round((completedCount / totalLessons) * 100)
      : 0;

  return (
    <section
      aria-labelledby="course-progress-heading"
      className="rounded-2xl border border-border bg-surface p-5"
    >
      <div className="flex items-center justify-between gap-4">
        <h2
          id="course-progress-heading"
          className="font-semibold text-foreground"
        >
          Your progress
        </h2>

        <span className="text-sm font-semibold text-primary">
          {percentage}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-labelledby="course-progress-heading"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        aria-valuetext={`${completedCount} of ${totalLessons} lessons completed`}
        className="mt-4 h-2 overflow-hidden rounded-full bg-background"
      >
        <div
          style={{ width: `${percentage}%` }}
          className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
        />
      </div>

      <p className="mt-3 text-sm text-muted">
        {completedCount} of {totalLessons} lessons completed
      </p>

      {totalLessons > 0 && completedCount === totalLessons && (
        <p role="status" className="mt-3 text-sm font-medium text-emerald-700">
          You have completed all lessons in this course!
        </p>
      )}
    </section>
  );
}