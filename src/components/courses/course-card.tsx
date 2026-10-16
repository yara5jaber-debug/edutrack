"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import type { Course } from "@/types/course";

export type CourseInstructor = {
  id: string;
  name: string;
  avatar: string;
};

type CourseCardProps = {
  course: Course;
  isEnrolled: boolean;
  instructor?: CourseInstructor;
  completedCount?: number;
};

function getLevelClassName(level: string) {
  switch (level.toLowerCase()) {
    case "beginner":
      return "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";

    case "intermediate":
      return "border-orange-500/25 bg-orange-500/10 text-orange-700 dark:text-orange-300";

    case "advanced":
      return "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300";

    default:
      return "border-border bg-background text-muted";
  }
}

export default function CourseCard({
  course,
  isEnrolled,
  instructor,
  completedCount = 0,
}: CourseCardProps) {
  const [failedAvatar, setFailedAvatar] = useState<string | null>(
    null,
  );

  const courseHref = `/courses/${encodeURIComponent(course.id)}`;
  const totalLessons = course.totalLessons;

  const completed = isEnrolled
    ? Math.min(totalLessons, Math.max(0, completedCount))
    : 0;

  const progress =
    totalLessons > 0
      ? Math.round((completed / totalLessons) * 100)
      : 0;

  const isCompleted =
    isEnrolled && totalLessons > 0 && completed === totalLessons;

  const instructorName = instructor?.name ?? "Instructor";

  const initials =
    instructorName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "I";

  const avatar = instructor?.avatar ?? "";

  const showAvatar =
    avatar !== failedAvatar &&
    (/^https?:\/\//i.test(avatar) ||
      (avatar.startsWith("/") && !avatar.startsWith("//")));

  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md">
      <Link
        href={courseHref}
        aria-label={`Open ${course.title}`}
        className="relative block aspect-video overflow-hidden bg-background focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
      >
        <Image
          src={course.thumbnail}
          alt=""
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />

        {isCompleted && (
          <span className="absolute right-3 top-3 rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
            Completed
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 text-xs font-semibold uppercase text-primary">
            {course.category}
          </span>

          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-xs capitalize leading-none ${getLevelClassName(course.level)}`}
          >
            {course.level}
          </span>
        </div>

        <h2 className="mt-2 text-base font-semibold leading-6 text-foreground">
          <Link
            href={courseHref}
            className="rounded-sm hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {course.title}
          </Link>
        </h2>

        <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">
          {course.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="relative flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-[9px] font-semibold text-primary">
              {showAvatar ? (
                <Image
                  src={avatar}
                  alt=""
                  fill
                  unoptimized
                  sizes="24px"
                  onError={() => setFailedAvatar(avatar)}
                  className="object-cover"
                />
              ) : (
                initials
              )}
            </span>

            <span className="truncate text-sm text-foreground">
              {instructorName}
            </span>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-3.5"
            >
              <circle cx="12" cy="12" r="9" />
              <path
                d="m10 8 6 4-6 4V8Z"
                strokeLinejoin="round"
              />
            </svg>

            {totalLessons} lessons
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="text-muted">
              {isCompleted
                ? "Completed"
                : `${completed} of ${totalLessons} completed`}
            </span>

            <span className="font-semibold text-foreground">
              {progress}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={`${course.title} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="h-1.5 overflow-hidden rounded-full bg-background"
          >
            <div
              style={{ width: `${progress}%` }}
              className={`h-full rounded-full ${
                isCompleted
                  ? "bg-emerald-700"
                  : "bg-linear-to-r from-indigo-600 to-violet-600"
              }`}
            />
          </div>
        </div>
      </div>
    </article>
  );
}