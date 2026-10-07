import { apiRequest } from "@/lib/api";
import type { Lesson } from "@/types/lesson";

export async function getCourseLessons(
  courseId: string,
): Promise<Lesson[]> {
  const query = new URLSearchParams({ courseId });

  const lessons = await apiRequest<Lesson[]>(
    `/lessons?${query.toString()}`,
  );

  return [...lessons].sort(
    (first, second) => first.order - second.order,
  );
}


export async function completeLesson(
  lessonId: string,
): Promise<Lesson> {
  return apiRequest<Lesson>(
    `/lessons/${encodeURIComponent(lessonId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        completed: true,
        completedAt: new Date().toISOString(),
      }),
    },
  );
}