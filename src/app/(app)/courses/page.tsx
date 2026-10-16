import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import CoursesList from "@/components/courses/courses-list";
import CoursesListSkeleton from "@/components/courses/courses-list-skeleton";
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
      <header>
        <h1 className="text-[28px] font-bold leading-9 tracking-tight text-foreground">
          Courses
        </h1>

        <p className="mt-2 text-base leading-6 text-muted">
          Discover and continue your learning journey.
        </p>
      </header>

      <Suspense fallback={<CoursesListSkeleton />}>
        <CoursesList userId={user.id} />
      </Suspense>
    </div>
  );
}