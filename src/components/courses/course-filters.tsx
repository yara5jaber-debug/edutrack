"use client";

import { useSearchParams } from "next/navigation";

import {
  COURSE_SORT_OPTIONS,
  getCourseSort,
} from "@/lib/course-sort";
import type { Course } from "@/types/course";

type CourseFiltersProps = {
  courses: Course[];
};

const fieldClassName =
  "h-10 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-sm text-foreground shadow-sm outline-none placeholder:text-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20";

export default function CourseFilters({
  courses,
}: CourseFiltersProps) {
  const searchParams = useSearchParams();

  const search = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const level = searchParams.get("level") ?? "";
  const sort = getCourseSort(searchParams.get("sort"));

  const categories = [
    ...new Set(courses.map((course) => course.category)),
  ].sort();

  const levels = [
    ...new Set(courses.map((course) => course.level)),
  ].sort();

  function updateFilter(
    name: string,
    value: string,
    replace = false,
  ) {
    const url = new URL(window.location.href);

    if (value) {
      url.searchParams.set(name, value);
    } else {
      url.searchParams.delete(name);
    }

    if (url.toString() === window.location.href) {
      return;
    }

    if (replace) {
      window.history.replaceState(null, "", url.toString());
    } else {
      window.history.pushState(null, "", url.toString());
    }
  }

  return (
    <section
      aria-label="Search and filter courses"
      className="rounded-2xl border border-border bg-surface p-3 shadow-sm"
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_176px_176px_176px]">
        <div className="relative sm:col-span-2 xl:col-span-1">
          <label htmlFor="course-search" className="sr-only">
            Search by title, instructor or category
          </label>

          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>

          <input
            id="course-search"
            type="search"
            value={search}
            onChange={(event) =>
              updateFilter("q", event.target.value, true)
            }
            placeholder="Search by title, instructor or category..."
            className={`${fieldClassName} pl-9`}
          />
        </div>

        <div>
          <label htmlFor="course-category" className="sr-only">
            Category
          </label>

          <select
            id="course-category"
            value={category}
            onChange={(event) =>
              updateFilter("category", event.target.value)
            }
            className={fieldClassName}
          >
            <option value="">All categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="course-level" className="sr-only">
            Level
          </label>

          <select
            id="course-level"
            value={level}
            onChange={(event) =>
              updateFilter("level", event.target.value)
            }
            className={fieldClassName}
          >
            <option value="">All levels</option>

            {levels.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 xl:col-span-1">
          <label htmlFor="course-sort" className="sr-only">
            Sort courses
          </label>

          <select
            id="course-sort"
            value={sort}
            onChange={(event) =>
              updateFilter(
                "sort",
                event.target.value === "newest"
                  ? ""
                  : event.target.value,
              )
            }
            className={fieldClassName}
          >
            {COURSE_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}