import { apiRequest, ApiError } from "@/lib/api";
import type { Assignment } from "@/types/assignment";

export async function getUserAssignments(
  userId: string,
): Promise<Assignment[]> {
  const query = new URLSearchParams({ userId });

  const assignments = await apiRequest<Assignment[]>(
    `/assignments?${query.toString()}`,
  );

  return [...assignments].sort(
    (first, second) =>
      new Date(first.dueDate).getTime() -
      new Date(second.dueDate).getTime(),
  );
}



export async function getUserAssignment(
  assignmentId: string,
  userId: string,
): Promise<Assignment | null> {
  try {
    const assignment = await apiRequest<Assignment>(
      `/assignments/${encodeURIComponent(assignmentId)}`,
    );

    if (assignment.userId !== userId) {
      return null;
    }

    return assignment;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}
export async function completeAssignment(
  assignmentId: string,
  completedAt: string,
): Promise<void> {
  await apiRequest<unknown>(
    `/assignments/${encodeURIComponent(assignmentId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        status: "completed",
        completedAt,
      }),
    },
  );
}