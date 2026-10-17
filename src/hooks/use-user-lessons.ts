"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  completeUserLesson,
  getUserCourseLessons,
} from "@/services/user-progress-service";

import type { Lesson } from "@/types/lesson";

export function userLessonsKey(
  userId: string,
  courseId: string,
) {
  return ["user-lessons", userId, courseId] as const;
}

export function useUserLessons(
  courseId: string,
  userId: string,
) {
  return useQuery({
    queryKey: userLessonsKey(userId, courseId),
    queryFn: () => getUserCourseLessons(courseId, userId),
    enabled: Boolean(courseId && userId),
  });
}

export function useCompleteUserLesson(
  courseId: string,
  userId: string,
) {
  const queryClient = useQueryClient();
  const queryKey = userLessonsKey(userId, courseId);

  return useMutation({
    mutationKey: ["complete-user-lesson", userId, courseId],

    scope: {
      id: `complete-user-lesson:${userId}`,
    },

    mutationFn: (lessonId: string) =>
      completeUserLesson({
        userId,
        courseId,
        lessonId,
      }),

    retry: false,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey,
        exact: true,
      });
    },

    onSuccess: (updatedLesson) => {
      queryClient.setQueryData<Lesson[]>(
        queryKey,
        (currentLessons) =>
          currentLessons?.map((lesson) =>
            lesson.id === updatedLesson.id
              ? updatedLesson
              : lesson,
          ),
      );
    },

    onSettled: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey,
          exact: true,
        }),
        queryClient.invalidateQueries({
          queryKey: ["enrollments", userId],
          exact: true,
        }),
        queryClient.invalidateQueries({
          queryKey: ["dashboard-activities", userId],
          exact: true,
        }),
      ]);
    },
  });
}