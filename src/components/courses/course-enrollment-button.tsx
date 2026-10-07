"use client";

import { useEnrollCourse } from "@/hooks/use-enroll-course";
import { useEnrollments } from "@/hooks/use-enrollments";

type CourseEnrollmentButtonProps = {
  userId: string;
  courseId: string;
};

export default function CourseEnrollmentButton({
  userId,
  courseId,
}: CourseEnrollmentButtonProps) {
  const enrollmentsQuery = useEnrollments(userId);
  const enrollMutation = useEnrollCourse(userId);

  if (enrollmentsQuery.isError) {
    return (
      <div role="alert" className="space-y-3">
        <p className="text-sm text-red-700">
          We could not check your enrollment.
        </p>

        <button
          type="button"
          disabled={enrollmentsQuery.isFetching}
          onClick={() => void enrollmentsQuery.refetch()}
          className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {enrollmentsQuery.isFetching
            ? "Checking..."
            : "Try again"}
        </button>
      </div>
    );
  }

  if (enrollmentsQuery.isPending) {
    return (
      <p role="status" className="text-sm text-muted">
        Checking enrollment...
      </p>
    );
  }

  const isEnrolled = enrollmentsQuery.data.some(
    (enrollment) => enrollment.courseId === courseId,
  );

  if (isEnrolled) {
    return (
      <p
        role="status"
        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700"
      >
        You are enrolled in this course.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={enrollMutation.isPending}
        onClick={() => enrollMutation.mutate(courseId)}
        className="min-h-11 w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {enrollMutation.isPending
          ? "Enrolling..."
          : "Enroll in course"}
      </button>

      {enrollMutation.isError && (
        <p role="alert" className="text-sm text-red-700">
          We could not complete enrollment. Please try again.
        </p>
      )}
    </div>
  );
}
