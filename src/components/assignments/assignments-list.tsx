"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useAssignments } from "@/hooks/use-assignments";

type AssignmentsListProps = {
  userId: string;
};

type AssignmentFilter = "all" | "pending" | "completed";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Hebron",
});

export default function AssignmentsList({
  userId,
}: AssignmentsListProps) {
  const searchParams = useSearchParams();

  const {
    data: assignments,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useAssignments(userId);

  const requestedStatus = searchParams.get("status");

  const selectedFilter: AssignmentFilter =
    requestedStatus === "pending" || requestedStatus === "completed"
      ? requestedStatus
      : "all";

  function selectFilter(filter: AssignmentFilter) {
    if (filter === selectedFilter) {
      return;
    }

    const url = new URL(window.location.href);

    if (filter === "all") {
      url.searchParams.delete("status");
    } else {
      url.searchParams.set("status", filter);
    }

    window.history.pushState(null, "", url.toString());
  }

  if (isPending) {
    return (
      <p role="status" className="text-sm text-muted">
        Loading your assignments...
      </p>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <p className="text-sm text-red-700">
          We could not load your assignments. Please try again.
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

  const allAssignments = assignments ?? [];

  const pendingCount = allAssignments.filter(
    (assignment) => assignment.status === "pending",
  ).length;

  const completedCount = allAssignments.filter(
    (assignment) => assignment.status === "completed",
  ).length;

  const filters: {
    value: AssignmentFilter;
    label: string;
    count: number;
  }[] = [
    {
      value: "all",
      label: "All",
      count: allAssignments.length,
    },
    {
      value: "pending",
      label: "Pending",
      count: pendingCount,
    },
    {
      value: "completed",
      label: "Completed",
      count: completedCount,
    },
  ];

  const visibleAssignments = allAssignments.filter(
    (assignment) =>
      selectedFilter === "all" ||
      assignment.status === selectedFilter,
  );

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="Filter assignments by status"
        className="flex flex-wrap gap-3"
      >
        {filters.map((filter) => {
          const isSelected = selectedFilter === filter.value;

          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => selectFilter(filter.value)}
              aria-pressed={isSelected}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface text-muted hover:bg-background"
              }`}
            >
              {filter.label}

              <span className="rounded-full bg-current/10 px-2 py-0.5 text-xs">
                {filter.count}
              </span>
            </button>
          );
        })}
      </div>

      <p role="status" className="text-sm text-muted">
        Showing {visibleAssignments.length} of {allAssignments.length}{" "}
        assignments
      </p>

      {visibleAssignments.length === 0 ? (
        <section className="rounded-2xl border border-border bg-surface p-8">
          <h2 className="text-lg font-semibold text-foreground">
            {allAssignments.length === 0
              ? "No assignments yet"
              : "No matching assignments"}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {allAssignments.length === 0
              ? "Your assignments will appear here when available."
              : "There are no assignments with this status."}
          </p>

          {selectedFilter !== "all" && (
            <button
              type="button"
              onClick={() => selectFilter("all")}
              className="mt-4 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Show all assignments
            </button>
          )}
        </section>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {visibleAssignments.map((assignment) => {
            const isCompleted = assignment.status === "completed";

            return (
              <article
                key={assignment.id}
                className="rounded-2xl border border-border bg-surface p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      isCompleted
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {isCompleted ? "Completed" : "Pending"}
                  </span>

                  <span className="text-sm font-medium text-muted">
                    {assignment.points} points
                  </span>
                </div>

                <h2 className="mt-4 text-lg font-semibold text-foreground">
                <Link
                    href={`/assignments/${encodeURIComponent(assignment.id)}`}
                    className="hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                    {assignment.title}
                </Link>
                </h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {assignment.description}
                </p>

                <p className="mt-4 text-sm text-muted">
                  Due:{" "}
                  <time dateTime={assignment.dueDate}>
                    {dateFormatter.format(new Date(assignment.dueDate))}
                  </time>
                </p>

                <details className="mt-5 rounded-xl border border-border p-4">
                  <summary className="cursor-pointer text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    Assignment requirements
                  </summary>

                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted marker:text-primary">
                    {assignment.requirements.map((requirement, index) => (
                      <li key={`${assignment.id}-${index}`}>
                        {requirement}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 text-xs leading-6 text-muted">
                    Accepted files:{" "}
                    {assignment.acceptedFileTypes
                      .map((type) => `.${type}`)
                      .join(", ")}
                  </p>

                  <p className="text-xs leading-6 text-muted">
                    Maximum files: {assignment.maxFiles}
                    {" · "}
                    Maximum size per file: {assignment.maxFileSizeMb} MB
                  </p>
                </details>

                <Link
                  href={`/courses/${encodeURIComponent(assignment.courseId)}`}
                  className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
                >
                  Open related course →
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}