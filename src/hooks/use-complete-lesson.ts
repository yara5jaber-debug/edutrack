"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { completeLesson } from "@/services/lesson-service";
import type { Lesson } from "@/types/lesson";

export function useCompleteLesson(courseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: completeLesson,

    retry: false,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["lessons", courseId],
        exact: true,
      });
    },

    onSuccess: (updatedLesson) => {
      queryClient.setQueryData<Lesson[]>(
        ["lessons", courseId],
        (currentLessons) =>
          currentLessons?.map((lesson) =>
            lesson.id === updatedLesson.id
              ? updatedLesson
              : lesson,
          ),
      );
    },
  });
}