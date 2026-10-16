"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import CourseCard, {
  type CourseInstructor,
} from "@/components/courses/course-card";
import CourseFilters from "@/components/courses/course-filters";
import CoursesListSkeleton from "@/components/courses/courses-list-skeleton";

import { useCourses } from "@/hooks/use-courses";
import { useEnrollments } from "@/hooks/use-enrollments";
import { apiRequest } from "@/lib/api";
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

  const instructorsQuery = useQuery({
    queryKey: ["instructors"],
    queryFn: () =>
      apiRequest<CourseInstructor[]>("/instructors"),
  });

  const isFetching =
    coursesQuery.isFetching ||
    enrollmentsQuery.isFetching ||
    instructorsQuery.isFetching;

  if (
    coursesQuery.isError ||
    enrollmentsQuery.isError ||
    instructorsQuery.isError
  ) {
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
            void instructorsQuery.refetch();
          }}
          className="mt-4 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  if (
    coursesQuery.isPending ||
    enrollmentsQuery.isPending ||
    instructorsQuery.isPending
  ) {
    return <CoursesListSkeleton />;
  }

  const courses = coursesQuery.data ?? [];

  const enrollments = (enrollmentsQuery.data ?? []).filter(
    (enrollment) => enrollment.userId === userId,
  );

  const instructors = instructorsQuery.data ?? [];

  const instructorsById = new Map(
    instructors.map((instructor) => [
      instructor.id,
      instructor,
    ]),
  );

  const instructorNames = new Map(
    instructors.map((instructor) => [
      instructor.id,
      instructor.name,
    ]),
  );

  const enrollmentsByCourse = new Map(
    enrollments.map((enrollment) => [
      enrollment.courseId,
      enrollment,
    ]),
  );

  const showEnrolled = searchParams.get("view") === "enrolled";

  const availableCourses = showEnrolled
    ? courses.filter((course) =>
        enrollmentsByCourse.has(course.id),
      )
    : courses;

  const visibleCourses = sortCourses(
    filterCourses(
      availableCourses,
      searchParams,
      instructorNames,
    ),
    getCourseSort(searchParams.get("sort")),
  );

  function clearFilters() {
    const url = new URL(window.location.href);

    for (const key of ["q", "category", "level", "view"]) {
      url.searchParams.delete(key);
    }

    window.history.pushState(null, "", url.toString());
  }

  return (
    <div className="mt-8">
      <CourseFilters courses={courses} />

      <p role="status" className="mb-5 mt-8 text-sm text-muted">
        Showing{" "}
        <span className="font-semibold text-foreground">
          {visibleCourses.length}
        </span>{" "}
        of {availableCourses.length} courses
      </p>

      {visibleCourses.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {courses.length === 0
              ? "No courses available yet"
              : "No matching courses"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted">
            {courses.length === 0
              ? "Check back soon for new learning opportunities."
              : "Try another search term or clear your filters."}
          </p>

          {courses.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg px-3 py-2 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Clear filters
            </button>
          )}
        </section>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {visibleCourses.map((course) => {
            const enrollment = enrollmentsByCourse.get(course.id);

            const completedCount = new Set(
              enrollment?.completedLessons?.map(
                (lesson) => lesson.lessonId,
              ) ?? [],
            ).size;

            return (
              <li key={course.id} className="min-w-0">
                <CourseCard
                  course={course}
                  instructor={instructorsById.get(
                    course.instructorId,
                  )}
                  isEnrolled={Boolean(enrollment)}
                  completedCount={completedCount}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}