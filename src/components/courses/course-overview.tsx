"use client";

import { useState } from "react";
import Image from "next/image";

import type { Course } from "@/types/course";

type CourseOverviewProps = {
  course: Course;
  totalLessons: number;
  instructor?: {
    name: string;
    avatar: string;
    title?: string;
    bio?: string;
  };
};

const publishedFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function CourseOverview({
  course,
  totalLessons,
  instructor,
}: CourseOverviewProps) {
  const [failedAvatar, setFailedAvatar] = useState<string | null>(
    null,
  );

  const publishedDate = new Date(course.createdAt);

  const published = Number.isNaN(publishedDate.getTime())
    ? "—"
    : publishedFormatter.format(publishedDate);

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

  const details = [
    { label: "Category", value: course.category },
    { label: "Level", value: course.level },
    { label: "Lessons", value: `${totalLessons} lessons` },
    {
      label: "Duration",
      value: `${course.durationHours} hours`,
    },
    { label: "Published", value: published },
  ];

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section
          aria-labelledby="about-course-heading"
          className="rounded-2xl border border-border bg-surface p-6"
        >
          <h2
            id="about-course-heading"
            className="text-base font-semibold text-foreground"
          >
            About this course
          </h2>

          <p className="mt-3 whitespace-pre-line text-base leading-[26px] text-muted">
            {course.longDescription}
          </p>
        </section>

        {course.whatYouWillLearn.length > 0 && (
          <section
            aria-labelledby="learning-outcomes-heading"
            className="rounded-2xl border border-border bg-surface p-6"
          >
            <h2
              id="learning-outcomes-heading"
              className="text-base font-semibold text-foreground"
            >
              What you&apos;ll learn
            </h2>

            <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {course.whatYouWillLearn.map((outcome, index) => (
                <li
                  key={`${course.id}-${index}`}
                  className="flex items-start gap-3 text-sm leading-[22px] text-foreground"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-3.5"
                    >
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  </span>

                  <span className="min-w-0">{outcome}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="space-y-6">
        <section
          aria-labelledby="course-details-heading"
          className="rounded-2xl border border-border bg-surface p-6"
        >
          <h2
            id="course-details-heading"
            className="text-base font-semibold text-foreground"
          >
            Course details
          </h2>

          <dl className="mt-3 divide-y divide-border text-sm">
            {details.map((item) => (
              <div
                key={item.label}
                className="flex items-start justify-between gap-4 py-3 last:pb-0"
              >
                <dt className="shrink-0 text-muted">
                  {item.label}
                </dt>

                <dd className="text-right font-medium text-foreground">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {instructor && (
          <section
            aria-labelledby="instructor-heading"
            className="rounded-2xl border border-border bg-surface p-6"
          >
            <h2
              id="instructor-heading"
              className="text-base font-semibold text-foreground"
            >
              Your instructor
            </h2>

            <div className="mt-4 flex items-center gap-3">
              <span className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {showAvatar ? (
                  <Image
                    src={avatar}
                    alt=""
                    fill
                    unoptimized
                    sizes="48px"
                    onError={() => setFailedAvatar(avatar)}
                    className="object-cover"
                  />
                ) : (
                  initials
                )}
              </span>

              <div className="min-w-0">
                <p className="text-base font-medium text-foreground">
                  {instructor.name}
                </p>

                {instructor.title && (
                  <p className="mt-0.5 text-sm leading-5 text-muted">
                    {instructor.title}
                  </p>
                )}
              </div>
            </div>

            {instructor.bio && (
              <p className="mt-4 text-sm leading-[23px] text-muted">
                {instructor.bio}
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}