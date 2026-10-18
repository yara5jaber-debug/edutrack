import Link from "next/link";

import { getCalendarDay } from "@/lib/calendar-date";
import { getAssignmentDisplayStatus } from "@/lib/assignment-status";
import type { Assignment } from "@/types/assignment";

type AssignmentMobileCardsProps = {
  assignments: Assignment[];
  courseNames: Map<string, string>;
  now: number;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Hebron",
});

const statusStyles = {
  completed:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  overdue: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-400",
};

function relativeDueDate(date: Date, now: number) {
  const dueDay = getCalendarDay(date);
  const today = getCalendarDay(new Date(now));
  const days = Math.round(
    (Date.parse(`${dueDay}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) /
      86_400_000,
  );

  if (days === 0) {
    return date.getTime() < now ? "Due earlier today" : "Due today";
  }
  if (days === 1) return "Due tomorrow";
  if (days === -1) return "Due yesterday";
  return days > 0 ? `Due in ${days} days` : `${Math.abs(days)} days overdue`;
}

export default function AssignmentMobileCards({
  assignments,
  courseNames,
  now,
}: AssignmentMobileCardsProps) {
  return (
    <ul aria-label="Assignments" className="space-y-3 md:hidden">
      {assignments.map((assignment) => {
        const status = getAssignmentDisplayStatus(assignment, now);
        const href = `/assignments/${encodeURIComponent(assignment.id)}`;
        const dueDate = new Date(assignment.dueDate);
        const hasValidDate = Number.isFinite(dueDate.getTime());
        const types = assignment.acceptedFileTypes.map((type) =>
          type.startsWith(".") ? type : `.${type}`,
        );

        return (
          <li
            key={assignment.id}
            className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Link
                  href={href}
                  className="rounded text-base font-medium leading-6 text-foreground wrap-anywhere hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {assignment.title}
                </Link>
                <p className="mt-1 text-xs leading-4 text-muted wrap-anywhere">
                  {courseNames.get(assignment.courseId) ?? "Course"}
                  {types.length > 0 && ` · ${types.join(" · ")}`}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-xs leading-none font-medium capitalize ${statusStyles[status]}`}
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current"
                />
                {status}
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="min-w-0 flex-1 text-sm leading-5 text-foreground">
                {hasValidDate ? (
                  <>
                    <time dateTime={assignment.dueDate}>
                      {dateFormatter.format(dueDate)}
                    </time>
                    {status !== "completed" && (
                      <p
                        className={`text-xs leading-4 ${status === "overdue" ? "text-rose-600 dark:text-rose-400" : "text-muted"}`}
                      >
                        {relativeDueDate(dueDate, now)}
                      </p>
                    )}
                  </>
                ) : (
                  <span className="text-muted">No due date</span>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={href}
                  aria-label={`View ${assignment.title}`}
                  className="inline-flex min-h-8 items-center justify-center rounded-lg border border-border bg-surface px-3 py-1 text-sm font-medium text-foreground shadow-sm hover:bg-background focus-visible:outline-2 focus-visible:outline-primary"
                >
                  View
                </Link>
                {status !== "completed" && (
                  <Link
                    href={href}
                    aria-label={`Submit ${assignment.title}`}
                    className="inline-flex min-h-8 items-center justify-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1 text-sm font-medium text-primary hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-primary"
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
                      <path d="M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6" />
                    </svg>
                    Submit
                  </Link>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
