import Link from "next/link";
import AssignmentMobileCards from "@/components/assignments/assignment-mobile-cards";

import { getCalendarDay } from "@/lib/calendar-date";
import { getAssignmentDisplayStatus } from "@/lib/assignment-status";
import type { Assignment } from "@/types/assignment";

type AssignmentsTableProps = {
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

function getOverdueLabel(dueDate: Date, now: number) {
  const dueDay = getCalendarDay(dueDate);
  const today = getCalendarDay(new Date(now));

  const daysAgo = Math.round(
    (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${dueDay}T00:00:00Z`)) /
      86_400_000,
  );

  if (daysAgo === 0) {
    return "Due earlier today";
  }

  return daysAgo === 1 ? "Due yesterday" : `${daysAgo} days overdue`;
}

function EyeIcon() {
  return (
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
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function AssignmentsTable({
  assignments,
  courseNames,
  now,
}: AssignmentsTableProps) {
  return (
    <>
      <AssignmentMobileCards
        assignments={assignments}
        courseNames={courseNames}
        now={now}
      />
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block">
        <div
          role="region"
          aria-label="Assignments table"
          tabIndex={0}
          className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-primary"
        >
          <table className="w-full min-w-[850px] text-left text-sm">
            <caption className="sr-only">
              Assignments, courses, deadlines, and available actions
            </caption>

            <thead className="border-b border-border bg-background text-xs uppercase text-muted">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Assignment
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Course
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Due date
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {assignments.map((assignment) => {
                const status = getAssignmentDisplayStatus(assignment, now);

                const href = `/assignments/${encodeURIComponent(assignment.id)}`;

                const dueDate = new Date(assignment.dueDate);
                const hasValidDate = Number.isFinite(dueDate.getTime());

                return (
                  <tr
                    key={assignment.id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <th scope="row" className="w-1/3 px-5 py-4 font-normal">
                      <Link
                        href={href}
                        className="rounded font-medium text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {assignment.title}
                      </Link>

                      <p className="mt-1 text-xs text-muted">
                        {assignment.points} points
                        {assignment.acceptedFileTypes.map((type) => (
                          <span key={type}>
                            {" · "}
                            {type.startsWith(".") ? type : `.${type}`}
                          </span>
                        ))}
                      </p>
                    </th>

                    <td className="px-5 py-4 text-muted">
                      <Link
                        href={`/courses/${encodeURIComponent(assignment.courseId)}`}
                        className="rounded hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        {courseNames.get(assignment.courseId) ?? "Open course"}
                      </Link>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {hasValidDate ? (
                        <>
                          <time dateTime={assignment.dueDate}>
                            {dateFormatter.format(dueDate)}
                          </time>

                          {status === "overdue" && (
                            <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                              {getOverdueLabel(dueDate, now)}
                            </p>
                          )}
                        </>
                      ) : (
                        <span className="text-muted">No due date</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${statusStyles[status]}`}
                      >
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-current"
                        />
                        {status}
                      </span>
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={href}
                          aria-label={`View ${assignment.title}`}
                          className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                        >
                          <EyeIcon />
                        </Link>

                        {status !== "completed" && (
                          <Link
                            href={href}
                            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary/10 px-3 text-sm font-medium text-primary hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-primary"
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
                              <path d="M12 16V3m-5 5 5-5 5 5" />
                              <path d="M4 14v6h16v-6" />
                            </svg>
                            Submit
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
