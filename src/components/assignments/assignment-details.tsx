import Link from "next/link";

import type { Assignment } from "@/types/assignment";

type AssignmentDetailsProps = {
  assignment: Assignment;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Hebron",
});

const focusClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

export default function AssignmentDetails({
  assignment,
}: AssignmentDetailsProps) {
  const isCompleted = assignment.status === "completed";

  return (
    <div className="space-y-6">
      <Link
        href="/assignments"
        className={`inline-flex items-center gap-2 rounded text-sm font-medium text-primary hover:underline ${focusClassName}`}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M19 12H5m6-6-6 6 6 6" />
        </svg>

        Back to assignments
      </Link>

      <section
        aria-labelledby="assignment-title"
        className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              isCompleted
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isCompleted ? "Completed" : "Pending"}
          </span>

          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
            {assignment.points} points
          </span>
        </div>

        <h1
          id="assignment-title"
          className="mt-5 wrap-break-word text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl"
        >
          {assignment.title}
        </h1>

        <p className="mt-4 wrap-break-word whitespace-pre-line text-sm leading-7 text-muted">
          {assignment.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-5 border-t border-border pt-5">
          <div>
            <p className="text-xs font-medium text-muted">
              Submission deadline
            </p>

            <p className="mt-2 text-sm font-semibold text-foreground">
              <time dateTime={assignment.dueDate}>
                {dateFormatter.format(new Date(assignment.dueDate))}
              </time>
            </p>

            <p className="mt-1 text-xs leading-6 text-muted">
              Times are shown in the Palestine time zone.
            </p>
          </div>

          <Link
            href={`/courses/${encodeURIComponent(assignment.courseId)}`}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl border border-border px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary/5 ${focusClassName}`}
          >
            Open related course
          </Link>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section
          aria-labelledby="assignment-requirements-heading"
          className="min-w-0 rounded-2xl border border-border bg-surface p-6"
        >
          <h2
            id="assignment-requirements-heading"
            className="text-xl font-semibold text-foreground"
          >
            What you need to submit
          </h2>

          {assignment.requirements.length > 0 ? (
            <ol className="mt-5 list-decimal space-y-4 pl-5 text-sm leading-7 text-muted marker:font-semibold marker:text-primary">
              {assignment.requirements.map((requirement, index) => (
                <li
                  key={`${assignment.id}-${index}`}
                  className="wrap-break-word pl-1"
                >
                  {requirement}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-sm leading-7 text-muted">
              Follow the instructions in the assignment description.
            </p>
          )}
        </section>

        <section
          aria-labelledby="submission-guidelines-heading"
          className="min-w-0 rounded-2xl border border-border bg-surface p-6"
        >
          <h2
            id="submission-guidelines-heading"
            className="text-lg font-semibold text-foreground"
          >
            File guidelines
          </h2>

          <dl className="mt-5 space-y-5">
            <div>
              <dt className="text-xs text-muted">
                Accepted file types
              </dt>

              <dd className="mt-2 wrap-break-word text-sm font-medium text-foreground">
                {assignment.acceptedFileTypes
                  .map((type) =>
                    type.startsWith(".") ? type : `.${type}`,
                  )
                  .join(", ")}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-muted">
                Maximum number of files
              </dt>

              <dd className="mt-2 text-sm font-medium text-foreground">
                {assignment.maxFiles}
              </dd>
            </div>

            <div>
              <dt className="text-xs text-muted">
                Maximum size per file
              </dt>

              <dd className="mt-2 text-sm font-medium text-foreground">
                {assignment.maxFileSizeMb} MB
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}