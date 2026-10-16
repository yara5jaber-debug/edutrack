"use client";

import { useSearchParams } from "next/navigation";

import CourseCurriculum from "@/components/courses/course-curriculum";
import LessonVideoPlayer from "@/components/courses/lesson-video-player";
import { useUserLessons } from "@/hooks/use-user-lessons";

type CourseLessonsProps = {
  courseId: string;
  userId: string;
};

export default function CourseLessons({
  courseId,
  userId,
}: CourseLessonsProps) {
  const searchParams = useSearchParams();

  const {
    data: lessons,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useUserLessons(courseId, userId);

  if (isError) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-border bg-surface p-6"
      >
        <h2 className="font-semibold">Lessons are unavailable</h2>

        <p className="mt-2 text-sm text-muted">
          We could not load the lessons. Please try again.
        </p>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="mt-4 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </section>
    );
  }

  if (isPending) {
    return (
      <div
        role="status"
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]"
      >
        <span className="sr-only">Loading lessons...</span>

        <div
          aria-hidden="true"
          className="aspect-video rounded-2xl bg-border/50 motion-safe:animate-pulse"
        />

        <div
          aria-hidden="true"
          className="h-96 rounded-2xl bg-border/50 motion-safe:animate-pulse"
        />
      </div>
    );
  }

  const allLessons = lessons ?? [];

  if (allLessons.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-border bg-surface p-8">
        <h2 className="font-semibold">Lessons are coming soon</h2>

        <p className="mt-2 text-sm text-muted">
          No lessons are available for this course yet.
        </p>
      </section>
    );
  }

  function isUnlocked(index: number) {
    const lesson = allLessons[index];

    return Boolean(
      lesson &&
        (lesson.completed ||
          index === 0 ||
          allLessons[index - 1]?.completed),
    );
  }

  const requestedIndex = allLessons.findIndex(
    (lesson) => lesson.id === searchParams.get("lesson"),
  );

  const firstIncompleteIndex = allLessons.findIndex(
    (lesson) => !lesson.completed,
  );

  const selectedIndex =
    requestedIndex >= 0 && isUnlocked(requestedIndex)
      ? requestedIndex
      : firstIncompleteIndex >= 0
        ? firstIncompleteIndex
        : 0;

  const selectedLesson = allLessons[selectedIndex];

  if (!selectedLesson) {
    return null;
  }

  function selectLesson(lessonId: string) {
    const index = allLessons.findIndex(
      (lesson) => lesson.id === lessonId,
    );

    if (!isUnlocked(index)) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("tab", "lessons");
    url.searchParams.set("lesson", lessonId);

    if (url.toString() !== window.location.href) {
      window.history.pushState(null, "", url.toString());
    }
  }

  function moveLesson(direction: -1 | 1) {
    const targetIndex = selectedIndex + direction;
    const target = allLessons[targetIndex];

    if (target && isUnlocked(targetIndex)) {
      selectLesson(target.id);
    }
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <LessonVideoPlayer
          key={`${userId}-${selectedLesson.id}-${selectedLesson.videoUrl}`}
          lesson={selectedLesson}
          userId={userId}
          canGoPrevious={isUnlocked(selectedIndex - 1)}
          canGoNext={isUnlocked(selectedIndex + 1)}
          onPrevious={() => moveLesson(-1)}
          onNext={() => moveLesson(1)}
        />
      </div>

      <CourseCurriculum
        lessons={allLessons}
        selectedLessonId={selectedLesson.id}
        onSelect={selectLesson}
      />
    </div>
  );
}