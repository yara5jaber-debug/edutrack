"use client";

import { useCurrentTime } from "@/hooks/use-current-time";
import type { Submission } from "@/types/submission";

type SubmissionHistoryProps = {
  submissions: Submission[];
  dueDate?: string;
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

const relativeFormatter = new Intl.RelativeTimeFormat("en-US", {
  numeric: "always",
});

function getRelativeTime(timestamp: number, now: number) {
  const seconds = Math.max(0, (now - timestamp) / 1000);

  if (seconds < 60) {
    return "just now";
  }

  if (seconds < 3600) {
    return relativeFormatter.format(
      -Math.floor(seconds / 60),
      "minute",
    );
  }

  if (seconds < 86_400) {
    return relativeFormatter.format(
      -Math.floor(seconds / 3600),
      "hour",
    );
  }

  const days = Math.floor(seconds / 86_400);

  if (days < 30) {
    return relativeFormatter.format(-days, "day");
  }

  if (days < 365) {
    return relativeFormatter.format(
      -Math.floor(days / 30),
      "month",
    );
  }

  return relativeFormatter.format(
    -Math.floor(days / 365),
    "year",
  );
}

function FileIcon() {
  return (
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
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M8 13h8M8 17h6" />
    </svg>
  );
}

export default function SubmissionHistory({
  submissions,
  dueDate,
}: SubmissionHistoryProps) {
  const now = useCurrentTime();
  const deadline = dueDate ? Date.parse(dueDate) : NaN;

  const sortedSubmissions = [...submissions].sort(
    (first, second) =>
      Date.parse(second.submittedAt) -
      Date.parse(first.submittedAt),
  );

  if (sortedSubmissions.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="submission-history-heading"
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
          >
            <path d="M12 21V11m-4 4 4-4 4 4" />
            <path d="M6 17a5 5 0 1 1 1-9 6 6 0 0 1 11 1 4 4 0 0 1 0 8" />
          </svg>
        </span>

        <div>
          <h2
            id="submission-history-heading"
            className="text-base font-semibold text-foreground"
          >
            Your submission
          </h2>

          <p className="mt-1 text-sm text-muted">
            Your submission details have been saved.
          </p>
        </div>
      </div>

      <ol className="mt-5 space-y-8">
        {sortedSubmissions.map((submission) => {
          const submittedAt = Date.parse(submission.submittedAt);
          const hasValidDate = Number.isFinite(submittedAt);

          const canCompareDeadline =
            hasValidDate && Number.isFinite(deadline);

          const isOnTime =
            canCompareDeadline && submittedAt <= deadline;

          return (
            <li
              key={submission.id}
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-emerald-500/10 p-4">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8 12 3 3 5-6" />
                  </svg>
                </span>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-foreground">
                    Submitted
                    {hasValidDate && now !== null
                      ? ` ${getRelativeTime(submittedAt, now)}`
                      : ""}
                  </h3>

                  <p className="mt-1 text-sm text-muted">
                    {hasValidDate ? (
                      <time dateTime={submission.submittedAt}>
                        {dateFormatter.format(new Date(submittedAt))}
                      </time>
                    ) : (
                      "Submission date unavailable"
                    )}
                  </p>
                </div>

                {canCompareDeadline && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                      isOnTime
                        ? "border-emerald-500/25 text-emerald-700 dark:text-emerald-400"
                        : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {isOnTime ? "On time" : "Late"}
                  </span>
                )}
              </div>

              {submission.files.length > 0 && (
                <ul
                  aria-label="Submitted file details"
                  className="space-y-3"
                >
                  {submission.files.map((file, index) => {
                    const isPdf = file.name
                      .toLowerCase()
                      .endsWith(".pdf");

                    return (
                      <li
                        key={`${submission.id}-${index}`}
                        className="flex items-center gap-3 rounded-xl border border-border p-3"
                      >
                        <span
                          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                            isPdf
                              ? "bg-rose-500/10 text-rose-600"
                              : "bg-primary/10 text-primary"
                          }`}
                        >
                          <FileIcon />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="wrap-anywhere text-sm font-medium text-foreground">
                            {file.name}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {(file.size / (1024 * 1024)).toFixed(1)} MB
                          </p>
                        </div>

                        <span
                          aria-label="File details saved"
                          title="File details saved"
                          className="shrink-0 text-emerald-700 dark:text-emerald-400"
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
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h5" />
                            <path d="M14 2v6h6V8l-6-6Z" />
                            <path d="m14 17 3 3 5-6" />
                          </svg>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              {submission.comment.trim() && (
                <div className="rounded-xl border-l-4 border-primary/40 bg-background px-4 py-3">
                  <p className="text-xs text-muted">
                    Your comment
                  </p>

                  <p className="mt-1 wrap-break-word whitespace-pre-wrap text-sm leading-6 text-foreground">
                    {submission.comment}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <p className="mt-5 text-xs leading-5 text-muted">
        Demo: file details are saved. File contents are not uploaded.
      </p>
    </section>
  );
}