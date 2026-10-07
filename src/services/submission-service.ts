import { apiRequest } from "@/lib/api";
import type { Submission } from "@/types/submission";

export async function getAssignmentSubmissions(
  assignmentId: string,
  userId: string,
): Promise<Submission[]> {
  const query = new URLSearchParams({
    assignmentId,
    userId,
  });

  const submissions = await apiRequest<Submission[]>(
    `/submissions?${query.toString()}`,
  );

  return [...submissions].sort(
    (first, second) =>
      new Date(second.submittedAt).getTime() -
      new Date(first.submittedAt).getTime(),
  );
}
type CreateSubmissionInput = Omit<
  Submission,
  "id" | "submittedAt"
>;

export async function createSubmission(
  input: CreateSubmissionInput,
): Promise<Submission> {
  return apiRequest<Submission>("/submissions", {
    method: "POST",
    body: JSON.stringify({
      ...input,
      submittedAt: new Date().toISOString(),
    }),
  });
}