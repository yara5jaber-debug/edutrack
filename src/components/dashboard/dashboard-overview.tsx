"use client";

import ContinueLearningCard from "@/components/dashboard/continue-learning-card";
import DashboardAssignments from "@/components/dashboard/dashboard-assignments";
import DashboardEvents from "@/components/dashboard/dashboard-events";
import DashboardMyCourses from "@/components/dashboard/dashboard-my-courses";
import DashboardStats from "@/components/dashboard/dashboard-stats";
import WeeklyStudyCard from "@/components/dashboard/weekly-study-card";
import DashboardLearningProgress from "@/components/dashboard/dashboard-learning-progress";
import DashboardRecentActivity from "@/components/dashboard/dashboard-recent-activity";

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
      <section
        role="alert"
        className="rounded-2xl border border-border bg-surface p-6"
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
          className="mt-4 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </section>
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
          <div className="h-80 rounded-3xl bg-border/50 motion-safe:animate-pulse" />
          <div className="h-80 rounded-2xl bg-border/50 motion-safe:animate-pulse" />
        </div>

        <div
          aria-hidden="true"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="h-36 rounded-2xl bg-border/50 motion-safe:animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  const activeCourses = dashboard.coursesWithProgress.filter(
    (item) => !item.isCompleted,
  ).length;

  const pendingAssignments = (
    assignmentsQuery.data ?? []
  ).filter(
    (assignment) => assignment.status === "pending",
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <ContinueLearningCard item={dashboard.suggestedCourse} />

        <WeeklyStudyCard
          key={userId}
          userId={userId}
        />
      </div>

      <DashboardStats
        enrolledCourses={dashboard.coursesWithProgress.length}
        activeCourses={activeCourses}
        completedCourses={dashboard.completedCourses}
        pendingAssignments={pendingAssignments}
        overallProgress={dashboard.overallProgress}
        completedLessons={dashboard.completedLessons}
      />

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <DashboardMyCourses
          courses={dashboard.coursesWithProgress}
        />

        <div className="min-w-0 space-y-6">
          <DashboardEvents userId={userId} />
                    <DashboardAssignments userId={userId} />
        </div>
      </div>

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <DashboardLearningProgress userId={userId} />

        <DashboardRecentActivity userId={userId} />
      </div>
    </div>
  );
}