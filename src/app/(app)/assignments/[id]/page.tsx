import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import AssignmentDetails from "@/components/assignments/assignment-details";
import AssignmentSubmissionForm from "@/components/assignments/assignment-submission-form";
import AssignmentSummaryCard from "@/components/assignments/assignment-summary-card";
import SubmissionHistory from "@/components/assignments/submission-history";
import { getCurrentUser } from "@/lib/current-user";
import { getUserAssignment } from "@/services/assignment-service";
import { getCourseById } from "@/services/course-service";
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

  const [course, submissions] = await Promise.all([
    getCourseById(assignment.courseId),
    getAssignmentSubmissions(assignment.id, user.id),
  ]);

  return (
    <div className="space-y-4">
      <Link
        href="/assignments"
        className="inline-flex items-center gap-2 rounded text-sm font-medium text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M19 12H5m6-6-6 6 6 6" />
        </svg>

        Back to assignments
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <AssignmentDetails
            assignment={assignment}
            courseTitle={course?.title}
          />

          {assignment.status === "pending" && (
            <div
              id="assignment-submission"
              className="scroll-mt-24"
            >
              <AssignmentSubmissionForm
                key={`${assignment.id}-${user.id}`}
                assignment={assignment}
                userId={user.id}
                initialSubmission={submissions[0] ?? null}
              />
            </div>
          )}

          <div
            id="submission-history"
            className="scroll-mt-24"
          >
            <SubmissionHistory
              submissions={submissions}
              dueDate={assignment.dueDate}
            />
          </div>
        </div>

        <aside className="min-w-0 lg:sticky lg:top-24">
          <AssignmentSummaryCard
            assignment={assignment}
            hasSubmission={submissions.length > 0}
          />
        </aside>
      </div>
    </div>
  );
}