import type { ReactNode } from "react";

type DashboardStatsProps = {
  enrolledCourses: number;
  activeCourses: number;
  completedCourses: number;
  pendingAssignments: number;
  overallProgress: number;
  completedLessons: number;
};

type Stat = {
  label: string;
  value: string | number;
  description: string;
  color: string;
  icon: ReactNode;
  progress?: number;
};

export default function DashboardStats({
  enrolledCourses,
  activeCourses,
  completedCourses,
  pendingAssignments,
  overallProgress,
  completedLessons,
}: DashboardStatsProps) {
  const stats: Stat[] = [
    {
      label: "Active Courses",
      value: activeCourses,
      description:
        `${enrolledCourses} enrolled · ` +
        `${completedCourses} completed`,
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
      value: pendingAssignments,
      description: "Assignments waiting for completion",
      color: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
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
      value: `${overallProgress}%`,
      description: "Across your enrolled courses",
      color: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
      progress: overallProgress,
      icon: (
        <>
          <path d="m3 17 6-6 4 4 8-10" />
          <path d="M15 5h6v6" />
        </>
      ),
    },
    {
      label: "Completed Lessons",
      value: completedLessons,
      description: "Lessons completed on your account",
      color:
        "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </>
      ),
    },
  ];

  return (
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

          {stat.progress !== undefined && (
            <div
              role="progressbar"
              aria-label="Overall course progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stat.progress}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-background"
            >
              <div
                style={{ width: `${stat.progress}%` }}
                className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-600"
              />
            </div>
          )}

          <dd className="mt-3 text-xs leading-5 text-muted">
            {stat.description}
          </dd>
        </div>
      ))}
    </dl>
  );
}