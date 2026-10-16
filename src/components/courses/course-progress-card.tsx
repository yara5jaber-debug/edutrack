"use client";

import CourseEnrollmentButton from "@/components/courses/course-enrollment-button";
import { useEnrollments } from "@/hooks/use-enrollments";

type CourseProgressCardProps = {
  courseId: string;
  userId: string;
  completedCount: number;
  totalLessons: number;
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  onRetry: () => void;
  onStart: () => void;
};

export default function CourseProgressCard({
  courseId,
  userId,
  completedCount,
  totalLessons,
  isPending,
  isError,
  isFetching,
  onRetry,
  onStart,
}: CourseProgressCardProps) {
  const enrollmentsQuery = useEnrollments(userId);

  const isEnrolled = enrollmentsQuery.data?.some(
    (enrollment) =>
      enrollment.userId === userId &&
      enrollment.courseId === courseId,
  );

  const progress =
    totalLessons > 0
      ? Math.round((completedCount / totalLessons) * 100)
      : 0;

  const isCompleted =
    totalLessons > 0 && completedCount === totalLessons;

  return (
    <div className="rounded-2xl border border-white/5 bg-white/5 p-6">
      {isPending ? (
        <p role="status" className="text-center text-sm text-slate-300">
          Loading progress...
        </p>
      ) : isError ? (
        <div role="alert" className="text-center">
          <p className="text-sm text-slate-300">
            Progress is unavailable.
          </p>

          <button
            type="button"
            disabled={isFetching}
            onClick={onRetry}
            className="mt-3 rounded text-sm underline focus-visible:outline-2 focus-visible:outline-white disabled:opacity-60"
          >
            {isFetching ? "Trying again..." : "Try again"}
          </button>
        </div>
      ) : (
        <>
          <div
            role="progressbar"
            aria-label="Course completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="relative mx-auto size-26"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 104 104"
              className="size-full -rotate-90"
            >
              <circle
                cx="52"
                cy="52"
                r="46"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-white/10"
              />

              <circle
                cx="52"
                cy="52"
                r="46"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${progress} 100`}
                opacity={progress > 0 ? 1 : 0}
                className="text-violet-400"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-white">
                {progress}%
              </span>

              <span className="text-xs text-slate-400">
                complete
              </span>
            </div>
          </div>

          <p className="mt-5 text-center text-sm text-slate-300">
            <span className="font-semibold text-white">
              {completedCount}
            </span>{" "}
            of {totalLessons} lessons completed
          </p>

          <button
            type="button"
            disabled={totalLessons === 0}
            onClick={onStart}
            className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="m10 8 6 4-6 4V8Z" />
            </svg>

            {isCompleted
              ? "Review course"
              : completedCount > 0
                ? "Continue course"
                : "Start course"}
          </button>
        </>
      )}

      {!isEnrolled && (
        <div className="mt-3">
          <CourseEnrollmentButton
            userId={userId}
            courseId={courseId}
          />
        </div>
      )}
    </div>
  );
}