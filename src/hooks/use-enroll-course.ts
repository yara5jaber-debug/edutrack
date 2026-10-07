"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { enrollInCourse } from "@/services/course-enrollment-service";

export function useEnrollCourse(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (courseId: string) =>
      enrollInCourse({ userId, courseId }),

    retry: false,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["enrollments", userId],
        exact: true,
      });
    },
  });
}