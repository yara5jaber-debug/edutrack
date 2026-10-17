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

  return submissions
    .filter(
      (submission) =>
        submission.assignmentId === assignmentId &&
        submission.userId === userId,
    )
    .sort(
      (first, second) =>
        Date.parse(second.submittedAt) -
        Date.parse(first.submittedAt),
    );
}

type CreateSubmissionInput = Omit<
  Submission,
  "id" | "submittedAt"
>;

type SubmissionActivityContext = {
  courseId: string;
  assignmentTitle: string;
};

export async function createSubmission(
  input: CreateSubmissionInput,
  activityContext?: SubmissionActivityContext,
): Promise<Submission> {
  const submission = await apiRequest<Submission>(
    "/submissions",
    {
      method: "POST",
      body: JSON.stringify({
        ...input,
        submittedAt: new Date().toISOString(),
      }),
    },
  );

  if (activityContext) {
    try {
      await apiRequest("/activities", {
        method: "POST",
        body: JSON.stringify({
          id: crypto.randomUUID(),
          userId: submission.userId,
          assignmentId: submission.assignmentId,
          submissionId: submission.id,
          courseId: activityContext.courseId,
          type: "assignment_submitted",
          message: `Submitted ${activityContext.assignmentTitle}`,
          createdAt: submission.submittedAt,
        }),
      });
    } catch (error) {
      // The submission remains saved if activity logging fails.
      console.warn(
        "The submission was saved, but its activity could not be recorded.",
        error,
      );
    }
  }

  return submission;
}