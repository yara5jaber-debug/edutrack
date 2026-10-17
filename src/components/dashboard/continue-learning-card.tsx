import Image from "next/image";
import Link from "next/link";

import type { DashboardCourseProgress } from "@/hooks/use-dashboard";

type ContinueLearningCardProps = {
  item: DashboardCourseProgress | null;
};

const cardClassName =
  "relative overflow-hidden rounded-3xl bg-[linear-gradient(120deg,#5634ff_0%,#8b20ff_48%,#3831ad_100%)] p-6 text-white shadow-lg shadow-violet-600/20 sm:p-8";

const buttonClassName =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

function PlayIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
    >
      <path d="M7 4v16l13-8Z" />
    </svg>
  );
}

export default function ContinueLearningCard({
  item,
}: ContinueLearningCardProps) {
  if (!item?.nextLesson) {
    return (
      <section className={cardClassName}>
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
          className={`${buttonClassName} mt-6 bg-white text-slate-900 hover:bg-white/90`}
        >
          Explore courses
        </Link>
      </section>
    );
  }

  const lesson = item.nextLesson;
  const courseHref = `/courses/${encodeURIComponent(item.course.id)}`;

  const lessonHref = `${courseHref}?${new URLSearchParams({
    tab: "lessons",
    lesson: lesson.id,
  }).toString()}`;

  return (
    <section
      aria-labelledby="continue-learning-heading"
      className={cardClassName}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgb(255 255 255 / 20%) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
          maskImage:
            "linear-gradient(to right, transparent 30%, black 100%)",
        }}
      />

      <div className="relative grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_200px]">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
            Continue learning
          </p>

          <h2
            id="continue-learning-heading"
            className="mt-2 wrap-break-word text-2xl font-bold tracking-tight sm:text-3xl"
          >
            {item.course.title}
          </h2>

          <p className="mt-2 text-sm font-medium leading-6 sm:text-base">
            Up next: Lesson {lesson.order}
            {" · "}
            {lesson.title}
          </p>

          <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-white/70">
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

          <div className="mt-5 max-w-md">
            <div className="mb-2 flex justify-between gap-3 text-xs">
              <span>
                {item.completedCount} of {item.totalLessons} lessons
              </span>

              <span className="font-semibold">{item.progress}%</span>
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
              className={`${buttonClassName} bg-white text-slate-900 hover:bg-white/90`}
            >
              <PlayIcon />
              Resume lesson
            </Link>

            <Link
              href={`${courseHref}?tab=overview`}
              className={`${buttonClassName} border border-white/20 bg-white/10 hover:bg-white/20`}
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
          className="relative hidden aspect-[4/3] w-full overflow-hidden rounded-3xl border-4 border-white/30 bg-slate-900 shadow-xl motion-safe:rotate-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:block"
        >
          <Image
            src={item.course.thumbnail}
            alt=""
            fill
            sizes="200px"
            className="object-cover"
          />

          <span className="absolute inset-0 flex items-center justify-center bg-black/20">
            <span className="flex size-14 items-center justify-center rounded-full bg-white text-violet-600 shadow-lg">
              <PlayIcon />
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}