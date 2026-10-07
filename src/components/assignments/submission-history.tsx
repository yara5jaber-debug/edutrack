import type { Submission } from "@/types/submission";

type SubmissionHistoryProps = {
  submissions: Submission[];
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Hebron",
});

function formatFileSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function SubmissionHistory({
  submissions,
}: SubmissionHistoryProps) {
  return (
    <section
      aria-labelledby="submission-history-heading"
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <h2
        id="submission-history-heading"
        className="text-xl font-semibold text-foreground"
      >
        Submission history
      </h2>

      {submissions.length === 0 ? (
        <p className="mt-4 text-sm text-muted">
          You have not submitted this assignment yet.
        </p>
      ) : (
        <ol className="mt-5 space-y-5">
          {submissions.map((submission) => (
            <li
              key={submission.id}
              className="rounded-xl border border-border p-5"
            >
              <p className="text-sm font-medium text-foreground">
                Submitted on{" "}
                <time dateTime={submission.submittedAt}>
                  {dateFormatter.format(
                    new Date(submission.submittedAt),
                  )}
                </time>
              </p>

              {submission.comment.trim() && (
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-muted">
                  {submission.comment}
                </p>
              )}

              {submission.files.length > 0 && (
                <ul
                  aria-label="Submitted file details"
                  className="mt-4 space-y-3"
                >
                  {submission.files.map((file, index) => (
                    <li
                      key={`${submission.id}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background px-4 py-3"
                    >
                      <span className="min-w-0 break-all text-sm font-medium text-foreground">
                        {file.name}
                      </span>

                      <span className="shrink-0 text-xs text-muted">
                        {formatFileSize(file.size)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}

      <p className="mt-5 text-xs leading-6 text-muted">
        This demo stores file details. File contents are not uploaded.
      </p>
    </section>
  );
}