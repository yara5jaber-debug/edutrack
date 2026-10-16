import type { Course } from "@/types/course";

export const COURSE_SORT_OPTIONS = [
  { value: "newest", label: "Sort: Newest" },
  { value: "title", label: "Sort: Name A–Z" },
  { value: "duration", label: "Sort: Shortest duration" },
  { value: "lessons", label: "Sort: Fewest lessons" },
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
      return "newest";
  }
}

export function sortCourses(
  courses: Course[],
  sort: CourseSort,
): Course[] {
  const sorted = [...courses];

  switch (sort) {
    case "title":
      return sorted.sort((a, b) =>
        a.title.localeCompare(b.title, "en"),
      );

    case "duration":
      return sorted.sort(
        (a, b) =>
          a.durationHours - b.durationHours ||
          a.title.localeCompare(b.title, "en"),
      );

    case "lessons":
      return sorted.sort(
        (a, b) =>
          a.totalLessons - b.totalLessons ||
          a.title.localeCompare(b.title, "en"),
      );

    default:
      return sorted.sort((a, b) => {
        const first = Date.parse(a.createdAt);
        const second = Date.parse(b.createdAt);

        return (
          (Number.isFinite(second) ? second : 0) -
          (Number.isFinite(first) ? first : 0)
        );
      });
  }
}