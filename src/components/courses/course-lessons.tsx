"use client";

import { useSearchParams } from "next/navigation";

import CourseProgress from "@/components/courses/course-progress";
import LessonVideoPlayer from "@/components/courses/lesson-video-player";
import { useUserLessons } from "@/hooks/use-user-lessons";

type CourseLessonsProps = {
  courseId: string;
  userId: string;
};

const navigationButtonClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition-colors enabled:hover:border-primary/40 enabled:hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40";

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
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <p className="text-sm leading-6 text-red-700">
          We could not load the lessons. Please try again.
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="mt-4 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (isPending) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-border bg-surface p-6"
      >
        <span className="sr-only">Loading lessons...</span>

        <div
          aria-hidden="true"
          className="space-y-4 motion-safe:animate-pulse"
        >
          <div className="h-5 w-40 rounded bg-border/60" />
          <div className="h-3 rounded-full bg-border/60" />
          <div className="aspect-video rounded-xl bg-border/40" />
        </div>
      </div>
    );
  }

  if (!lessons || lessons.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-surface p-8">
        <h3 className="font-semibold text-foreground">
          Lessons are coming soon
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted">
          No lessons are available for this course yet.
        </p>
      </div>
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

  function selectLesson(lessonId: string) {
    if (lessonId === selectedLesson?.id) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("lesson", lessonId);

    window.history.pushState(null, "", url.toString());
  }

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="course-progress-heading"
        className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
      >
        <h3
          id="course-progress-heading"
          className="mb-4 text-sm font-semibold text-foreground"
        >
          Your course progress
        </h3>

        <CourseProgress
          completedCount={completedCount}
          totalLessons={lessons.length}
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-4">
          <LessonVideoPlayer
            key={`${userId}-${selectedLesson.id}-${selectedLesson.videoUrl}`}
            lesson={selectedLesson}
            userId={userId}
          />

          <nav
            aria-label="Lesson navigation"
            className="flex flex-wrap items-center justify-between gap-3"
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
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>

              Previous lesson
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
              Next lesson

              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          </nav>
        </div>

        <section
          aria-labelledby="curriculum-heading"
          className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface"
        >
          <div className="border-b border-border p-5">
            <h3
              id="curriculum-heading"
              className="text-lg font-semibold text-foreground"
            >
              Course curriculum
            </h3>

            <p className="mt-2 text-sm text-muted">
              {lessons.length} lessons across {modules.length}{" "}
              {modules.length === 1 ? "module" : "modules"}
            </p>
          </div>

          <div className="space-y-6 p-5 xl:max-h-[650px] xl:overflow-y-auto">
            {modules.map((moduleName) => {
              const moduleLessons = lessons.filter(
                (lesson) => lesson.module === moduleName,
              );

              const completedModuleLessons = moduleLessons.filter(
                (lesson) => lesson.completed,
              ).length;

              return (
                <section key={moduleName}>
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="min-w-0 wrap-break-word text-sm font-semibold leading-6 text-foreground">
                      {moduleName}
                    </h4>

                    <span className="shrink-0 text-xs leading-6 text-muted">
                      {completedModuleLessons}/{moduleLessons.length}
                    </span>
                  </div>

                  <ol className="mt-3 space-y-2">
                    {moduleLessons.map((lesson) => {
                      const isSelected =
                        lesson.id === selectedLesson.id;

                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() => selectLesson(lesson.id)}
                            aria-pressed={isSelected}
                            className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                              isSelected
                                ? "border-primary/40 bg-primary/10"
                                : "border-border hover:border-primary/20 hover:bg-background"
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                                lesson.completed
                                  ? "bg-emerald-50 text-emerald-700"
                                  : isSelected
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-background text-muted"
                              }`}
                            >
                              {lesson.completed ? (
                                <svg
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="size-4"
                                >
                                  <path d="m5 12 4 4L19 6" />
                                </svg>
                              ) : (
                                lesson.order
                              )}
                            </span>

                            <span className="min-w-0 flex-1">
                              <span className="block wrap-break-word text-sm font-medium leading-6 text-foreground">
                                {lesson.title}
                              </span>

                              <span className="mt-1 block text-xs leading-5 text-muted">
                                {lesson.duration} min
                                {lesson.completed
                                  ? " · Completed"
                                  : " · Not completed"}
                              </span>

                              {isSelected && (
                                <span className="mt-1 block text-xs font-semibold leading-5 text-primary">
                                  Selected lesson
                                </span>
                              )}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </section>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}