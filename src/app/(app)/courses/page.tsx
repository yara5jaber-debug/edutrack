import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import CoursesList from "@/components/courses/courses-list";
import CoursesListSkeleton from "@/components/courses/courses-list-skeleton";
import PageHeader from "@/components/shared/page-header";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Courses",
};

export default async function CoursesPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Learning library"
        title="Explore courses"
        description="Discover your next skill and keep moving toward your learning goals."
      />

      <Suspense fallback={<CoursesListSkeleton />}>
        <CoursesList userId={user.id} />
      </Suspense>
    </div>
  );
}