import type { Course } from "@/types/course";

type CourseFilterParams = {
  get: (name: string) => string | null;
};

export function filterCourses(
  courses: Course[],
  params: CourseFilterParams,
  instructorNames: ReadonlyMap<string, string> = new Map(),
): Course[] {
  const search = (params.get("q") ?? "").trim().toLowerCase();
  const category = params.get("category") ?? "";
  const level = params.get("level") ?? "";

  return courses.filter((course) => {
    const instructorName =
      instructorNames.get(course.instructorId) ?? "";

    const searchableText = [
      course.title,
      course.description,
      course.category,
      instructorName,
    ]
      .join(" ")
      .toLowerCase();

    return (
      (!search || searchableText.includes(search)) &&
      (!category || course.category === category) &&
      (!level || course.level === level)
    );
  });
}