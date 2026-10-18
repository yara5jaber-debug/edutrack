"use client";

import { useId, useRef, useState } from "react";

import type { Assignment } from "@/types/assignment";

type SubmissionFilePickerProps = {
  assignment: Assignment;
  files: File[];
  disabled: boolean;
  onFilesChange: (files: File[]) => void;
};

export default function SubmissionFilePicker({
  assignment,
  files,
  disabled,
  onFilesChange,
}: SubmissionFilePickerProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  function addFiles(incoming: File[]) {
    if (disabled || incoming.length === 0) {
      return;
    }

    const uniqueFiles = new Map<string, File>();

    for (const file of [...files, ...incoming]) {
      uniqueFiles.set(
        `${file.name}:${file.size}:${file.lastModified}`,
        file,
      );
    }

    onFilesChange([...uniqueFiles.values()]);
  }

  return (
    <div>
      <div
        onDragOver={(event) => {
          event.preventDefault();

          if (!disabled) {
            event.dataTransfer.dropEffect = "copy";
            setIsDragging(true);
          }
        }}
        onDragLeave={(event) => {
          const nextTarget = event.relatedTarget;

          if (
            !(nextTarget instanceof Node) ||
            !event.currentTarget.contains(nextTarget)
          ) {
            setIsDragging(false);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          addFiles(Array.from(event.dataTransfer.files));
        }}
        className={`flex min-h-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-primary ${
          disabled
            ? "border-border bg-background opacity-60"
            : isDragging
              ? "border-primary bg-primary/10"
              : "border-border bg-background/60"
        }`}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={assignment.maxFiles > 1}
          accept={assignment.acceptedFileTypes
            .map((type) =>
              type.startsWith(".") ? type : `.${type}`,
            )
            .join(",")}
          disabled={disabled}
          aria-label="Choose assignment files"
          className="sr-only"
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.currentTarget.value = "";
          }}
        />

        <span
          aria-hidden="true"
          className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-lg shadow-primary/20"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-7"
          >
            <path d="M12 21V11m-4 4 4-4 4 4" />
            <path d="M6 17a5 5 0 1 1 1-9 6 6 0 0 1 11 1 4 4 0 0 1 0 8" />
          </svg>
        </span>

        <p className="mt-3 text-sm font-semibold text-foreground">
          Drag &amp; drop files here
        </p>

        <p className="mt-1 text-sm text-muted">
          or{" "}
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="rounded font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed"
          >
            browse your computer
          </button>
        </p>
      </div>

      {files.length > 0 && (
        <ul aria-label="Selected files" className="mt-4 space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="flex items-center gap-3 rounded-lg border border-border p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="wrap-anywhere text-sm font-medium">
                  {file.name}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() =>
                  onFilesChange(
                    files.filter((_, fileIndex) => fileIndex !== index),
                  )
                }
                aria-label={`Remove ${file.name}`}
                className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  className="size-4"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}