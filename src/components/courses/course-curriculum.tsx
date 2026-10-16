"use client";

import type { Lesson } from "@/types/lesson";

type CourseCurriculumProps = {
  lessons: Lesson[];
  selectedLessonId: string;
  onSelect: (lessonId: string) => void;
};

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (hours === 0) {
    return `${remaining} min`;
  }

  return remaining > 0
    ? `${hours}h ${remaining}m`
    : `${hours}h`;
}

export default function CourseCurriculum({
  lessons,
  selectedLessonId,
  onSelect,
}: CourseCurriculumProps) {
  const modules = [
    ...new Set(lessons.map((lesson) => lesson.module)),
  ];

  return (
    <section
      aria-label="Course curriculum"
      className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6"
    >
      <div className="space-y-5 xl:max-h-[650px] xl:overflow-y-auto">
        {modules.map((moduleName, moduleIndex) => {
          const moduleLessons = lessons.filter(
            (lesson) => lesson.module === moduleName,
          );

          const completedCount = moduleLessons.filter(
            (lesson) => lesson.completed,
          ).length;

          const duration = moduleLessons.reduce(
            (total, lesson) => total + lesson.duration,
            0,
          );

          return (
            <details key={moduleName} open className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary">
                  {moduleIndex + 1}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-5 text-foreground">
                    {moduleName}
                  </span>

                  <span className="mt-1 block text-xs leading-5 text-muted">
                    {completedCount}/{moduleLessons.length} lessons
                    {" · "}
                    {formatDuration(duration)}
                  </span>
                </span>

                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 shrink-0 text-muted transition-transform group-open:rotate-180"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>

              <ol className="mt-3 space-y-1">
                {moduleLessons.map((lesson) => {
                  const index = lessons.findIndex(
                    (item) => item.id === lesson.id,
                  );

                  const previousLesson = lessons[index - 1];

                  const isLocked =
                    !lesson.completed &&
                    Boolean(previousLesson && !previousLesson.completed);

                  const isSelected =
                    lesson.id === selectedLessonId;

                  return (
                    <li key={lesson.id}>
                      <button
                        type="button"
                        disabled={isLocked}
                        aria-pressed={isSelected}
                        aria-label={`${lesson.title}${
                          isLocked
                            ? ". Complete the previous lesson to unlock"
                            : lesson.completed
                              ? ". Completed"
                              : ""
                        }`}
                        onClick={() => onSelect(lesson.id)}
                        className={`flex min-h-16 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed ${
                          isSelected
                            ? "border-primary/30 bg-primary/10"
                            : "border-transparent enabled:hover:bg-background"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="w-4 shrink-0 text-center text-xs text-muted"
                        >
                          {lesson.order}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span
                            className={`block text-sm leading-5 ${
                              isSelected
                                ? "font-semibold text-primary"
                                : isLocked
                                  ? "text-muted"
                                  : "font-medium text-foreground"
                            }`}
                          >
                            {lesson.title}
                          </span>

                          <span className="mt-1 block text-xs text-muted">
                            {lesson.duration} min
                          </span>
                        </span>

                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={`size-4 shrink-0 ${
                            lesson.completed
                              ? "text-emerald-600 dark:text-emerald-400"
                              : isSelected
                                ? "text-primary"
                                : "text-muted/60"
                          }`}
                        >
                          {lesson.completed ? (
                            <>
                              <circle cx="12" cy="12" r="9" />
                              <path d="m8 12 3 3 5-6" />
                            </>
                          ) : isLocked ? (
                            <>
                              <rect
                                x="4"
                                y="10"
                                width="16"
                                height="11"
                                rx="2"
                              />
                              <path d="M8 10V6a4 4 0 0 1 8 0v4" />
                            </>
                          ) : (
                            <>
                              <circle cx="12" cy="12" r="9" />
                              <path d="m10 8 6 4-6 4V8Z" />
                            </>
                          )}
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </details>
          );
        })}
      </div>
    </section>
  );
}