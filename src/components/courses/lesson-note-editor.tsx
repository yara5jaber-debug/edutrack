"use client";

import { useId, useState, type FormEvent } from "react";

import {
  useDeleteNote,
  useSaveNote,
} from "@/hooks/use-notes";
import type { Note } from "@/types/note";

type LessonNoteEditorProps = {
  userId: string;
  lessonId: string;
  note: Note | null;
};

const MAX_NOTE_LENGTH = 5000;

const secondaryButtonClassName =
  "min-h-11 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60";

export default function LessonNoteEditor({
  userId,
  lessonId,
  note,
}: LessonNoteEditorProps) {
  const editorId = useId();
  const counterId = `${editorId}-counter`;
  const errorId = `${editorId}-error`;
  const confirmationId = `${editorId}-confirmation`;

  const [content, setContent] = useState(note?.content ?? "");
  const [validationError, setValidationError] = useState("");
  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState(false);

  const saveMutation = useSaveNote(userId);
  const deleteMutation = useDeleteNote(userId);

  const isBusy =
    saveMutation.isPending || deleteMutation.isPending;

  const trimmedContent = content.trim();

  const hasChanges =
    trimmedContent !== (note?.content.trim() ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isBusy || !hasChanges) {
      return;
    }

    setValidationError("");
    setShowDeleteConfirmation(false);
    deleteMutation.reset();

    if (!trimmedContent) {
      setValidationError("Please write a note before saving.");
      return;
    }

    if (trimmedContent.length > MAX_NOTE_LENGTH) {
      setValidationError(
        `Maximum note length is ${MAX_NOTE_LENGTH} characters.`,
      );
      return;
    }

    saveMutation.mutate({
      lessonId,
      content: trimmedContent,
      noteId: note?.id,
    });
  }

  function handleDelete() {
    if (!note || isBusy) {
      return;
    }

    saveMutation.reset();
    setValidationError("");

    deleteMutation.mutate(note.id, {
      onSuccess: () => {
        setContent("");
        setShowDeleteConfirmation(false);
      },
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isBusy}
      className="mt-6 space-y-4"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={editorId}
            className="text-sm font-medium text-foreground"
          >
            Your note
          </label>

          <span className="text-xs text-muted">
            {hasChanges
              ? "Unsaved changes"
              : note
                ? "Saved note"
                : "No saved note yet"}
          </span>
        </div>

        <textarea
          id={editorId}
          value={content}
          rows={7}
          maxLength={MAX_NOTE_LENGTH}
          readOnly={isBusy}
          aria-invalid={Boolean(validationError)}
          aria-describedby={
            validationError
              ? `${counterId} ${errorId}`
              : counterId
          }
          onChange={(event) => {
            setContent(event.target.value);
            setValidationError("");
            setShowDeleteConfirmation(false);
            saveMutation.reset();
            deleteMutation.reset();
          }}
          placeholder="Write key ideas, examples, or questions to revisit..."
          className="mt-3 min-h-48 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm leading-7 text-foreground outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500 read-only:opacity-70"
        />

        <p
          id={counterId}
          className="mt-2 text-right text-xs text-muted tabular-nums"
        >
          {content.length} / {MAX_NOTE_LENGTH} characters
        </p>
      </div>

      {validationError && (
        <p
          id={errorId}
          role="alert"
          className="text-sm text-red-700 dark:text-red-400"
        >
          {validationError}
        </p>
      )}

      {(saveMutation.isError || deleteMutation.isError) && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700 dark:text-red-400"
        >
          {saveMutation.isError
            ? "We could not save your note. Please try again."
            : "We could not delete your note. Please try again."}
        </p>
      )}

      {(saveMutation.isSuccess || deleteMutation.isSuccess) && (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-700"
        >
          {saveMutation.isSuccess
            ? "Your note has been saved."
            : "Your note has been deleted."}
        </p>
      )}

      <div className="flex flex-wrap gap-3 border-t border-border pt-5">
        <button
          type="submit"
          disabled={isBusy || !hasChanges}
          className="min-h-11 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saveMutation.isPending ? "Saving..." : "Save note"}
        </button>

        {note && (
          <button
            type="button"
            disabled={isBusy}
            aria-expanded={showDeleteConfirmation}
            aria-controls={confirmationId}
            onClick={() => {
              setShowDeleteConfirmation(true);
              setValidationError("");
              saveMutation.reset();
              deleteMutation.reset();
            }}
            className="min-h-11 rounded-xl border border-red-200 px-4 py-3 text-sm font-medium text-red-700 transition-colors enabled:hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Delete note
          </button>
        )}
      </div>

      {showDeleteConfirmation && note && (
        <div
          id={confirmationId}
          className="rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <h4 className="text-sm font-semibold text-red-800">
            Delete this note?
          </h4>

          <p className="mt-2 text-sm leading-6 text-red-700">
            The saved note will be removed, and any unsaved edits
            in this editor will be cleared.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleDelete}
              className="min-h-11 rounded-xl bg-red-600 px-4 py-3 text-sm font-medium text-white enabled:hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleteMutation.isPending
                ? "Deleting..."
                : "Confirm delete"}
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => setShowDeleteConfirmation(false)}
              className={secondaryButtonClassName}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </form>
  );
}