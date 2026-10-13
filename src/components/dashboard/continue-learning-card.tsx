import Image from "next/image";
import Link from "next/link";

import type { DashboardCourseProgress } from "@/hooks/use-dashboard";

type ContinueLearningCardProps = {
  item: DashboardCourseProgress | null;
};

export default function ContinueLearningCard({
  item,
}: ContinueLearningCardProps) {
  if (!item || !item.nextLesson) {
    return (
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-6 text-white sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
          Your learning journey
        </p>

        <h2 className="mt-3 text-2xl font-bold">
          Ready for your next course?
        </h2>

        <p className="mt-3 text-sm leading-7 text-white/80">
          Explore the library to find your next learning opportunity.
        </p>

        <Link
          href="/courses"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Explore courses
        </Link>
      </section>
    );
  }

  const lesson = item.nextLesson;
  const courseHref =
    `/courses/${encodeURIComponent(item.course.id)}`;

  const lessonHref =
    `${courseHref}?${new URLSearchParams({
      lesson: lesson.id,
    }).toString()}`;

  return (
    <section
      aria-labelledby="continue-learning-heading"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 p-6 text-white shadow-lg shadow-violet-600/20 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full bg-fuchsia-400/20 blur-3xl"
      />

      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
            Continue learning
          </p>

          <h2
            id="continue-learning-heading"
            className="mt-3 wrap-break-word text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {item.course.title}
          </h2>

          <p className="mt-3 text-sm font-medium leading-6 sm:text-base">
            Up next: Lesson {lesson.order}
            {" · "}
            {lesson.title}
          </p>

          <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-white/70">
            <span>{lesson.module}</span>
            <span aria-hidden="true">•</span>

            <span className="inline-flex items-center gap-1.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className="size-4"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>

              {lesson.duration} min
            </span>
          </p>

          <div className="mt-5">
            <div className="mb-2 flex justify-between gap-3 text-xs">
              <span>
                {item.completedCount} of {item.totalLessons} lessons
              </span>

              <span className="font-semibold">
                {item.progress}%
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Course completion"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={item.progress}
              className="h-2 overflow-hidden rounded-full bg-white/20"
            >
              <div
                style={{ width: `${item.progress}%` }}
                className="h-full rounded-full bg-white"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href={lessonHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-4"
              >
                <path d="M7 4v16l13-8Z" />
              </svg>

              Resume lesson
            </Link>

            <Link
              href={courseHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-medium hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Course overview

              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>

        <Link
          href={lessonHref}
          aria-label={`Resume ${lesson.title}`}
          className="relative mx-auto block aspect-[4/3] w-full max-w-64 overflow-hidden rounded-3xl border-4 border-white/30 bg-slate-900 shadow-xl motion-safe:rotate-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <Image
            src={item.course.thumbnail}
            alt=""
            fill
            sizes="256px"
            className="object-cover"
          />

          <span className="absolute inset-0 flex items-center justify-center bg-black/20">
            <span className="flex size-14 items-center justify-center rounded-full bg-white text-violet-600 shadow-lg">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ml-1 size-7"
              >
                <path d="M7 4v16l13-8Z" />
              </svg>
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}