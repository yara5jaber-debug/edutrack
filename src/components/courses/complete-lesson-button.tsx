"use client";

import { useCompleteLesson } from "@/hooks/use-complete-lesson";
import type { Lesson } from "@/types/lesson";

type CompleteLessonButtonProps = {
  lesson: Lesson;
};

export default function CompleteLessonButton({
  lesson,
}: CompleteLessonButtonProps) {
  const {
    mutate,
    isPending,
    isError,
  } = useCompleteLesson(lesson.courseId);

  function handleComplete() {
    if (lesson.completed || isPending) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("lesson", lesson.id);

    window.history.replaceState(null, "", url.toString());

    mutate(lesson.id);
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={handleComplete}
        disabled={lesson.completed || isPending}
        className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        {lesson.completed
          ? "Lesson completed"
          : isPending
            ? "Saving..."
            : "Mark as completed"}
      </button>

      {isPending && (
        <p role="status" className="mt-3 text-sm text-muted">
          Saving your progress...
        </p>
      )}

      {isError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          We could not save your progress. Please try again.
        </p>
      )}
    </div>
  );
}