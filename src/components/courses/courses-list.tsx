"use client";

import { useSearchParams } from "next/navigation";

import CourseCard from "@/components/courses/course-card";
import CourseFilters from "@/components/courses/course-filters";
import CourseSortSelect from "@/components/courses/course-sort-select";
import CoursesListSkeleton from "@/components/courses/courses-list-skeleton";
import CourseEnrollmentFilter from "@/components/courses/course-enrollment-filter";

import { useCourses } from "@/hooks/use-courses";
import { useEnrollments } from "@/hooks/use-enrollments";

import { filterCourses } from "@/lib/course-filters";
import { getCourseSort, sortCourses } from "@/lib/course-sort";

type CoursesListProps = {
  userId: string;
};

export default function CoursesList({
  userId,
}: CoursesListProps) {
  const searchParams = useSearchParams();
  const coursesQuery = useCourses();
  const enrollmentsQuery = useEnrollments(userId);

  const isFetching =
    coursesQuery.isFetching || enrollmentsQuery.isFetching;

  if (coursesQuery.isError || enrollmentsQuery.isError) {
    return (
      <div
        role="alert"
        className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <h2 className="font-semibold text-red-800">
          Courses are unavailable
        </h2>

        <p className="mt-2 text-sm leading-6 text-red-700">
          We could not load your courses. Please try again.
        </p>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => {
            void coursesQuery.refetch();
            void enrollmentsQuery.refetch();
          }}
          className="mt-4 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-colors enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (coursesQuery.isPending || enrollmentsQuery.isPending) {
    return <CoursesListSkeleton />;
  }

  const courses = coursesQuery.data ?? [];
  const enrollments = enrollmentsQuery.data ?? [];

  const enrolledCourseIds = new Set(
    enrollments.map((enrollment) => enrollment.courseId),
  );

  if (courses.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center">
        <h2 className="text-lg font-semibold text-foreground">
          No courses available yet
        </h2>

        <p className="mt-3 text-sm leading-7 text-muted">
          Check back soon for new learning opportunities.
        </p>
      </div>
    );
  }

  const enrolledCourses = courses.filter((course) =>
    enrolledCourseIds.has(course.id),
  );

  const showEnrolled = searchParams.get("view") === "enrolled";

  const availableCourses = showEnrolled
    ? enrolledCourses
    : courses;

  const selectedSort = getCourseSort(searchParams.get("sort"));

  const visibleCourses = sortCourses(
    filterCourses(availableCourses, searchParams),
    selectedSort,
  );

  const hasNoEnrollments =
    showEnrolled && enrolledCourses.length === 0;

  return (
    <div className="mt-8 space-y-6">
      <section
        aria-label="Course search and filters"
        className="rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <CourseFilters courses={courses} />
      </section>

      <CourseEnrollmentFilter
        totalCount={courses.length}
        enrolledCount={enrolledCourses.length}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p role="status" className="text-sm text-muted">
          Showing{" "}
          <span className="font-semibold text-foreground">
            {visibleCourses.length}
          </span>{" "}
          of {availableCourses.length} courses
        </p>

        <CourseSortSelect />
      </div>

      {visibleCourses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {hasNoEnrollments
              ? "Your learning library is empty"
              : "No matching courses"}
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
            {hasNoEnrollments
              ? "Choose All courses to explore the learning library."
              : "Try another search term or clear the filters to explore more courses."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => (
            <li key={course.id} className="min-w-0">
              <CourseCard
                course={course}
                isEnrolled={enrolledCourseIds.has(course.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}