"use client";

import Link from "next/link";

import CourseProgress from "@/components/courses/course-progress";
import { useDashboard } from "@/hooks/use-dashboard";

type DashboardOverviewProps = {
  userId: string;
};

const linkFocusClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

export default function DashboardOverview({
  userId,
}: DashboardOverviewProps) {
  const {
    coursesWithProgress,
    completedLessons,
    completedCourses,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useDashboard(userId);

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <h2 className="font-semibold text-red-800">
          Your overview is unavailable
        </h2>

        <p className="mt-2 text-sm leading-6 text-red-700">
          We could not load your dashboard. Please try again.
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="mt-4 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (isPending) {
    return (
      <div role="status" className="space-y-8">
        <span className="sr-only">
          Loading your learning overview...
        </span>

        <div
          aria-hidden="true"
          className="grid gap-4 sm:grid-cols-3"
        >
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-2xl border border-border bg-surface p-6 motion-safe:animate-pulse"
            >
              <div className="h-4 w-28 rounded bg-border/60" />
              <div className="h-10 w-16 rounded bg-border/60" />
              <div className="h-4 w-3/4 rounded bg-border/60" />
            </div>
          ))}
        </div>

        <div
          aria-hidden="true"
          className="grid gap-5 lg:grid-cols-2"
        >
          {Array.from({ length: 2 }, (_, index) => (
            <div
              key={index}
              className="space-y-5 rounded-2xl border border-border bg-surface p-6 motion-safe:animate-pulse"
            >
              <div className="h-5 w-24 rounded bg-border/60" />
              <div className="h-7 w-3/4 rounded bg-border/60" />
              <div className="h-3 rounded-full bg-border/60" />
              <div className="h-11 w-40 rounded-xl bg-border/60" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const activeCourses = coursesWithProgress.filter(
    (item) => !item.isCompleted,
  );

  const suggestedCourse =
    activeCourses.find((item) => item.completedCount > 0) ??
    activeCourses[0];

  const stats = [
    {
      label: "Enrolled courses",
      value: coursesWithProgress.length,
      description: "Courses in your learning library",
      accent: "border-t-primary",
    },
    {
      label: "Completed lessons",
      value: completedLessons,
      description: "Steps taken toward your goals",
      accent: "border-t-blue-500",
    },
    {
      label: "Completed courses",
      value: completedCourses,
      description: "Learning milestones achieved",
      accent: "border-t-emerald-500",
    },
  ];

  return (
    <div className="space-y-8">
      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`learning-card min-w-0 rounded-2xl border border-border border-t-4 bg-surface p-5 sm:p-6 ${stat.accent}`}
          >
            <dt className="text-sm font-medium text-muted">
              {stat.label}
            </dt>

            <dd className="mt-3 text-4xl font-bold tracking-tight text-foreground tabular-nums">
              {stat.value}
            </dd>

            <dd className="mt-3 text-xs leading-6 text-muted">
              {stat.description}
            </dd>
          </div>
        ))}
      </dl>

      {suggestedCourse && (
        <section
          aria-labelledby="continue-learning-heading"
          className="rounded-2xl border border-primary/20 bg-primary/5 p-6 sm:p-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Keep moving forward
              </p>

              <h2
                id="continue-learning-heading"
                className="mt-3 text-xl font-semibold text-foreground"
              >
                Continue your learning
              </h2>

              <p className="mt-2 wrap-break-word text-sm leading-7 text-muted">
                {suggestedCourse.course.title}
              </p>
            </div>

            <Link
              href={`/courses/${encodeURIComponent(suggestedCourse.course.id)}`}
              className={`inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover ${linkFocusClassName}`}
            >
              Continue learning
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="my-courses-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="my-courses-heading"
              className="text-xl font-semibold text-foreground"
            >
              My courses
            </h2>

            <p className="mt-2 text-sm text-muted">
              {activeCourses.length === 0
                ? "No courses currently in progress"
                : `${activeCourses.length} ${
                    activeCourses.length === 1 ? "course" : "courses"
                  } still in progress`}
            </p>
          </div>

          <Link
            href="/courses"
            className={`rounded text-sm font-medium text-primary hover:underline ${linkFocusClassName}`}
          >
            Browse courses
          </Link>
        </div>

        {coursesWithProgress.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center">
            <h3 className="text-lg font-semibold text-foreground">
              Your next skill starts here
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
              You are not enrolled in any courses yet. Explore the
              library to find something you would like to learn.
            </p>

            <Link
              href="/courses"
              className={`mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover ${linkFocusClassName}`}
            >
              Explore courses
            </Link>
          </div>
        ) : (
          <ul className="mt-5 grid gap-5 lg:grid-cols-2">
            {coursesWithProgress.map((item) => (
              <li key={item.course.id} className="min-w-0">
                <article className="learning-card flex h-full flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      {item.course.category}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        item.isCompleted
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-background text-muted"
                      }`}
                    >
                      {item.isCompleted ? "Completed" : "In progress"}
                    </span>
                  </div>

                  <h3 className="mt-4 wrap-break-word text-lg font-semibold leading-7 text-foreground">
                    <Link
                      href={`/courses/${encodeURIComponent(item.course.id)}`}
                      className={`rounded transition-colors hover:text-primary ${linkFocusClassName}`}
                    >
                      {item.course.title}
                    </Link>
                  </h3>

                  <p className="mt-2 text-sm text-muted">
                    {item.course.level}
                  </p>

                  <div className="mt-5">
                    <CourseProgress
                      completedCount={item.completedCount}
                      totalLessons={item.totalLessons}
                    />
                  </div>

                  <div className="mt-auto pt-5">
                    <Link
                      href={`/courses/${encodeURIComponent(item.course.id)}`}
                      className={`inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                        item.isCompleted
                          ? "border border-border text-foreground hover:bg-background"
                          : "bg-primary text-primary-foreground hover:bg-primary-hover"
                      } ${linkFocusClassName}`}
                    >
                      {item.isCompleted
                        ? "Review course"
                        : "Continue learning"}
                    </Link>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}