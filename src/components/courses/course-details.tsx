"use client";

import Image from "next/image";
import Link from "next/link";
import CourseLessons from "@/components/courses/course-lessons";
import CourseResources from "@/components/courses/course-resources";
import CourseDetailsSkeleton from "@/components/courses/course-details-skeleton";

import { Suspense } from "react";
import { useCourse } from "@/hooks/use-course";
type CourseDetailsProps = {
  courseId: string;
};

export default function CourseDetails({
  courseId,
}: CourseDetailsProps) {
  const {
    data: course,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCourse(courseId);

  if (isPending) {
    return <CourseDetailsSkeleton />;
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <p className="text-sm text-red-700">
         We could not load this course. Please try again.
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

  if (!course) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-8">
        <h1 className="text-2xl font-semibold text-foreground">
          Course not found
        </h1>

        <p className="mt-2 text-muted">
          This course may have been removed.
        </p>

        <Link
          href="/courses"
          className="mt-5 inline-block font-medium text-primary hover:underline"
        >
          Back to courses
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/courses"
        className="inline-block text-sm font-medium text-primary hover:underline"
      >
        ← Back to courses
      </Link>

      <section
        aria-labelledby="course-title"
        className="overflow-hidden rounded-2xl border border-border bg-surface"
      >
        <div className="relative aspect-video max-h-96 bg-background">
          <Image
            src={course.thumbnail}
            alt=""
            fill
            sizes="(min-width: 1024px) 75vw, 100vw"
            className="object-cover"
          />
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap gap-2 text-xs font-medium">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">
              {course.category}
            </span>

            <span className="rounded-full bg-background px-3 py-1 text-muted">
              {course.level}
            </span>
          </div>

          <h1
            id="course-title"
            className="mt-4 text-3xl font-semibold tracking-tight text-foreground"
          >
            {course.title}
          </h1>

          <p className="mt-3 leading-7 text-muted">
            {course.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-5 text-sm text-muted">
            <span>{course.totalLessons} lessons</span>
            <span>{course.durationHours} hours</span>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-course"
        className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <h2
          id="about-course"
          className="text-xl font-semibold text-foreground"
        >
          About this course
        </h2>

        <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted">
          {course.longDescription}
        </p>
      </section>

      {course.whatYouWillLearn.length > 0 && (
        <section
          aria-labelledby="learning-outcomes"
          className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
        >
          <h2
            id="learning-outcomes"
            className="text-xl font-semibold text-foreground"
          >
            What you&apos;ll learn
          </h2>

          <ul className="mt-4 grid list-disc gap-3 pl-5 text-sm leading-6 text-muted marker:text-primary sm:grid-cols-2">
            {course.whatYouWillLearn.map((outcome: string, index: number) => (
              <li key={`${course.id}-${index}`}>
                {outcome}
              </li>
            ))}
          </ul>
        </section>
      )}
      <CourseResources resources={course.resources ?? []} />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted">
            Loading lesson player...
          </p>
        }
      >
        <CourseLessons courseId={course.id} />
      </Suspense>
    </div>
  );
}