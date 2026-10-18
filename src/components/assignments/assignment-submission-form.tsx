"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import SubmissionFilePicker from "@/components/assignments/submission-file-picker";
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

const COMMENT_LIMIT = 500;

function UploadIcon() {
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
      <path d="M12 21V11m-4 4 4-4 4 4" />
      <path d="M6 17a5 5 0 1 1 1-9 6 6 0 0 1 11 1 4 4 0 0 1 0 8" />
    </svg>
  );
}

export default function AssignmentSubmissionForm({
  assignment,
  userId,
  initialSubmission,
}: AssignmentSubmissionFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const formId = useId();
  const submittingRef = useRef(false);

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

  function changeFiles(nextFiles: File[]) {
    if (fieldsLocked) {
      return;
    }

    if (nextFiles.length === 0) {
      setFiles([]);
      setError("");
      return;
    }

    const fileError = validateSubmissionFiles(
      nextFiles,
      assignment,
    );

    if (fileError) {
      setError(fileError);
      return;
    }

    setFiles(nextFiles);
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current || isDone) {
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

      if (comment.length > COMMENT_LIMIT) {
        setError("Your comment must not exceed 500 characters.");
        return;
      }
    }

    submittingRef.current = true;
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
      router.refresh();
    } catch {
      setError(
        submission
          ? "Your submission was saved, but the assignment status could not be updated. Retry the status update."
          : "We could not confirm your submission. Refresh and check submission history before retrying.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);

      void Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["assignments", userId],
        }),
        queryClient.invalidateQueries({
          queryKey: ["dashboard-activities", userId],
          exact: true,
        }),
      ]);
    }
  }

  return (
    <section
      aria-labelledby={`${formId}-heading`}
      className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UploadIcon />
        </span>

        <div>
          <h2
            id={`${formId}-heading`}
            className="text-base font-semibold text-foreground"
          >
            Submit your work
          </h2>

          <p className="mt-1 text-sm text-muted">
            Add your files to complete this assignment.
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2 text-xs">
        {assignment.acceptedFileTypes.map((type) => (
          <span
            key={type}
            className="rounded-md bg-background px-2 py-1 uppercase"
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

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        className="mt-5 space-y-5"
      >
        {savedSubmission ? (
          <div className="rounded-xl border border-border bg-background p-4">
            <h3 className="text-sm font-semibold">
              Saved files
            </h3>

            <ul className="mt-3 space-y-2">
              {savedSubmission.files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="wrap-anywhere text-sm text-muted"
                >
                  {file.name}
                  {" · "}
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <SubmissionFilePicker
            assignment={assignment}
            files={files}
            disabled={fieldsLocked}
            onFilesChange={changeFiles}
          />
        )}

        <div>
          <label
            htmlFor={`${formId}-comment`}
            className="text-sm font-medium text-foreground"
          >
            Comment for your instructor{" "}
            <span className="font-normal text-muted">
              (optional)
            </span>
          </label>

          <textarea
            id={`${formId}-comment`}
            value={comment}
            maxLength={COMMENT_LIMIT}
            disabled={fieldsLocked}
            rows={4}
            aria-describedby={`${formId}-comment-count`}
            onChange={(event) => {
              setComment(event.target.value);
              setError("");
            }}
            placeholder="Anything your instructor should know about this submission?"
            className="mt-2 block min-h-28 w-full resize-y rounded-lg border border-border bg-surface px-3 py-2.5 text-sm leading-6 text-foreground shadow-sm placeholder:text-muted focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          />

          <p
            id={`${formId}-comment-count`}
            className="mt-2 text-right text-xs text-muted tabular-nums"
          >
            {comment.length}/{COMMENT_LIMIT}
          </p>
        </div>

        <p className="text-xs leading-5 text-muted">
          Demo: file names, sizes, and types are saved.
          File contents are not uploaded.
        </p>

        {savedSubmission && !isDone && !isSubmitting && (
          <p
            role="status"
            className="rounded-lg bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400"
          >
            Your submission is saved. Only the assignment status
            remains to be updated.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-400"
          >
            {error}
          </p>
        )}

        {isDone && (
          <p
            role="status"
            className="rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400"
          >
            Your submission has been saved successfully.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <p role="status" className="text-xs text-muted">
            {isSubmitting
              ? "Saving your submission..."
              : !savedSubmission && files.length === 0
                ? "Add at least one file to submit."
                : ""}
          </p>

          <button
            type="submit"
            disabled={
              isSubmitting ||
              isDone ||
              (!savedSubmission && files.length === 0)
            }
            className="ml-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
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
              <path d="m22 2-7 20-4-9-9-4 20-7Z" />
              <path d="M22 2 11 13" />
            </svg>

            {isSubmitting
              ? "Saving..."
              : isDone
                ? "Submitted"
                : savedSubmission
                  ? "Retry status update"
                  : "Submit assignment"}
          </button>
        </div>
      </form>
    </section>
  );
}