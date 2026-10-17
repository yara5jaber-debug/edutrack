"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { validateSubmissionFiles } from "@/lib/validations/submission";
import { completeAssignment } from "@/services/assignment-service";
import { createSubmission } from "@/services/submission-service";
import type { Assignment } from "@/types/assignment";
import type { Submission } from "@/types/submission";

type AssignmentSubmissionFormProps = {
  assignment: Assignment;
  userId: string;
  initialSubmission: Submission | null;
};

function formatExtension(extension: string) {
  return extension.startsWith(".") ? extension : `.${extension}`;
}

function formatFileSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function AssignmentSubmissionForm({
  assignment,
  userId,
  initialSubmission,
}: AssignmentSubmissionFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const formId = useId();

  const filesId = `${formId}-files`;
  const filesHelpId = `${formId}-files-help`;
  const commentId = `${formId}-comment`;
  const commentHelpId = `${formId}-comment-help`;

  const [files, setFiles] = useState<File[]>([]);
  const [comment, setComment] = useState(
    initialSubmission?.comment ?? "",
  );
  const [savedSubmission, setSavedSubmission] =
    useState<Submission | null>(initialSubmission);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [error, setError] = useState("");

  const fieldsLocked =
    isSubmitting || Boolean(savedSubmission) || isDone;

  const displayedFiles = savedSubmission?.files ?? files;

  const acceptedTypes = assignment.acceptedFileTypes.map(
    formatExtension,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting || isDone) {
      return;
    }

    setError("");

    let submission = savedSubmission;

    if (!submission) {
      const fileError = validateSubmissionFiles(files, assignment);

      if (fileError) {
        setError(fileError);
        return;
      }

      if (comment.trim().length > 2000) {
        setError("Your comment must not exceed 2000 characters.");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (!submission) {
        submission = await createSubmission(
          {
            userId,
            assignmentId: assignment.id,
            comment: comment.trim(),
            files: files.map((file) => ({
              name: file.name,
              size: file.size,
              type: file.type,
            })),
          },
          {
            courseId: assignment.courseId,
            assignmentTitle: assignment.title,
          },
        );

        setSavedSubmission(submission);
      }

      await completeAssignment(
        assignment.id,
        submission.submittedAt,
      );

      setIsDone(true);

      void Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["assignments", userId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["dashboard-activities", userId],
          exact: true,
        }),
      ]);

      router.refresh();
    } catch {
      setError(
        submission
          ? "Your submission was saved, but the assignment status could not be updated. Retry the status update."
          : "We could not confirm your submission. Check your connection and refresh to check the submission history before retrying.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="submit-assignment-heading"
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="border-b border-border p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Share your work
        </p>

        <h2
          id="submit-assignment-heading"
          className="mt-2 text-xl font-semibold text-foreground"
        >
          Submit assignment
        </h2>

        <p className="mt-3 text-sm leading-7 text-muted">
          Demo submission: only file names, sizes, and types are
          saved. File contents are not uploaded.
        </p>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="space-y-5 p-5 sm:p-6"
      >
        <fieldset
          disabled={fieldsLocked}
          className="min-w-0 space-y-6"
        >
          <legend className="sr-only">
            Submission files and comment
          </legend>

          <div className="rounded-xl border border-dashed border-border bg-background p-4 sm:p-5">
            <label
              htmlFor={filesId}
              className="block text-sm font-semibold text-foreground"
            >
              Select your files
            </label>

            <input
              id={filesId}
              type="file"
              multiple={assignment.maxFiles > 1}
              accept={acceptedTypes.join(",")}
              aria-describedby={filesHelpId}
              onChange={(event) => {
                setFiles(Array.from(event.target.files ?? []));
                setError("");
              }}
              className="mt-3 block w-full min-w-0 rounded-xl border border-border bg-surface p-3 text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div
              id={filesHelpId}
              className="mt-3 space-y-1 text-xs leading-6 text-muted"
            >
              <p>
                Up to {assignment.maxFiles}{" "}
                {assignment.maxFiles === 1 ? "file" : "files"},
                {" "}{assignment.maxFileSizeMb} MB per file.
              </p>

              <p className="wrap-break-word">
                Accepted types: {acceptedTypes.join(", ")}
              </p>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor={commentId}
                className="text-sm font-medium text-foreground"
              >
                Comment
              </label>

              <span className="text-xs text-muted">Optional</span>
            </div>

            <textarea
              id={commentId}
              value={comment}
              maxLength={2000}
              rows={5}
              aria-describedby={commentHelpId}
              onChange={(event) => {
                setComment(event.target.value);
                setError("");
              }}
              placeholder="Explain your approach or add a note about your work..."
              className="mt-3 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm leading-7 text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:opacity-60"
            />

            <p
              id={commentHelpId}
              className="mt-2 text-right text-xs text-muted tabular-nums"
            >
              {comment.length} / 2000 characters
            </p>
          </div>
        </fieldset>

        {displayedFiles.length > 0 && (
          <section aria-labelledby={`${formId}-files-heading`}>
            <h3
              id={`${formId}-files-heading`}
              className="text-sm font-semibold text-foreground"
            >
              {savedSubmission ? "Saved files" : "Selected files"}
              {" "}({displayedFiles.length})
            </h3>

            <ul className="mt-3 space-y-2">
              {displayedFiles.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"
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
          </section>
        )}

        {savedSubmission && !isDone && (
          <p
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800"
          >
            Your submission is saved. Only the assignment status
            remains to be updated.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"
          >
            {error}
          </p>
        )}

        {isDone && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-700"
          >
            Your demo submission has been saved successfully.
          </p>
        )}

        <div className="border-t border-border pt-5">
          <button
            type="submit"
            disabled={isSubmitting || isDone}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {isSubmitting
              ? "Saving..."
              : isDone
                ? "Submitted"
                : savedSubmission
                  ? "Retry status update"
                  : "Submit demo"}
          </button>
        </div>
      </form>
    </section>
  );
}