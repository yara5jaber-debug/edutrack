import { apiRequest } from "@/lib/api";
import type { Enrollment } from "@/types/enrollment";

type EnrollCourseInput = {
  userId: string;
  courseId: string;
};

export async function enrollInCourse({
  userId,
  courseId,
}: EnrollCourseInput): Promise<Enrollment> {
  const params = new URLSearchParams({
    userId,
    courseId,
  });

  const existingEnrollments = await apiRequest<Enrollment[]>(
    `/enrollments?${params.toString()}`,
  );

  const existingEnrollment = existingEnrollments[0];

  if (existingEnrollment) {
    return existingEnrollment;
  }

  return apiRequest<Enrollment>("/enrollments", {
    method: "POST",
    body: JSON.stringify({
      userId,
      courseId,
      enrolledAt: new Date().toISOString(),
    }),
  });
}