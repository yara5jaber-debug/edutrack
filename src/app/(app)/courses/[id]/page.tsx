import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import CourseDetails from "@/components/courses/course-details";
import { getCurrentUser } from "@/lib/current-user";
import { getCourseById } from "@/services/course-service";

type CoursePageProps = {
  params: Promise<{ id: string }>;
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
    <CourseDetails
      key={`${user.id}-${course.id}`}
      courseId={course.id}
      userId={user.id}
    />
  );
}