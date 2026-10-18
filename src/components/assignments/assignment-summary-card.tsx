"use client";

import type { ReactNode } from "react";

import { useCurrentTime } from "@/hooks/use-current-time";
import { getCalendarDay } from "@/lib/calendar-date";
import type { Assignment } from "@/types/assignment";

type AssignmentSummaryCardProps = {
  assignment: Assignment;
  hasSubmission: boolean;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

function SummaryIcon({ children }: { children: ReactNode }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-muted">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        {children}
      </svg>
    </span>
  );
}

function getDueLabel(dueDate: Date, now: number) {
  const difference = Math.round(
    (Date.parse(`${getCalendarDay(dueDate)}T00:00:00Z`) -
      Date.parse(
        `${getCalendarDay(new Date(now))}T00:00:00Z`,
      )) /
      86_400_000,
  );

  if (dueDate.getTime() < now) {
    return difference === 0
      ? "Due earlier today"
      : difference === -1
        ? "Due yesterday"
        : `${Math.abs(difference)} days overdue`;
  }

  if (difference === 0) {
    return "Due today";
  }

  return difference === 1
    ? "Due tomorrow"
    : `Due in ${difference} days`;
}

export default function AssignmentSummaryCard({
  assignment,
  hasSubmission,
}: AssignmentSummaryCardProps) {
  const now = useCurrentTime();
  const dueDate = new Date(assignment.dueDate);
  const hasValidDate = Number.isFinite(dueDate.getTime());
  const isCompleted = assignment.status === "completed";

  return (
    <section
      aria-label="Assignment summary"
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
    >
      <dl className="space-y-5">
        <div className="flex items-start gap-3">
          <SummaryIcon>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 11h18" />
            <path d="M12 14v3l2 1" />
          </SummaryIcon>

          <div className="min-w-0">
            <dt className="text-xs text-muted">Due date</dt>

            <dd className="mt-0.5 text-sm font-medium text-foreground">
              {hasValidDate ? (
                <time dateTime={assignment.dueDate}>
                  {dateFormatter.format(dueDate)}
                </time>
              ) : (
                "No due date"
              )}
            </dd>

            {hasValidDate && now !== null && !isCompleted && (
              <dd
                className={`mt-1 text-xs ${
                  dueDate.getTime() < now
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-muted"
                }`}
              >
                {getDueLabel(dueDate, now)}
              </dd>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <SummaryIcon>
            <circle cx="12" cy="8" r="5" />
            <path d="m9 12-1 9 4-3 4 3-1-9" />
          </SummaryIcon>

          <div>
            <dt className="text-xs text-muted">Points</dt>
            <dd className="mt-0.5 text-sm font-medium">
              {assignment.points} points
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <SummaryIcon>
            <path d="M6 3h12M6 21h12M7 3v4l10 10v4M17 3v4L7 17v4" />
          </SummaryIcon>

          <div>
            <dt className="text-xs text-muted">Status</dt>
            <dd className="mt-0.5 text-sm font-medium">
              {hasSubmission
                ? isCompleted
                  ? "Submitted"
                  : "Submission saved"
                : isCompleted
                  ? "Completed"
                  : "Not submitted yet"}
            </dd>
          </div>
        </div>
      </dl>

      <div className="mt-6 border-t border-border pt-5">
        <h2 className="text-xs font-medium uppercase text-muted">
          Accepted files
        </h2>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          {assignment.acceptedFileTypes.map((type) => (
            <span
              key={type}
              className="rounded-md bg-background px-2 py-1 uppercase text-foreground"
            >
              {type.startsWith(".") ? type : `.${type}`}
            </span>
          ))}

          <span className="rounded-md bg-primary/10 px-2 py-1 text-primary">
            Up to {assignment.maxFiles}{" "}
            {assignment.maxFiles === 1 ? "file" : "files"}
          </span>

          <span className="rounded-md bg-primary/10 px-2 py-1 text-primary">
            Max {assignment.maxFileSizeMb} MB each
          </span>
        </div>
      </div>

      <a
        href={
          isCompleted
            ? "#submission-history"
            : "#assignment-submission"
        }
        className="mt-6 flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M12 16V8m-4 4 4-4 4 4" />
          <path d="M6 17a5 5 0 1 1 1-9 6 6 0 0 1 11 1 4 4 0 0 1 0 8" />
        </svg>

        {isCompleted ? "View submission history" : "Go to submission"}
      </a>
    </section>
  );
}