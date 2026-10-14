"use client";

import Link from "next/link";

import ContinueLearningCard from "@/components/dashboard/continue-learning-card";
import WeeklyStudyCard from "@/components/dashboard/weekly-study-card";
import CourseProgress from "@/components/courses/course-progress";
import { useAssignments } from "@/hooks/use-assignments";
import { useDashboard } from "@/hooks/use-dashboard";

type DashboardOverviewProps = {
  userId: string;
};

export default function DashboardOverview({
  userId,
}: DashboardOverviewProps) {
  const dashboard = useDashboard(userId);
  const assignmentsQuery = useAssignments(userId);

  const isFetching =
    dashboard.isFetching || assignmentsQuery.isFetching;

  if (dashboard.isError || assignmentsQuery.isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6"
      >
        <h2 className="font-semibold text-foreground">
          Your overview is unavailable
        </h2>

        <p className="mt-2 text-sm text-muted">
          We could not load your dashboard. Please try again.
        </p>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => {
            void dashboard.refetch();
            void assignmentsQuery.refetch();
          }}
          className="mt-4 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (dashboard.isPending || assignmentsQuery.isPending) {
    return (
      <div role="status" className="space-y-6">
        <span className="sr-only">
          Loading your learning overview...
        </span>

        <div
          aria-hidden="true"
          className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]"
        >
          <div className="h-80 rounded-3xl bg-border/60 motion-safe:animate-pulse" />
          <div className="h-80 rounded-2xl bg-border/60 motion-safe:animate-pulse" />
        </div>

        <div
          aria-hidden="true"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-36 rounded-2xl bg-border/60 motion-safe:animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const activeCount = dashboard.coursesWithProgress.filter(
    (item) => !item.isCompleted,
  ).length;

  const pendingAssignments = (
    assignmentsQuery.data ?? []
  ).filter((assignment) => assignment.status === "pending");

  const stats = [
    {
      label: "Active Courses",
      value: activeCount,
      description:
        `${dashboard.coursesWithProgress.length} enrolled · ` +
        `${dashboard.completedCourses} completed`,
      color: "bg-violet-500/10 text-violet-500",
      icon: (
        <>
          <path d="M12 5v16" />
          <path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2" />
          <path d="M12 5c3-2 7-2 10-1v15c-3-1-7-1-10 2" />
        </>
      ),
    },
    {
      label: "Pending Assignments",
      value: pendingAssignments.length,
      description: "Assignments waiting for completion",
      color: "bg-amber-500/10 text-amber-600",
      icon: (
        <>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <rect x="9" y="2" width="6" height="4" rx="1" />
          <path d="M9 11h6M9 15h6" />
        </>
      ),
    },
    {
      label: "Overall Progress",
      value: `${dashboard.overallProgress}%`,
      description: "Across your enrolled courses",
      color: "bg-sky-500/10 text-sky-600",
      icon: (
        <>
          <path d="m3 17 6-6 4 4 8-10" />
          <path d="M15 5h6v6" />
        </>
      ),
    },
    {
      label: "Completed Lessons",
      value: dashboard.completedLessons,
      description: "Lessons completed on your account",
      color: "bg-emerald-500/10 text-emerald-600",
      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <ContinueLearningCard item={dashboard.suggestedCourse} />

        <WeeklyStudyCard key={userId} userId={userId} />
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="relative min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-sm"
          >
            <span
              aria-hidden="true"
              className={`absolute right-5 top-5 flex size-11 items-center justify-center rounded-xl ${stat.color}`}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-5"
              >
                {stat.icon}
              </svg>
            </span>

            <dt className="pr-14 text-sm font-medium text-muted">
              {stat.label}
            </dt>

            <dd className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              {stat.value}
            </dd>

            {stat.label === "Overall Progress" && (
              <div
                aria-hidden="true"
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-background"
              >
                <div
                  style={{
                    width: `${dashboard.overallProgress}%`,
                  }}
                  className="h-full rounded-full bg-violet-600"
                />
              </div>
            )}

            <dd className="mt-3 text-xs leading-5 text-muted">
              {stat.description}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="my-courses-heading">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="my-courses-heading"
            className="text-xl font-semibold text-foreground"
          >
            My courses
          </h2>

          <Link
            href="/courses"
            className="rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            Browse courses
          </Link>
        </div>

        {dashboard.coursesWithProgress.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-dashed border-border bg-surface p-6 text-sm text-muted">
            Enroll in a course to start tracking your progress.
          </p>
        ) : (
          <ul className="mt-5 grid gap-5 lg:grid-cols-2">
            {dashboard.coursesWithProgress.map((item) => (
              <li key={item.course.id} className="min-w-0">
                <article className="h-full rounded-2xl border border-border bg-surface p-5">
                  <p className="text-xs font-medium text-primary">
                    {item.course.category}
                  </p>

                  <h3 className="mt-3 text-lg font-semibold text-foreground">
                    <Link
                      href={`/courses/${encodeURIComponent(item.course.id)}`}
                      className="rounded hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                    >
                      {item.course.title}
                    </Link>
                  </h3>

                  <div className="mt-4">
                    <CourseProgress
                      completedCount={item.completedCount}
                      totalLessons={item.totalLessons}
                    />
                  </div>

                  <Link
                    href={`/courses/${encodeURIComponent(item.course.id)}`}
                    className="mt-5 inline-flex min-h-10 items-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {item.isCompleted
                      ? "Review course"
                      : "Continue learning"}
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}