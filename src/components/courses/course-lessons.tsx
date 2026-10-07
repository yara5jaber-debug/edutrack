"use client";

import { useSearchParams } from "next/navigation";

import CourseProgress from "@/components/courses/course-progress";
import LessonVideoPlayer from "@/components/courses/lesson-video-player";
import { useLessons } from "@/hooks/use-lessons";

type CourseLessonsProps = {
  courseId: string;
};

export default function CourseLessons({
  courseId,
}: CourseLessonsProps) {
  const searchParams = useSearchParams();

  const {
    data: lessons,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useLessons(courseId);

  if (isPending) {
    return (
      <p role="status" className="text-sm text-muted">
        Loading lessons...
      </p>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <p className="text-sm text-red-700">
          We could not load the lessons. Please try again.
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (!lessons || lessons.length === 0) {
    return (
      <p className="text-sm text-muted">
        No lessons are available for this course yet.
      </p>
    );
  }

  const requestedLessonId = searchParams.get("lesson");

  const selectedLesson =
    lessons.find((lesson) => lesson.id === requestedLessonId) ??
    lessons.find((lesson) => !lesson.completed) ??
    lessons[0];

  if (!selectedLesson) {
    return null;
  }

  const selectedIndex = lessons.findIndex(
    (lesson) => lesson.id === selectedLesson.id,
  );

  const previousLesson = lessons[selectedIndex - 1];
  const nextLesson = lessons[selectedIndex + 1];

  const modules = [
    ...new Set(lessons.map((lesson) => lesson.module)),
  ];

  const completedCount = lessons.filter(
    (lesson) => lesson.completed,
  ).length;

  const navigationButtonClassName =
    "rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40";

  function selectLesson(lessonId: string) {
    if (lessonId === selectedLesson?.id) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("lesson", lessonId);

    window.history.pushState(null, "", url.toString());
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="xl:col-span-2">
        <CourseProgress
          completedCount={completedCount}
          totalLessons={lessons.length}
        />
      </div>

      <div className="min-w-0 space-y-4">
        <LessonVideoPlayer
          key={`${selectedLesson.id}-${selectedLesson.videoUrl}`}
          lesson={selectedLesson}
        />

        <nav
          aria-label="Lesson navigation"
          className="flex items-center justify-between gap-4"
        >
          <button
            type="button"
            disabled={!previousLesson}
            onClick={() => {
              if (previousLesson) {
                selectLesson(previousLesson.id);
              }
            }}
            className={navigationButtonClassName}
          >
            ← Previous lesson
          </button>

          <button
            type="button"
            disabled={!nextLesson}
            onClick={() => {
              if (nextLesson) {
                selectLesson(nextLesson.id);
              }
            }}
            className={navigationButtonClassName}
          >
            Next lesson →
          </button>
        </nav>
      </div>

      <section
        aria-labelledby="curriculum-heading"
        className="min-w-0 rounded-2xl border border-border bg-surface p-5"
      >
        <h2
          id="curriculum-heading"
          className="text-xl font-semibold text-foreground"
        >
          Course curriculum
        </h2>

        <p className="mt-2 text-sm text-muted">
          {completedCount} of {lessons.length} lessons completed
        </p>

        <div className="mt-6 space-y-6">
          {modules.map((moduleName) => (
            <section key={moduleName}>
              <h3 className="text-sm font-semibold text-foreground">
                {moduleName}
              </h3>

              <ol className="mt-3 space-y-2">
                {lessons
                  .filter(
                    (lesson) => lesson.module === moduleName,
                  )
                  .map((lesson) => {
                    const isSelected =
                      lesson.id === selectedLesson.id;

                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => selectLesson(lesson.id)}
                          aria-pressed={isSelected}
                          className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                            isSelected
                              ? "border-primary bg-primary/10"
                              : "border-border hover:bg-background"
                          }`}
                        >
                          <span className="min-w-0 text-sm font-medium leading-6 text-foreground">
                            {lesson.order}. {lesson.title}
                          </span>

                          <span
                            className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${
                              lesson.completed
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-background text-muted"
                            }`}
                          >
                            {lesson.completed ? "Done" : "Todo"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
              </ol>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}