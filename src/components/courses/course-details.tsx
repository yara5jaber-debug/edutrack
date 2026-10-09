"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";

import CourseDetailsSkeleton from "@/components/courses/course-details-skeleton";
import CourseLessons from "@/components/courses/course-lessons";
import CourseResources from "@/components/courses/course-resources";
import { useCourse } from "@/hooks/use-course";

type CourseDetailsProps = {
  courseId: string;
  userId: string;
};

const backLinkClassName =
  "inline-flex items-center gap-2 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

function BackToCourses() {
  return (
    <Link href="/courses" className={backLinkClassName}>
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
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>

      Back to courses
    </Link>
  );
}

export default function CourseDetails({
  courseId,
  userId,
}: CourseDetailsProps) {
  const {
    data: course,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCourse(courseId);

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <h1 className="text-lg font-semibold text-red-800">
          Course details are unavailable
        </h1>

        <p className="mt-2 text-sm leading-6 text-red-700">
          We could not load this course. Please try again.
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
    return <CourseDetailsSkeleton />;
  }

  if (!course) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-8">
        <h1 className="text-2xl font-semibold text-foreground">
          Course not found
        </h1>

        <p className="mt-2 text-muted">
          This course may have been removed.
        </p>

        <div className="mt-5">
          <BackToCourses />
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <BackToCourses />

      <section
        aria-labelledby="course-title"
        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
      >
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="relative aspect-video bg-background lg:aspect-auto lg:min-h-80">
            <Image
              src={course.thumbnail}
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="flex min-w-0 flex-col justify-center p-6 sm:p-8">
            <div className="flex flex-wrap gap-2 text-xs font-medium">
              <span className="rounded-full bg-primary/10 px-3 py-1.5 text-primary">
                {course.category}
              </span>

              <span className="rounded-full bg-background px-3 py-1.5 text-muted">
                {course.level}
              </span>
            </div>

            <h1
              id="course-title"
              className="mt-5 wrap-break-word text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl"
            >
              {course.title}
            </h1>

            <p className="mt-4 wrap-break-word text-sm leading-7 text-muted">
              {course.description}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5">
              <div>
                <dt className="text-xs text-muted">
                  Total lessons
                </dt>

                <dd className="mt-2 text-lg font-semibold text-foreground">
                  {course.totalLessons}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-muted">
                  Course duration
                </dt>

                <dd className="mt-2 text-lg font-semibold text-foreground">
                  {course.durationHours}{" "}
                  {course.durationHours === 1 ? "hour" : "hours"}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="course-lessons-heading">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Your learning space
          </p>

          <h2
            id="course-lessons-heading"
            className="mt-2 text-xl font-semibold text-foreground"
          >
            Lessons and progress
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            Choose a lesson and keep moving through the course.
          </p>
        </div>

        <Suspense
          fallback={
            <p role="status" className="text-sm text-muted">
              Loading lessons...
            </p>
          }
        >
          <CourseLessons
            courseId={course.id}
            userId={userId}
          />
        </Suspense>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="about-course-heading"
          className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
        >
          <h2
            id="about-course-heading"
            className="text-xl font-semibold text-foreground"
          >
            About this course
          </h2>

          <p className="mt-4 wrap-break-word whitespace-pre-line text-sm leading-7 text-muted">
            {course.longDescription}
          </p>
        </section>

        {course.whatYouWillLearn.length > 0 && (
          <section
            aria-labelledby="learning-outcomes-heading"
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
          >
            <h2
              id="learning-outcomes-heading"
              className="text-xl font-semibold text-foreground"
            >
              What you&apos;ll learn
            </h2>

            <ul className="mt-5 space-y-4">
              {course.whatYouWillLearn.map((outcome, index) => (
                <li
                  key={`${course.id}-${index}`}
                  className="flex items-start gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700"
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

                  <span className="min-w-0 wrap-break-word text-sm leading-7 text-muted">
                    {outcome}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <CourseResources resources={course.resources} />
    </div>
  );
}