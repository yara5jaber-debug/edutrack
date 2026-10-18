"use client";

import { useId } from "react";

export default function LanguageSettings() {
  const headingId = useId();
  const selectId = useId();
  const descriptionId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="grid gap-4 border-b border-border pb-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8"
    >
      <div>
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18" />
              <path d="M12 3a18 18 0 0 1 0 18 18 18 0 0 1 0-18Z" />
            </svg>
          </span>

          <h2
            id={headingId}
            className="text-base font-semibold text-foreground"
          >
            Language
          </h2>
        </div>

        <p className="mt-2 text-sm leading-6 text-muted">
          The language used throughout the interface.
        </p>
      </div>

      <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        <div className="max-w-80">
          <label
            htmlFor={selectId}
            className="block text-sm font-medium text-foreground"
          >
            Interface language
          </label>

          <select
            id={selectId}
            defaultValue="en"
            aria-describedby={descriptionId}
            className="mt-1 min-h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <option value="en">English</option>
          </select>

          <p
            id={descriptionId}
            className="mt-2 text-xs leading-5 text-muted"
          >
            More languages are coming soon.
          </p>
        </div>
      </div>
    </section>
  );
}