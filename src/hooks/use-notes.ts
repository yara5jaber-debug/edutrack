"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  deleteLessonNote,
  getUserNotes,
  saveLessonNote,
  type SaveNoteInput,
} from "@/services/note-service";

import type { Note } from "@/types/note";

export function useNotes(userId: string) {
  return useQuery({
    queryKey: ["notes", userId],
    queryFn: () => getUserNotes(userId),
    enabled: Boolean(userId),
  });
}


export function useSaveNote(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      input: Omit<SaveNoteInput, "userId">,
    ) => saveLessonNote({ ...input, userId }),

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["notes", userId],
        exact: true,
      });
    },

    onSuccess: (updatedNote) => {
      queryClient.setQueryData<Note[]>(
        ["notes", userId],
        (currentNotes) => {
          const notes = currentNotes ?? [];

          const exists = notes.some(
            (note) => note.id === updatedNote.id,
          );

          return exists
            ? notes.map((note) =>
                note.id === updatedNote.id
                  ? updatedNote
                  : note,
              )
            : [...notes, updatedNote];
        },
      );
    },
  });
}
export function useDeleteNote(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteLessonNote,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["notes", userId],
        exact: true,
      });
    },

    onSuccess: (_, deletedNoteId) => {
      queryClient.setQueryData<Note[]>(
        ["notes", userId],
        (currentNotes) =>
          currentNotes?.filter(
            (note) => note.id !== deletedNoteId,
          ),
      );
    },
  });
}