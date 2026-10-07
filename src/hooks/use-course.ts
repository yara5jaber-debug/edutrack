"use client";

import { useQuery } from "@tanstack/react-query";
import { getCourseById } from "@/services/course-service";

export function useCourse(courseId: string) {
  return useQuery({
    queryKey: ["courses", "detail", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: Boolean(courseId),
  });
}