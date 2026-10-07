import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import AssignmentDetails from "@/components/assignments/assignment-details";
import AssignmentSubmissionForm from "@/components/assignments/assignment-submission-form";
import SubmissionHistory from "@/components/assignments/submission-history";
import { getCurrentUser } from "@/lib/current-user";
import { getUserAssignment } from "@/services/assignment-service";
import { getAssignmentSubmissions } from "@/services/submission-service";

type AssignmentPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const metadata: Metadata = {
  title: "Assignment details",
};

export default async function AssignmentPage({
  params,
}: AssignmentPageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  const assignment = await getUserAssignment(id, user.id);

  if (!assignment) {
    notFound();
  }

  const submissions = await getAssignmentSubmissions(
    assignment.id,
    user.id,
  );

  return (
    <div className="space-y-6">
      <AssignmentDetails assignment={assignment} />

      {assignment.status === "pending" && (
        <AssignmentSubmissionForm
          assignment={assignment}
          userId={user.id}
          initialSubmission={submissions[0] ?? null}
        />
      )}

      <SubmissionHistory submissions={submissions} />
    </div>
  );
}