"use client";

import { useEnrollments } from "@/hooks/use-enrollments";
import { useCompleteUserLesson } from "@/hooks/use-user-lessons";
import type { Lesson } from "@/types/lesson";

type CompleteLessonButtonProps = {
  lesson: Lesson;
  userId: string;
};

export default function CompleteLessonButton({
  lesson,
  userId,
}: CompleteLessonButtonProps) {
  const enrollmentsQuery = useEnrollments(userId);

  const completeMutation = useCompleteUserLesson(
    lesson.courseId,
    userId,
  );

  if (enrollmentsQuery.isError) {
    return (
      <div role="alert" className="space-y-2">
        <p className="text-sm text-muted">
          We could not check your enrollment.
        </p>

        <button
          type="button"
          disabled={enrollmentsQuery.isFetching}
          onClick={() => void enrollmentsQuery.refetch()}
          className="rounded-lg border border-border px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {enrollmentsQuery.isFetching
            ? "Checking..."
            : "Try again"}
        </button>
      </div>
    );
  }

  if (enrollmentsQuery.isPending) {
    return (
      <p role="status" className="text-sm text-muted">
        Checking enrollment...
      </p>
    );
  }

  const isEnrolled = enrollmentsQuery.data.some(
    (enrollment) =>
      enrollment.userId === userId &&
      enrollment.courseId === lesson.courseId,
  );

  if (!isEnrolled) {
    return (
      <p className="max-w-sm text-sm leading-6 text-muted">
        Enroll using the button in the course banner to save
        your progress.
      </p>
    );
  }

  function handleComplete() {
    if (lesson.completed || completeMutation.isPending) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("tab", "lessons");
    url.searchParams.set("lesson", lesson.id);

    window.history.replaceState(null, "", url.toString());
    completeMutation.mutate(lesson.id);
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleComplete}
        disabled={lesson.completed || completeMutation.isPending}
        className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed ${
          lesson.completed
            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            : "bg-primary text-primary-foreground enabled:hover:bg-primary-hover disabled:opacity-60"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 shrink-0"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </svg>

        {lesson.completed
          ? "Completed"
          : completeMutation.isPending
            ? "Saving..."
            : "Mark as Completed"}
      </button>

      {completeMutation.isPending && (
        <p role="status" className="text-xs text-muted">
          Saving your progress...
        </p>
      )}

      {completeMutation.isError && (
        <p role="alert" className="max-w-sm text-sm text-red-700 dark:text-red-400">
          We could not save your progress. Please try again.
        </p>
      )}
    </div>
  );
}