import Link from "next/link";

import type { Assignment } from "@/types/assignment";

type AssignmentDetailsProps = {
  assignment: Assignment;
  courseTitle?: string;
};

export default function AssignmentDetails({
  assignment,
  courseTitle,
}: AssignmentDetailsProps) {
  const isCompleted = assignment.status === "completed";

  return (
    <section
      aria-labelledby="assignment-title"
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
          isCompleted
            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
            : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400"
        }`}
      >
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-current"
        />

        {isCompleted ? "Completed" : "Pending"}
      </span>

      <h1
        id="assignment-title"
        className="mt-4 wrap-break-word text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl"
      >
        {assignment.title}
      </h1>

      <Link
        href={`/courses/${encodeURIComponent(assignment.courseId)}`}
        className="mt-2 inline-flex items-center gap-2 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4 shrink-0"
        >
          <path d="M12 5v16" />
          <path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2" />
          <path d="M12 5c3-2 7-2 10-1v15c-3-1-7-1-10 2" />
        </svg>

        {courseTitle ?? "Open related course"}
      </Link>

      <div className="mt-8">
        <h2 className="text-base font-semibold text-foreground">
          Description
        </h2>

        <p className="mt-2 wrap-break-word whitespace-pre-line text-base leading-7 text-muted">
          {assignment.description}
        </p>
      </div>

      <div className="mt-8">
        <h2 className="text-base font-semibold text-foreground">
          Requirements
        </h2>

        {assignment.requirements.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {assignment.requirements.map((requirement, index) => (
              <li
                key={`${assignment.id}-${index}`}
                className="flex items-start gap-3 text-sm leading-6 text-foreground"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  className="mt-1 size-4 shrink-0 text-primary"
                >
                  <circle cx="10" cy="10" r="8" />
                  <circle
                    cx="10"
                    cy="10"
                    r="1.5"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>

                <span className="min-w-0 wrap-break-word">
                  {requirement}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm leading-6 text-muted">
            Follow the instructions in the description.
          </p>
        )}
      </div>
    </section>
  );
}