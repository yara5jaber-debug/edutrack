"use client";

import { useState } from "react";

import CompleteLessonButton from "@/components/courses/complete-lesson-button";
import LessonNotesPanel from "@/components/courses/lesson-notes-panel";
import type { Lesson } from "@/types/lesson";

type LessonContentProps = {
  lesson: Lesson;
  userId: string;
  canGoPrevious: boolean;
  canGoNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

const navigationButtonClassName =
  "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-muted shadow-sm enabled:hover:bg-background enabled:hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50";

export default function LessonContent({
  lesson,
  userId,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
}: LessonContentProps) {
  const [selectedPanel, setSelectedPanel] =
    useState<"about" | "notes">("about");

  return (
    <div className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium text-primary">
          {lesson.module}
        </span>

        <span aria-hidden="true" className="text-muted">
          •
        </span>

        <span className="inline-flex items-center gap-1 text-muted">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            className="size-3.5"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>

          {lesson.duration} min
        </span>
      </div>

      <h2
        id="selected-lesson-title"
        className="mt-2 text-xl font-semibold leading-7 text-foreground"
      >
        {lesson.title}
      </h2>

      <nav
        aria-label="Lesson information"
        className="mt-4 flex gap-4 border-b border-border"
      >
        {(["about", "notes"] as const).map((panel) => (
          <button
            key={panel}
            type="button"
            aria-pressed={selectedPanel === panel}
            onClick={() => setSelectedPanel(panel)}
            className={`inline-flex items-center gap-2 border-b-2 px-2 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary ${
              selectedPanel === panel
                ? "border-primary text-primary"
                : "border-transparent text-muted hover:text-foreground"
            }`}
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
              {panel === "about" ? (
                <>
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z" />
                  <path d="M14 2v6h6M8 12h8M8 16h6" />
                </>
              ) : (
                <>
                  <path d="M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7" />
                  <path d="m16 3 5 5-9 9-5 1 1-5 8-10Z" />
                </>
              )}
            </svg>

            {panel === "about" ? "About" : "My notes"}
          </button>
        ))}
      </nav>

      <div hidden={selectedPanel !== "about"} className="py-4">
        <p className="text-base leading-7 text-muted">
          {lesson.description}
        </p>
      </div>

      <div hidden={selectedPanel !== "notes"} className="pb-5">
        <LessonNotesPanel
          userId={userId}
          lessonId={lesson.id}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-4 border-t border-border pt-5">
        <nav aria-label="Lesson navigation" className="flex gap-2">
          <button
            type="button"
            disabled={!canGoPrevious}
            onClick={onPrevious}
            className={navigationButtonClassName}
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
                <path d="m15 18-6-6 6-6" />
            </svg>
            Previous
          </button>

          <button
            type="button"
            disabled={!canGoNext}
            onClick={onNext}
            className={navigationButtonClassName}
          >
            Next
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
                <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </nav>

        <div className="max-w-full">          
            <CompleteLessonButton
            lesson={lesson}
            userId={userId}
          />
        </div>
      </div>
    </div>
  );
}