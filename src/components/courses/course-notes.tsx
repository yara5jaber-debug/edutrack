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
        <p className="text-sm text-red-700">
          We could not load your notes. Please try again.
        </p>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => {
            void lessonsQuery.refetch();
            void notesQuery.refetch();
          }}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground enabled:hover:bg-primary-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (lessonsQuery.isPending || notesQuery.isPending) {
    return (
      <p role="status" className="text-sm text-muted">
        Loading your notes...
      </p>
    );
  }

  const lessons = lessonsQuery.data ?? [];

  const selectedLesson =
    lessons.find((lesson) => lesson.id === selectedLessonId) ??
    lessons[0];

  if (!selectedLesson) {
    return null;
  }

  const note =
    notesQuery.data?.find(
      (item) => item.lessonId === selectedLesson.id,
    ) ?? null;

  return (
    <section
      aria-labelledby="course-notes-heading"
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <h2
        id="course-notes-heading"
        className="text-xl font-semibold text-foreground"
      >
        My lesson notes
      </h2>

      <p className="mt-2 text-sm text-muted">
        Choose a lesson to view or edit your note.
      </p>

      <div className="mt-5">
        <label
          htmlFor="note-lesson"
          className="block text-sm font-medium text-foreground"
        >
          Lesson
        </label>

        <select
          id="note-lesson"
          value={selectedLesson.id}
          onChange={(event) =>
            setSelectedLessonId(event.target.value)
          }
          className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.order}. {lesson.title}
            </option>
          ))}
        </select>
      </div>

      <LessonNoteEditor
        key={selectedLesson.id}
        userId={userId}
        lessonId={selectedLesson.id}
        note={note}
      />

      <p className="mt-4 text-xs text-muted">
        Save your changes before switching lessons.
      </p>
    </section>
  );
}