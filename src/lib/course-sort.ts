import type { Course } from "@/types/course";

export const COURSE_SORT_OPTIONS = [
  { value: "default", label: "Default order" },
  { value: "title", label: "Name: A–Z" },
  { value: "duration", label: "Shortest duration" },
  { value: "lessons", label: "Fewest lessons" },
] as const;

export type CourseSort =
  (typeof COURSE_SORT_OPTIONS)[number]["value"];

export function getCourseSort(value: string | null): CourseSort {
  switch (value) {
    case "title":
    case "duration":
    case "lessons":
      return value;

    default:
      return "default";
  }
}

export function sortCourses(
  courses: Course[],
  sort: CourseSort,
): Course[] {
  const sortedCourses = [...courses];

  switch (sort) {
    case "title":
      return sortedCourses.sort((first, second) =>
        first.title.localeCompare(second.title, "en"),
      );

    case "duration":
      return sortedCourses.sort(
        (first, second) =>
          first.durationHours - second.durationHours ||
          first.title.localeCompare(second.title, "en"),
      );

    case "lessons":
      return sortedCourses.sort(
        (first, second) =>
          first.totalLessons - second.totalLessons ||
          first.title.localeCompare(second.title, "en"),
      );

    default:
      return sortedCourses;
  }
}