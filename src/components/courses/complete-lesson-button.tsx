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
      <div role="alert" className="space-y-3">
        <p className="text-sm text-red-700">
          We could not check your enrollment.
        </p>

        <button
          type="button"
          disabled={enrollmentsQuery.isFetching}
          onClick={() => void enrollmentsQuery.refetch()}
          className="min-h-11 rounded-xl border border-border px-4 py-3 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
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
      <p className="rounded-xl border border-border bg-background p-4 text-sm leading-7 text-muted">
        Enroll using the button at the top of this page to save
        your lesson progress.
      </p>
    );
  }

  function handleComplete() {
    if (lesson.completed || completeMutation.isPending) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("lesson", lesson.id);

    window.history.replaceState(null, "", url.toString());

    completeMutation.mutate(lesson.id);
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={handleComplete}
        disabled={lesson.completed || completeMutation.isPending}
        className="min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {lesson.completed
          ? "Lesson completed"
          : completeMutation.isPending
            ? "Saving..."
            : "Mark as completed"}
      </button>

      {completeMutation.isPending && (
        <p role="status" className="text-sm text-muted">
          Saving your progress...
        </p>
      )}

      {lesson.completed && (
        <p role="status" className="text-sm text-emerald-700">
          This lesson is completed on your account.
        </p>
      )}

      {completeMutation.isError && (
        <p role="alert" className="text-sm text-red-700">
          We could not save your progress. Please try again.
        </p>
      )}
    </div>
  );
}