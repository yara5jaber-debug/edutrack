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

const focusClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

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

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <h2 className="font-semibold text-red-800">
          Assignments are unavailable
        </h2>

        <p className="mt-2 text-sm leading-6 text-red-700">
          We could not load your assignments. Please try again.
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className={`mt-4 min-h-11 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground enabled:hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 ${focusClassName}`}
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (isPending) {
    return (
      <div role="status">
        <span className="sr-only">
          Loading your assignments...
        </span>

        <div
          aria-hidden="true"
          className="grid gap-5 lg:grid-cols-2"
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="space-y-5 rounded-2xl border border-border bg-surface p-6 motion-safe:animate-pulse"
            >
              <div className="h-6 w-24 rounded-full bg-border/60" />
              <div className="h-6 w-3/4 rounded bg-border/60" />
              <div className="h-16 rounded-xl bg-border/40" />
              <div className="h-11 rounded-xl bg-border/40" />
            </div>
          ))}
        </div>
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
      label: "All assignments",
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
        className="flex flex-wrap gap-3 rounded-2xl border border-border bg-surface p-4"
      >
        {filters.map((filter) => {
          const isSelected = selectedFilter === filter.value;

          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => selectFilter(filter.value)}
              aria-pressed={isSelected}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${focusClassName} ${
                isSelected
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted hover:bg-background hover:text-foreground"
              }`}
            >
              {filter.label}

              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  isSelected
                    ? "bg-white/20"
                    : "bg-background text-foreground"
                }`}
              >
                {filter.count}
              </span>
            </button>
          );
        })}
      </div>

      <p role="status" className="text-sm text-muted">
        Showing{" "}
        <span className="font-semibold text-foreground">
          {visibleAssignments.length}
        </span>{" "}
        of {allAssignments.length} assignments
      </p>

      {visibleAssignments.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {allAssignments.length === 0
              ? "No assignments yet"
              : "No matching assignments"}
          </h2>

          <p className="mt-3 text-sm leading-7 text-muted">
            {allAssignments.length === 0
              ? "Your assignments will appear here when available."
              : "There are no assignments with this status."}
          </p>

          {selectedFilter !== "all" && (
            <button
              type="button"
              onClick={() => selectFilter("all")}
              className={`mt-5 rounded text-sm font-medium text-primary hover:underline ${focusClassName}`}
            >
              Show all assignments
            </button>
          )}
        </section>
      ) : (
        <ul className="grid gap-5 lg:grid-cols-2">
          {visibleAssignments.map((assignment) => {
            const isCompleted = assignment.status === "completed";
            const assignmentHref =
              `/assignments/${encodeURIComponent(assignment.id)}`;

            return (
              <li key={assignment.id} className="min-w-0">
                <article className="learning-card flex h-full flex-col rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        isCompleted
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isCompleted ? "Completed" : "Pending"}
                    </span>

                    <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted">
                      {assignment.points} points
                    </span>
                  </div>

                  <h2 className="mt-4 wrap-break-word text-lg font-semibold leading-7 text-foreground">
                    <Link
                      href={assignmentHref}
                      className={`rounded hover:text-primary ${focusClassName}`}
                    >
                      {assignment.title}
                    </Link>
                  </h2>

                  <p className="mt-3 wrap-break-word text-sm leading-7 text-muted">
                    {assignment.description}
                  </p>

                  <div className="mt-5 rounded-xl bg-background p-4">
                    <p className="text-xs text-muted">
                      Submission deadline
                    </p>

                    <p className="mt-1 text-sm font-semibold text-foreground">
                      <time dateTime={assignment.dueDate}>
                        {dateFormatter.format(
                          new Date(assignment.dueDate),
                        )}
                      </time>
                    </p>
                  </div>

                  <details className="mt-5 rounded-xl border border-border p-4">
                    <summary
                      className={`cursor-pointer text-sm font-medium text-foreground ${focusClassName}`}
                    >
                      Assignment requirements
                    </summary>

                    <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted marker:text-primary">
                      {assignment.requirements.map(
                        (requirement, index) => (
                          <li
                            key={`${assignment.id}-${index}`}
                            className="wrap-break-word"
                          >
                            {requirement}
                          </li>
                        ),
                      )}
                    </ul>

                    <div className="mt-4 space-y-1 text-xs leading-6 text-muted">
                      <p>
                        Accepted files:{" "}
                        {assignment.acceptedFileTypes
                          .map((type) =>
                            type.startsWith(".") ? type : `.${type}`,
                          )
                          .join(", ")}
                      </p>

                      <p>Maximum files: {assignment.maxFiles}</p>

                      <p>
                        Maximum size per file:{" "}
                        {assignment.maxFileSizeMb} MB
                      </p>
                    </div>
                  </details>

                  <div className="mt-auto pt-5">
                    <Link
                      href={assignmentHref}
                      className={`inline-flex min-h-11 w-full items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${focusClassName} ${
                        isCompleted
                          ? "border border-border text-foreground hover:bg-background"
                          : "bg-primary text-primary-foreground hover:bg-primary-hover"
                      }`}
                    >
                      {isCompleted
                        ? "View assignment"
                        : "Open assignment"}

                      <span className="sr-only">
                        : {assignment.title}
                      </span>
                    </Link>

                    <Link
                      href={`/courses/${encodeURIComponent(assignment.courseId)}`}
                      className={`mt-4 inline-block rounded text-sm font-medium text-primary hover:underline ${focusClassName}`}
                    >
                      Open related course
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}