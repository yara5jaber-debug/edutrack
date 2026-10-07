"use client";

import Link from "next/link";

import { useAssignments } from "@/hooks/use-assignments";

type DashboardAssignmentsProps = {
  userId: string;
};

const dueDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Hebron",
});

export default function DashboardAssignments({
  userId,
}: DashboardAssignmentsProps) {
  const {
    data: assignments,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAssignments(userId);

  if (isError) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-xl font-semibold text-foreground">
          Pending assignments
        </h2>

        <p role="alert" className="mt-3 text-sm text-red-700">
          We could not load your assignments.
        </p>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => void refetch()}
          className="mt-4 rounded-xl border border-border px-4 py-3 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </section>
    );
  }

  if (isPending) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-border bg-surface p-6"
      >
        <span className="sr-only">Loading assignments...</span>

        <div
          aria-hidden="true"
          className="space-y-5 motion-safe:animate-pulse"
        >
          <div className="h-6 w-48 rounded bg-border/60" />

          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border p-4"
            >
              <div className="h-5 w-3/4 rounded bg-border/60" />
              <div className="h-4 w-32 rounded bg-border/60" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const pendingAssignments = (assignments ?? [])
    .filter((assignment) => assignment.status === "pending")
    .sort(
      (first, second) =>
        new Date(first.dueDate).getTime() -
        new Date(second.dueDate).getTime(),
    );

  const nearestAssignments = pendingAssignments.slice(0, 3);

  return (
    <section
      aria-labelledby="dashboard-assignments-heading"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="dashboard-assignments-heading"
            className="text-xl font-semibold text-foreground"
          >
            Pending assignments
          </h2>

          <p className="mt-2 text-sm text-muted">
            {pendingAssignments.length} assignments to complete
          </p>
        </div>

        <Link
          href="/assignments"
          className="rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          View all assignments
        </Link>
      </div>

      {nearestAssignments.length === 0 ? (
        <div className="mt-5 rounded-xl bg-emerald-50 p-5">
          <p className="font-medium text-emerald-800">
            You are all caught up!
          </p>

          <p className="mt-2 text-sm leading-6 text-emerald-700">
            You have no pending assignments.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {nearestAssignments.map((assignment) => (
            <li key={assignment.id}>
              <Link
                href={`/assignments/${encodeURIComponent(assignment.id)}`}
                className="flex flex-col gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <h3 className="wrap-break-word text-sm font-semibold leading-6 text-foreground">
                    {assignment.title}
                  </h3>

                  <p className="mt-2 text-xs text-muted">
                    Due:{" "}
                    <time dateTime={assignment.dueDate}>
                      {dueDateFormatter.format(
                        new Date(assignment.dueDate),
                      )}
                    </time>
                  </p>
                </div>

                <span className="w-fit shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  {assignment.points} points
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}