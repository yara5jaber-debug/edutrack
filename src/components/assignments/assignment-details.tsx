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

export default function AssignmentDetails({
  assignment,
}: AssignmentDetailsProps) {
  const isCompleted = assignment.status === "completed";

  return (
    <div className="space-y-6">
      <Link
        href="/assignments"
        className="inline-block text-sm font-medium text-primary hover:underline"
      >
        ← Back to assignments
      </Link>

      <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              isCompleted
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isCompleted ? "Completed" : "Pending"}
          </span>

          <span className="text-sm text-muted">
            {assignment.points} points
          </span>
        </div>

        <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground">
          {assignment.title}
        </h1>

        <p className="mt-4 leading-7 text-muted">
          {assignment.description}
        </p>

        <p className="mt-5 text-sm text-muted">
          Submission deadline:{" "}
          <time dateTime={assignment.dueDate}>
            {dateFormatter.format(new Date(assignment.dueDate))}
          </time>
        </p>

        <Link
          href={`/courses/${encodeURIComponent(assignment.courseId)}`}
          className="mt-5 inline-block text-sm font-medium text-primary hover:underline"
        >
          Open related course →
        </Link>
      </section>

      <section
        aria-labelledby="requirements-heading"
        className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <h2
          id="requirements-heading"
          className="text-xl font-semibold text-foreground"
        >
          Requirements
        </h2>

        <ul className="mt-5 list-disc space-y-3 pl-5 text-sm leading-7 text-muted marker:text-primary">
          {assignment.requirements.map((requirement, index) => (
            <li key={`${assignment.id}-${index}`}>
              {requirement}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="submission-guidelines-heading"
        className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <h2
          id="submission-guidelines-heading"
          className="text-xl font-semibold text-foreground"
        >
          Submission guidelines
        </h2>

        <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-muted">
              Accepted file types
            </dt>

            <dd className="mt-2 font-medium text-foreground">
              {assignment.acceptedFileTypes
                .map((type) => `.${type}`)
                .join(", ")}
            </dd>
          </div>

          <div>
            <dt className="text-muted">
              Maximum files
            </dt>

            <dd className="mt-2 font-medium text-foreground">
              {assignment.maxFiles}
            </dd>
          </div>

          <div>
            <dt className="text-muted">
              Maximum size per file
            </dt>

            <dd className="mt-2 font-medium text-foreground">
              {assignment.maxFileSizeMb} MB
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}