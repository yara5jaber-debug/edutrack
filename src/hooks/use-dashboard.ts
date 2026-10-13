"use client";

import { useQueries } from "@tanstack/react-query";

import { useCourses } from "@/hooks/use-courses";
import { useEnrollments } from "@/hooks/use-enrollments";
import { getCourseLessons } from "@/services/lesson-service";

export function useDashboard(userId: string) {
  const coursesQuery = useCourses();
  const enrollmentsQuery = useEnrollments(userId);

  const userEnrollments = (enrollmentsQuery.data ?? []).filter(
    (enrollment) => enrollment.userId === userId,
  );

  const enrolledIds = new Set(
    userEnrollments.map((enrollment) => enrollment.courseId),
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

  const coursesWithProgress = enrolledCourses.map(
    (course, index) => {
      const lessons = lessonQueries[index]?.data ?? [];

      const enrollment = userEnrollments.find(
        (item) => item.courseId === course.id,
      );

      const completedLessonIds = new Set(
        (enrollment?.completedLessons ?? []).map(
          (item) => item.lessonId,
        ),
      );

      const completedCount = lessons.filter(
        (lesson) => completedLessonIds.has(lesson.id),
      ).length;

      const totalLessons = lessons.length;

      const nextLesson =
        lessons.find(
          (lesson) => !completedLessonIds.has(lesson.id),
        ) ?? null;

      const progress =
        totalLessons > 0
          ? Math.round((completedCount / totalLessons) * 100)
          : 0;

      return {
        course,
        totalLessons,
        completedCount,
        progress,
        nextLesson,
        isCompleted:
          totalLessons > 0 && completedCount === totalLessons,
      };
    },
  );

  const activeCourses = coursesWithProgress.filter(
    (item) => !item.isCompleted && item.nextLesson !== null,
  );

  const suggestedCourse =
    activeCourses.find((item) => item.completedCount > 0) ??
    activeCourses[0] ??
    null;

  const completedLessons = coursesWithProgress.reduce(
    (total, item) => total + item.completedCount,
    0,
  );

  const totalLessons = coursesWithProgress.reduce(
    (total, item) => total + item.totalLessons,
    0,
  );

  const overallProgress =
    totalLessons > 0
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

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
    suggestedCourse,
    completedLessons,
    completedCourses,
    totalLessons,
    overallProgress,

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

export type DashboardCourseProgress =
  ReturnType<typeof useDashboard>["coursesWithProgress"][number];