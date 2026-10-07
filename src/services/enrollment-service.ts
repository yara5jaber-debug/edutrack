import { apiRequest } from "@/lib/api";
import type { Enrollment } from "@/types/enrollment";

export async function getUserEnrollments(
  userId: string,
): Promise<Enrollment[]> {
  const query = new URLSearchParams({ userId });

  return apiRequest<Enrollment[]>(
    `/enrollments?${query.toString()}`,
  );
}