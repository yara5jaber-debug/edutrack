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
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
        <div>
          <h2
            id="submission-history-heading"
            className="text-xl font-semibold text-foreground"
          >
            Submission history
          </h2>

          <p className="mt-2 text-xs leading-6 text-muted">
            Times are shown in the Palestine time zone.
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
          {submissions.length}{" "}
          {submissions.length === 1 ? "submission" : "submissions"}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {submissions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-background p-6 text-center">
            <h3 className="text-sm font-semibold text-foreground">
              No submissions yet
            </h3>

            <p className="mt-2 text-sm leading-7 text-muted">
              Your saved submissions will appear here.
            </p>
          </div>
        ) : (
          <ol className="space-y-5">
            {submissions.map((submission) => (
              <li
                key={submission.id}
                className="rounded-xl border border-border p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    Saved submission
                  </h3>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                    Recorded
                  </span>
                </div>

                <p className="mt-2 text-xs leading-6 text-muted">
                  <time dateTime={submission.submittedAt}>
                    {dateFormatter.format(
                      new Date(submission.submittedAt),
                    )}
                  </time>
                </p>

                {submission.comment.trim() && (
                  <div className="mt-4 rounded-xl bg-background p-4">
                    <p className="text-xs font-medium text-muted">
                      Submission comment
                    </p>

                    <p className="mt-2 wrap-break-word whitespace-pre-wrap text-sm leading-7 text-foreground">
                      {submission.comment}
                    </p>
                  </div>
                )}

                {submission.files.length > 0 && (
                  <div className="mt-5">
                    <p className="text-xs font-medium text-muted">
                      File details ({submission.files.length})
                    </p>

                    <ul
                      aria-label="Submitted file details"
                      className="mt-3 space-y-2"
                    >
                      {submission.files.map((file, index) => (
                        <li
                          key={`${submission.id}-${index}`}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-background p-4"
                        >
                          <span className="min-w-0 flex-1 wrap-anywhere text-sm font-medium text-foreground">
                            {file.name}
                          </span>

                          <span className="shrink-0 text-xs text-muted tabular-nums">
                            {formatFileSize(file.size)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}

        <p className="mt-5 text-xs leading-6 text-muted">
          This demo stores file details. File contents are not uploaded.
        </p>
      </div>
    </section>
  );
}