"use client";

import { useQueries } from "@tanstack/react-query";

import { useCourses } from "@/hooks/use-courses";
import { useEnrollments } from "@/hooks/use-enrollments";
import { getCourseLessons } from "@/services/lesson-service";

export function useDashboard(userId: string) {
  const coursesQuery = useCourses();
  const enrollmentsQuery = useEnrollments(userId);

  const enrolledIds = new Set(
    enrollmentsQuery.data?.map((enrollment) => enrollment.courseId) ??
      [],
  );

  const enrolledCourses = (coursesQuery.data ?? []).filter(
    (course) => enrolledIds.has(course.id),
  );

  const lessonQueries = useQueries({
    queries: enrolledCourses.map((course) => ({
      queryKey: ["lessons", course.id],
      queryFn: () => getCourseLessons(course.id),
    })),
  });

  const coursesWithProgress = enrolledCourses.map((course, index) => {
    const lessons = lessonQueries[index]?.data ?? [];

    const completedCount = lessons.filter(
      (lesson) => lesson.completed,
    ).length;

    return {
      course,
      totalLessons: lessons.length,
      completedCount,
      isCompleted:
        lessons.length > 0 && completedCount === lessons.length,
    };
  });

  const completedLessons = coursesWithProgress.reduce(
    (total, item) => total + item.completedCount,
    0,
  );

  const completedCourses = coursesWithProgress.filter(
    (item) => item.isCompleted,
  ).length;

  async function refetch() {
    await Promise.all([
      coursesQuery.refetch(),
      enrollmentsQuery.refetch(),
      ...lessonQueries.map((query) => query.refetch()),
    ]);
  }

  return {
    coursesWithProgress,
    completedLessons,
    completedCourses,

    isPending:
      coursesQuery.isPending ||
      enrollmentsQuery.isPending ||
      lessonQueries.some((query) => query.isPending),

    isError:
      coursesQuery.isError ||
      enrollmentsQuery.isError ||
      lessonQueries.some((query) => query.isError),

    isFetching:
      coursesQuery.isFetching ||
      enrollmentsQuery.isFetching ||
      lessonQueries.some((query) => query.isFetching),

    refetch,
  };
}