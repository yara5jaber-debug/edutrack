import type { Course } from "@/types/course";

type CourseFilterParams = {
  get: (name: string) => string | null;
};

export function filterCourses(
  courses: Course[],
  params: CourseFilterParams,
): Course[] {
  const search = (params.get("q") ?? "").trim().toLowerCase();

  const requestedCategory = params.get("category");
  const requestedLevel = params.get("level");

  const category = courses.some(
    (course) => course.category === requestedCategory,
  )
    ? requestedCategory
    : null;

  const level = courses.some(
    (course) => course.level === requestedLevel,
  )
    ? requestedLevel
    : null;

  return courses.filter((course) => {
    const searchableText =
      `${course.title} ${course.description}`.toLowerCase();

    const matchesSearch =
      !search || searchableText.includes(search);

    const matchesCategory =
      !category || course.category === category;

    const matchesLevel =
      !level || course.level === level;

    return matchesSearch && matchesCategory && matchesLevel;
  });
}