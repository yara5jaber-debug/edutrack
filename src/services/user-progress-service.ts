import { apiRequest } from "@/lib/api";
import { getUserEnrollments } from "@/services/enrollment-service";
import { getCourseLessons } from "@/services/lesson-service";

import type { Enrollment } from "@/types/enrollment";
import type { Lesson } from "@/types/lesson";

type CompleteUserLessonInput = {
  userId: string;
  courseId: string;
  lessonId: string;
};

export async function getUserCourseLessons(
  courseId: string,
  userId: string,
): Promise<Lesson[]> {
  const [lessons, enrollments] = await Promise.all([
    getCourseLessons(courseId),
    getUserEnrollments(userId),
  ]);

  const enrollment = enrollments.find(
    (item) =>
      item.userId === userId &&
      item.courseId === courseId,
  );

  const completedLessons = new Map(
    (enrollment?.completedLessons ?? []).map((item) => [
      item.lessonId,
      item.completedAt,
    ]),
  );

  return lessons.map((lesson) => {
    const completedAt = completedLessons.get(lesson.id);

    return {
      ...lesson,
      completed: completedAt !== undefined,
      completedAt: completedAt ?? null,
    };
  });
}

export async function completeUserLesson({
  userId,
  courseId,
  lessonId,
}: CompleteUserLessonInput): Promise<Lesson> {
  if (!userId || !courseId || !lessonId) {
    throw new Error("User, course, and lesson IDs are required.");
  }

  const [lessons, enrollments] = await Promise.all([
    getCourseLessons(courseId),
    getUserEnrollments(userId),
  ]);

  const lesson = lessons.find(
    (item) =>
      item.id === lessonId &&
      item.courseId === courseId,
  );

  if (!lesson) {
    throw new Error("This lesson does not exist in this course.");
  }

  const enrollment = enrollments.find(
    (item) =>
      item.userId === userId &&
      item.courseId === courseId,
  );

  if (!enrollment) {
    throw new Error(
      "Enroll in this course before saving your progress.",
    );
  }

  const completedLessons = enrollment.completedLessons ?? [];

  const existingCompletion = completedLessons.find(
    (item) => item.lessonId === lessonId,
  );

  if (existingCompletion) {
    return {
      ...lesson,
      completed: true,
      completedAt: existingCompletion.completedAt,
    };
  }

  const completedAt = new Date().toISOString();

  const updatedEnrollment = await apiRequest<Enrollment>(
    `/enrollments/${encodeURIComponent(enrollment.id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        completedLessons: [
          ...completedLessons,
          {
            lessonId,
            completedAt,
          },
        ],
      }),
    },
  );

  const savedCompletion =
    updatedEnrollment.completedLessons?.find(
      (item) => item.lessonId === lessonId,
    );

  if (!savedCompletion) {
    throw new Error("The API did not return the saved progress.");
  }

  try {
    await apiRequest("/activities", {
      method: "POST",
      body: JSON.stringify({
        id: crypto.randomUUID(),
        userId,
        courseId,
        lessonId,
        type: "lesson_completed",
        message: `Completed Lesson ${lesson.order}: ${lesson.title}`,
        createdAt: savedCompletion.completedAt,
      }),
    });
  } catch (error) {
    // Progress is already saved even if activity logging fails.
    console.warn(
      "Lesson progress was saved, but its activity could not be recorded.",
      error,
    );
  }

  return {
    ...lesson,
    completed: true,
    completedAt: savedCompletion.completedAt,
  };
}