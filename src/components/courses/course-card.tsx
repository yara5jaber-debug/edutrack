import Link from "next/link";
import Image from "next/image";

import type { Course } from "@/types/course";

type CourseCardProps = {
  course: Course;
  isEnrolled: boolean;
};

export default function CourseCard({
  course,
  isEnrolled,
}: CourseCardProps) {
  const courseHref = `/courses/${encodeURIComponent(course.id)}`;

  return (
    <article className="learning-card flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="relative aspect-video bg-background">
        <Image
          src={course.thumbnail}
          alt=""
          fill
          sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />

        {isEnrolled && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-sm">
            Enrolled
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {course.category}
          </span>

          <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted">
            {course.level}
          </span>
        </div>

        <h2 className="mt-4 wrap-break-word text-lg font-semibold leading-7 text-foreground">
          <Link
            href={courseHref}
            className="rounded-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {course.title}
          </Link>
        </h2>

        <p className="mt-3 wrap-break-word text-sm leading-7 text-muted">
          {course.description}
        </p>

        <div className="mt-auto pt-6">
          <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4 text-xs font-medium text-muted">
            <span>
              {course.totalLessons}{" "}
              {course.totalLessons === 1 ? "lesson" : "lessons"}
            </span>

            <span>
              {course.durationHours}{" "}
              {course.durationHours === 1 ? "hour" : "hours"}
            </span>
          </div>

          <Link
            href={courseHref}
            className={`mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              isEnrolled
                ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                : "border border-border bg-surface text-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
            }`}
          >
            <span>
              {isEnrolled ? "Open course" : "View course"}
            </span>

            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 shrink-0"
            >
              <path d="M5 12h14m-6-6 6 6-6 6" />
            </svg>

            <span className="sr-only">: {course.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}