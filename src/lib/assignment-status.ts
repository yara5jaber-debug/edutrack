import type { Assignment } from "@/types/assignment";

export type AssignmentDisplayStatus =
  | "pending"
  | "completed"
  | "overdue";

export function getAssignmentDisplayStatus(
  assignment: Assignment,
  now: number,
): AssignmentDisplayStatus {
  if (assignment.status === "completed") {
    return "completed";
  }

  const dueTime = Date.parse(assignment.dueDate);

  return Number.isFinite(dueTime) && dueTime < now
    ? "overdue"
    : "pending";
}