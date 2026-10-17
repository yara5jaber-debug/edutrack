"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";

import type { Course } from "@/types/course";

export type CourseInstructor = {
  id: string;
  name: string;
  avatar: string;
  title?: string;
  bio?: string;
};

type CourseHeroProps = {
  course: Course;
  instructor?: CourseInstructor;
  totalLessons: number;
  children: ReactNode;
};

export default function CourseHero({
  course,
  instructor,
  totalLessons,
  children,
}: CourseHeroProps) {
  const [failedAvatar, setFailedAvatar] = useState<string | null>(
    null,
  );

  const avatar = instructor?.avatar ?? "";

  const showAvatar =
    Boolean(avatar) &&
    failedAvatar !== avatar &&
    (/^https?:\/\//i.test(avatar) ||
      (avatar.startsWith("/") && !avatar.startsWith("//")));

  const initials =
    instructor?.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "I";

  return (
    <section
      aria-labelledby="course-title"
      className="relative overflow-hidden rounded-3xl bg-[#050919] text-white shadow-lg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.28),transparent_55%)]"
      />

      <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:min-h-[324px] lg:grid-cols-[minmax(0,1fr)_216px]">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-200">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/5 bg-white/10 px-3 py-1">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className="size-3.5"
              >
                <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
              </svg>

              {course.category}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/5 bg-white/10 px-3 py-1 capitalize">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className="size-3.5"
              >
                <path d="M4 19v-3M9 19v-7M14 19V8M19 19V4" />
              </svg>

              {course.level}
            </span>
          </div>

          <h1
            id="course-title"
            className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl"
          >
            {course.title}
          </h1>

          <p className="mt-3 text-base leading-7 text-slate-300">
            {course.description}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4 text-sm text-slate-300">
            <div className="flex items-center gap-2.5">
              <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/10 text-xs font-semibold">
                {showAvatar ? (
                  <Image
                    src={avatar}
                    alt=""
                    fill
                    unoptimized
                    sizes="40px"
                    onError={() => setFailedAvatar(avatar)}
                    className="object-cover"
                  />
                ) : (
                  initials
                )}
              </span>

              <div>
                <p className="font-semibold text-white">
                  {instructor?.name ?? "Instructor"}
                </p>

                {instructor?.title && (
                  <p className="mt-0.5 text-xs text-slate-400">
                    {instructor.title}
                  </p>
                )}
              </div>
            </div>

            <span className="inline-flex items-center gap-2">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className="size-4"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m10 8 6 4-6 4V8Z" />
              </svg>

              {totalLessons} lessons
            </span>

            <span className="inline-flex items-center gap-2">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                className="size-4"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>

              {course.durationHours} hours
            </span>
          </div>
        </div>

        {children}
      </div>
    </section>
  );
}