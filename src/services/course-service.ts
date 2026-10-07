import { apiRequest, ApiError } from "@/lib/api";
import type { Course } from "@/types/course";

export async function getCourses(): Promise<Course[]> {
  return apiRequest<Course[]>("/courses");
}

export async function getCourseById(
  courseId: string,
): Promise<Course | null> {
  try {
    return await apiRequest<Course>(
      `/courses/${encodeURIComponent(courseId)}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}