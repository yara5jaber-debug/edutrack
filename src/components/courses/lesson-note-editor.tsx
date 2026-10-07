"use client";

import { useState, type FormEvent } from "react";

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

const secondaryButtonClassName =
  "rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60";

export default function LessonNoteEditor({
  userId,
  lessonId,
  note,
}: LessonNoteEditorProps) {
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

    if (trimmedContent.length > 5000) {
      setValidationError("Maximum note length is 5000 characters.");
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
      className="mt-5 space-y-4"
    >
      <div>
        <label
          htmlFor="lesson-note"
          className="block text-sm font-medium text-foreground"
        >
          Your note
        </label>

        <textarea
          id="lesson-note"
          value={content}
          rows={6}
          maxLength={5000}
          readOnly={isBusy}
          aria-invalid={Boolean(validationError)}
          aria-describedby={
            validationError ? "lesson-note-error" : undefined
          }
          onChange={(event) => {
            setContent(event.target.value);
            setValidationError("");
            setShowDeleteConfirmation(false);
            saveMutation.reset();
            deleteMutation.reset();
          }}
          placeholder="Write the key ideas you want to remember..."
          className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm leading-7 text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-red-500"
        />

        <p className="mt-2 text-xs text-muted">
          {content.length} / 5000 characters
        </p>
      </div>

      {validationError && (
        <p
          id="lesson-note-error"
          role="alert"
          className="text-sm text-red-600"
        >
          {validationError}
        </p>
      )}

      {saveMutation.isError && (
        <p role="alert" className="text-sm text-red-600">
          We could not save your note. Please try again.
        </p>
      )}

      {deleteMutation.isError && (
        <p role="alert" className="text-sm text-red-600">
          We could not delete your note. Please try again.
        </p>
      )}

      {saveMutation.isSuccess && (
        <p role="status" className="text-sm text-emerald-700">
          Your note has been saved.
        </p>
      )}

      {deleteMutation.isSuccess && (
        <p role="status" className="text-sm text-emerald-700">
          Your note has been deleted.
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isBusy || !hasChanges}
          className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saveMutation.isPending ? "Saving..." : "Save note"}
        </button>

        {note && (
          <button
            type="button"
            disabled={isBusy}
            aria-expanded={showDeleteConfirmation}
            aria-controls="delete-note-confirmation"
            onClick={() => {
              setShowDeleteConfirmation(true);
              saveMutation.reset();
              deleteMutation.reset();
            }}
            className="rounded-xl border border-red-200 px-4 py-3 text-sm font-medium text-red-700 enabled:hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60"
          >
            Delete note
          </button>
        )}
      </div>

      {showDeleteConfirmation && note && (
        <div
          id="delete-note-confirmation"
          className="rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <p className="text-sm leading-6 text-red-700">
            Delete this note? The saved note will be removed,
            and any unsaved edits in this editor will be cleared.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={isBusy}
              onClick={handleDelete}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white enabled:hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60"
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