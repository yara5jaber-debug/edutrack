"use client";

import { useState, type FormEvent } from "react";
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

export default function AssignmentSubmissionForm({
  assignment,
  userId,
  initialSubmission,
}: AssignmentSubmissionFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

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
        submission = await createSubmission({
          userId,
          assignmentId: assignment.id,
          comment: comment.trim(),
          files: files.map((file) => ({
            name: file.name,
            size: file.size,
            type: file.type,
          })),
        });

        setSavedSubmission(submission);
      }

      await completeAssignment(
        assignment.id,
        submission.submittedAt,
      );

      setIsDone(true);

      void queryClient.invalidateQueries({
        queryKey: ["assignments", userId],
      });

      router.refresh();
    } catch {
      setError(
        submission
          ? "Your submission was saved, but the assignment status could not be updated. Retry the status update."
          : "We could not confirm your submission. Please check your connection and refresh to check the submission history before retrying.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-labelledby="submit-assignment-heading"
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <h2
        id="submit-assignment-heading"
        className="text-xl font-semibold text-foreground"
      >
        Submit assignment
      </h2>

      <p className="mt-2 text-sm leading-6 text-muted">
        Demo submission: file names, sizes, and types are saved.
        File contents are not uploaded.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 space-y-5"
      >
        <fieldset disabled={fieldsLocked} className="space-y-5">
          <legend className="sr-only">
            Submission files and comment
          </legend>

          <div>
            <label
              htmlFor="assignment-files"
              className="block text-sm font-medium text-foreground"
            >
              Select files
            </label>

            <input
              id="assignment-files"
              type="file"
              multiple={assignment.maxFiles > 1}
              accept={assignment.acceptedFileTypes
                .map((extension) => `.${extension}`)
                .join(",")}
              aria-describedby="assignment-files-help"
              onChange={(event) => {
                setFiles(Array.from(event.target.files ?? []));
                setError("");
              }}
              className="mt-2 block w-full rounded-xl border border-border p-3 text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:font-medium file:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />

            <p
              id="assignment-files-help"
              className="mt-2 text-xs leading-6 text-muted"
            >
              Up to {assignment.maxFiles} files,{" "}
              {assignment.maxFileSizeMb} MB per file.
              Accepted:{" "}
              {assignment.acceptedFileTypes
                .map((extension) => `.${extension}`)
                .join(", ")}
            </p>

            {files.length > 0 && (
              <ul
                aria-label="Selected files"
                className="mt-3 space-y-2"
              >
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${index}`}
                    className="break-all rounded-lg bg-background p-3 text-sm text-muted"
                  >
                    {file.name}
                    {" · "}
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <label
              htmlFor="assignment-comment"
              className="block text-sm font-medium text-foreground"
            >
              Comment (optional)
            </label>

            <textarea
              id="assignment-comment"
              value={comment}
              maxLength={2000}
              rows={4}
              onChange={(event) => {
                setComment(event.target.value);
                setError("");
              }}
              placeholder="Add a note about your work..."
              className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </div>
        </fieldset>

        {savedSubmission && !isDone && (
          <p role="status" className="text-sm text-muted">
            Submission saved. Only the assignment status remains
            to be updated.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        {isDone && (
          <p role="status" className="text-sm text-emerald-700">
            Your demo submission has been saved successfully.
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || isDone}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Saving..."
            : isDone
              ? "Submitted"
              : savedSubmission
                ? "Retry status update"
                : "Submit demo"}
        </button>
      </form>
    </section>
  );
}