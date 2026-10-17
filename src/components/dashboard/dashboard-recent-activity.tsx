"use client";

import Link from "next/link";

import { useCurrentTime } from "@/hooks/use-current-time";
import { useDashboardActivities } from "@/hooks/use-dashboard-activities";

type DashboardRecentActivityProps = {
  userId: string;
};

const relativeFormatter = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

function formatRelativeTime(date: string, now: number) {
  const seconds = Math.round((Date.parse(date) - now) / 1000);
  const absoluteSeconds = Math.abs(seconds);

  if (absoluteSeconds < 60) {
    return "Just now";
  }

  if (absoluteSeconds < 3600) {
    return relativeFormatter.format(
      Math.round(seconds / 60),
      "minute",
    );
  }

  if (absoluteSeconds < 86_400) {
    return relativeFormatter.format(
      Math.round(seconds / 3600),
      "hour",
    );
  }

  return relativeFormatter.format(
    Math.round(seconds / 86_400),
    "day",
  );
}

export default function DashboardRecentActivity({
  userId,
}: DashboardRecentActivityProps) {
  const now = useCurrentTime();
  const activitiesQuery = useDashboardActivities(userId);

  const activities = (activitiesQuery.data ?? [])
    .filter(
      (activity) =>
        activity.type === "lesson_completed" ||
        activity.type === "assignment_submitted",
    )
    .filter(
      (activity) =>
        now !== null && Date.parse(activity.createdAt) <= now,
    )
    .slice(0, 6);

  return (
    <section
      aria-labelledby="recent-activity-heading"
      className="h-full min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >
      <h2
        id="recent-activity-heading"
        className="text-base font-semibold text-foreground"
      >
        Recent Activity
      </h2>

      <p className="mt-1 text-sm text-muted">
        Your latest learning moments
      </p>

      {activitiesQuery.isError ? (
        <div className="mt-5">
          <p role="alert" className="text-sm text-muted">
            We could not load your activity.
          </p>

          <button
            type="button"
            disabled={activitiesQuery.isFetching}
            onClick={() => void activitiesQuery.refetch()}
            className="mt-3 rounded text-sm text-primary underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          >
            {activitiesQuery.isFetching
              ? "Trying again..."
              : "Try again"}
          </button>
        </div>
      ) : activitiesQuery.isPending || now === null ? (
        <p role="status" className="mt-5 text-sm text-muted">
          Loading activity...
        </p>
      ) : activities.length === 0 ? (
        <p className="mt-5 text-sm leading-6 text-muted">
          Your recent learning activity will appear here.
        </p>
      ) : (
        <ol className="mt-5">
          {activities.map((activity, index) => {
            const isSubmission =
              activity.type === "assignment_submitted";

            const href = isSubmission
              ? "/assignments"
              : activity.courseId
                ? `/courses/${encodeURIComponent(activity.courseId)}${
                    activity.lessonId
                      ? `?tab=lessons&lesson=${encodeURIComponent(activity.lessonId)}`
                      : ""
                  }`
                : "/courses";

            return (
              <li
                key={activity.id}
                className="relative flex gap-3 pb-6 last:pb-0"
              >
                {index < activities.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-[17px] top-10 w-px bg-border"
                  />
                )}

                <span
                  aria-hidden="true"
                  className={`relative flex size-9 shrink-0 items-center justify-center rounded-full ${
                    isSubmission
                      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                      : "bg-primary/10 text-primary"
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-4"
                  >
                    {isSubmission ? (
                      <>
                        <rect x="5" y="4" width="14" height="17" rx="2" />
                        <path d="M9 4V2h6v2M9 13l2 2 4-4" />
                      </>
                    ) : (
                      <>
                        <path d="M12 5v15M3 4c3-1 6-1 9 1 3-2 6-2 9-1v10M3 4v15c3-1 6-1 9 1" />
                        <path d="m15 18 2 2 4-5" />
                      </>
                    )}
                  </svg>
                </span>

                <div className="min-w-0 pt-0.5">
                  <Link
                    href={href}
                    className="rounded text-sm leading-5 text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {activity.message}
                  </Link>

                  <time
                    dateTime={activity.createdAt}
                    className="mt-1 block text-xs leading-5 text-muted"
                  >
                    {formatRelativeTime(activity.createdAt, now)}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}