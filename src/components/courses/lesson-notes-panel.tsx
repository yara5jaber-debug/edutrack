"use client";

import { useQuery } from "@tanstack/react-query";

import LessonNoteEditor from "@/components/courses/lesson-note-editor";
import { getUserNotes } from "@/services/note-service";

type LessonNotesPanelProps = {
  userId: string;
  lessonId: string;
};

export default function LessonNotesPanel({
  userId,
  lessonId,
}: LessonNotesPanelProps) {
  const notesQuery = useQuery({
    queryKey: ["notes", userId],
    queryFn: () => getUserNotes(userId),
    enabled: Boolean(userId),
  });

  if (notesQuery.isError) {
    return (
      <div role="alert" className="py-5">
        <p className="text-sm text-muted">
          We could not load your notes.
        </p>

        <button
          type="button"
          disabled={notesQuery.isFetching}
          onClick={() => void notesQuery.refetch()}
          className="mt-3 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {notesQuery.isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (notesQuery.isPending) {
    return (
      <p role="status" className="py-5 text-sm text-muted">
        Loading your notes...
      </p>
    );
  }

  const note =
    notesQuery.data.find(
      (item) =>
        item.userId === userId &&
        item.lessonId === lessonId,
    ) ?? null;

  return (
    <LessonNoteEditor
      key={`${userId}-${lessonId}-${note?.id ?? "new"}`}
      userId={userId}
      lessonId={lessonId}
      note={note}
    />
  );
}