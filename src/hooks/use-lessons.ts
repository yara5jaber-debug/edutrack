"use client";

import { useQuery } from "@tanstack/react-query";
import { getCourseLessons } from "@/services/lesson-service";

export function useLessons(courseId: string) {
  return useQuery({
    queryKey: ["lessons", courseId],
    queryFn: () => getCourseLessons(courseId),
    enabled: Boolean(courseId),
  });
}