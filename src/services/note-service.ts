import { apiRequest } from "@/lib/api";
import type { Note } from "@/types/note";

export type SaveNoteInput = {
  userId: string;
  lessonId: string;
  content: string;
  noteId?: string;
};

export async function getUserNotes(
  userId: string,
): Promise<Note[]> {
  const query = new URLSearchParams({ userId });

  return apiRequest<Note[]>(`/notes?${query.toString()}`);
}

export async function saveLessonNote(
  input: SaveNoteInput,
): Promise<Note> {
  const body = JSON.stringify({
    userId: input.userId,
    lessonId: input.lessonId,
    content: input.content,
    updatedAt: new Date().toISOString(),
  });

  if (input.noteId) {
    return apiRequest<Note>(
      `/notes/${encodeURIComponent(input.noteId)}`,
      {
        method: "PATCH",
        body,
      },
    );
  }

  return apiRequest<Note>("/notes", {
    method: "POST",
    body,
  });
}
export async function deleteLessonNote(
  noteId: string,
): Promise<void> {
  await apiRequest<void>(
    `/notes/${encodeURIComponent(noteId)}`,
    {
      method: "DELETE",
    },
  );
}