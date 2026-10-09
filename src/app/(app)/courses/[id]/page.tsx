import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import CourseDetails from "@/components/courses/course-details";
import CourseEnrollmentButton from "@/components/courses/course-enrollment-button";
import CourseNotes from "@/components/courses/course-notes";
import { getCurrentUser } from "@/lib/current-user";
import { getCourseById } from "@/services/course-service";

type CoursePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const metadata: Metadata = {
  title: "Course details",
};

export default async function CoursePage({
  params,
}: CoursePageProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { id } = await params;
  const course = await getCourseById(id);

  if (!course) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <section
        aria-labelledby="course-enrollment-heading"
        className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2
              id="course-enrollment-heading"
              className="text-lg font-semibold text-foreground"
            >
              Add this course to your learning library
            </h2>

            <p className="mt-2 text-sm leading-7 text-muted">
              Enroll to find this course in My courses and on
              your dashboard.
            </p>
          </div>

          <div className="shrink-0">
            <CourseEnrollmentButton
              userId={user.id}
              courseId={course.id}
            />
          </div>
        </div>
      </section>

      <CourseDetails
        courseId={course.id}
        userId={user.id}
      />

      <CourseNotes
        courseId={course.id}
        userId={user.id}
      />
    </div>
  );
}