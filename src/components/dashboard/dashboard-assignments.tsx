"use client";

import Link from "next/link";

import { useAssignments } from "@/hooks/use-assignments";
import { useCourses } from "@/hooks/use-courses";
import { useCurrentTime } from "@/hooks/use-current-time";
import { getCalendarDay } from "@/lib/calendar-date";

type DashboardAssignmentsProps = {
  userId: string;
};

const dueDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Hebron",
});

function getDueLabel(dueDate: string, now: number) {
  const due = new Date(dueDate);
  const today = getCalendarDay(new Date(now));
  const dueDay = getCalendarDay(due);

  const difference = Math.round(
    (Date.parse(`${dueDay}T00:00:00Z`) -
      Date.parse(`${today}T00:00:00Z`)) /
      86_400_000,
  );

  if (difference === 0) {
    return "Due today";
  }

  if (difference === -1) {
    return "Due yesterday";
  }

  if (difference === 1) {
    return "Due tomorrow";
  }

  if (difference > 1) {
    return `Due in ${difference} days`;
  }

  return `Due ${Math.abs(difference)} days ago`;
}

export default function DashboardAssignments({
  userId,
}: DashboardAssignmentsProps) {
  const now = useCurrentTime();
  const assignmentsQuery = useAssignments(userId);
  const coursesQuery = useCourses();

  const pendingAssignments = (assignmentsQuery.data ?? [])
    .filter((assignment) => assignment.status === "pending")
    .sort((first, second) => {
      const firstTime = Date.parse(first.dueDate);
      const secondTime = Date.parse(second.dueDate);

      return (
        (Number.isFinite(firstTime) ? firstTime : Infinity) -
        (Number.isFinite(secondTime) ? secondTime : Infinity)
      );
    })
    .slice(0, 4);

  const courseNames = new Map(
    (coursesQuery.data ?? []).map((course) => [
      course.id,
      course.title,
    ]),
  );

  return (
    <section
      aria-labelledby="upcoming-assignments-heading"
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="upcoming-assignments-heading"
            className="text-base font-semibold text-foreground"
          >
            Upcoming Assignments
          </h2>

          <p className="mt-1 text-sm text-muted">
            Your next deadlines
          </p>
        </div>

        <Link
          href="/assignments"
          className="inline-flex shrink-0 items-center gap-2 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          View All
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {assignmentsQuery.isError ? (
        <div className="mt-5">
          <p role="alert" className="text-sm text-muted">
            We could not load your assignments.
          </p>

          <button
            type="button"
            disabled={assignmentsQuery.isFetching}
            onClick={() => void assignmentsQuery.refetch()}
            className="mt-3 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          >
            {assignmentsQuery.isFetching
              ? "Trying again..."
              : "Try again"}
          </button>
        </div>
      ) : assignmentsQuery.isPending || now === null ? (
        <p role="status" className="mt-5 text-sm text-muted">
          Loading assignments...
        </p>
      ) : pendingAssignments.length === 0 ? (
        <p className="mt-5 rounded-xl bg-emerald-500/10 p-4 text-sm leading-6 text-emerald-700 dark:text-emerald-400">
          You are all caught up! No pending assignments.
        </p>
      ) : (
        <ul className="mt-5 space-y-6">
          {pendingAssignments.map((assignment) => {
            const dueTime = Date.parse(assignment.dueDate);
            const hasValidDate = Number.isFinite(dueTime);
            const isOverdue = hasValidDate && dueTime < now;

            return (
              <li key={assignment.id}>
                <Link
                  href={`/assignments/${encodeURIComponent(assignment.id)}`}
                  className="group flex items-start gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <span
                    aria-hidden="true"
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                      isOverdue
                        ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                        : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    }`}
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
                      <path d="M8 2v4M16 2v4M3 10h8" />
                      <path d="M8 21H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4" />
                      <circle cx="17" cy="17" r="5" />
                      <path d="M17 14v3l2 1" />
                    </svg>
                  </span>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium leading-5 text-foreground group-hover:text-primary">
                      {assignment.title}
                    </h3>

                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {courseNames.get(assignment.courseId) ??
                        "Course assignment"}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={
                          isOverdue
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-foreground"
                        }
                      >
                        {hasValidDate ? (
                          <time
                            dateTime={assignment.dueDate}
                            title={dueDateFormatter.format(
                              new Date(dueTime),
                            )}
                          >
                            {getDueLabel(assignment.dueDate, now)}
                          </time>
                        ) : (
                          "Due date unavailable"
                        )}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 leading-none ${
                          isOverdue
                            ? "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400"
                            : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-current"
                        />

                        {isOverdue ? "Overdue" : "Pending"}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {coursesQuery.isError && (
        <p className="mt-4 text-xs text-muted">
          Course names could not be loaded.{" "}
          <button
            type="button"
            disabled={coursesQuery.isFetching}
            onClick={() => void coursesQuery.refetch()}
            className="rounded text-primary underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          >
            Retry
          </button>
        </p>
      )}
    </section>
  );
}