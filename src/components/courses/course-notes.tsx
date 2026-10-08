"use client";

import { useState } from "react";

import LessonNoteEditor from "@/components/courses/lesson-note-editor";
import { useLessons } from "@/hooks/use-lessons";
import { useNotes } from "@/hooks/use-notes";

type CourseNotesProps = {
  courseId: string;
  userId: string;
};

export default function CourseNotes({
  courseId,
  userId,
}: CourseNotesProps) {
  const [selectedLessonId, setSelectedLessonId] = useState("");

  const lessonsQuery = useLessons(courseId);
  const notesQuery = useNotes(userId);

  if (lessonsQuery.isError || notesQuery.isError) {
    const isFetching =
      lessonsQuery.isFetching || notesQuery.isFetching;

    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <h2 className="font-semibold text-red-800">
          Notes are unavailable
        </h2>

        <p className="mt-2 text-sm leading-6 text-red-700">
          We could not load your notes. Please try again.
        </p>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => {
            void lessonsQuery.refetch();
            void notesQuery.refetch();
          }}
          className="mt-4 min-h-11 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (lessonsQuery.isPending || notesQuery.isPending) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-border bg-surface p-6"
      >
        <span className="sr-only">Loading your notes...</span>

        <div
          aria-hidden="true"
          className="space-y-5 motion-safe:animate-pulse"
        >
          <div className="h-6 w-40 rounded bg-border/60" />
          <div className="h-11 rounded-xl bg-border/40" />
          <div className="h-40 rounded-xl bg-border/40" />
        </div>
      </div>
    );
  }

  const lessons = lessonsQuery.data ?? [];
  const notes = notesQuery.data ?? [];

  const selectedLesson =
    lessons.find((lesson) => lesson.id === selectedLessonId) ??
    lessons[0];

  if (!selectedLesson) {
    return null;
  }

  const note =
    notes.find((item) => item.lessonId === selectedLesson.id) ??
    null;

  const lessonIds = new Set(lessons.map((lesson) => lesson.id));

  const notedLessonCount = new Set(
    notes
      .filter((item) => lessonIds.has(item.lessonId))
      .map((item) => item.lessonId),
  ).size;

  return (
    <section
      aria-labelledby="course-notes-heading"
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Capture your ideas
          </p>

          <h2
            id="course-notes-heading"
            className="mt-2 text-xl font-semibold text-foreground"
          >
            My lesson notes
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            Choose a lesson and keep its key ideas in one place.
          </p>
        </div>

        <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
          {notedLessonCount}{" "}
          {notedLessonCount === 1 ? "lesson with notes" : "lessons with notes"}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <label
          htmlFor="note-lesson"
          className="block text-sm font-medium text-foreground"
        >
          Choose a lesson
        </label>

        <select
          id="note-lesson"
          value={selectedLesson.id}
          onChange={(event) =>
            setSelectedLessonId(event.target.value)
          }
          aria-describedby="note-switch-hint"
          className="mt-2 min-h-11 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.order}. {lesson.title}
            </option>
          ))}
        </select>

        <p
          id="note-switch-hint"
          className="mt-2 text-xs leading-6 text-muted"
        >
          Save before switching lessons. Unsaved changes will be lost.
        </p>

        <div className="mt-5 rounded-xl bg-background p-4">
          <p className="text-xs font-medium text-primary">
            {selectedLesson.module}
          </p>

          <h3 className="mt-1 wrap-break-word text-sm font-semibold leading-6 text-foreground">
            {selectedLesson.title}
          </h3>
        </div>

        <LessonNoteEditor
          key={`${userId}-${selectedLesson.id}`}
          userId={userId}
          lessonId={selectedLesson.id}
          note={note}
        />
      </div>
    </section>
  );
}