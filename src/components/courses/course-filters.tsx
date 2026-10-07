"use client";

import { type FormEvent } from "react";
import { useSearchParams } from "next/navigation";

import type { Course } from "@/types/course";

type CourseFiltersProps = {
  courses: Course[];
};

const fieldClassName =
  "w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function CourseFilters({
  courses,
}: CourseFiltersProps) {
  const searchParams = useSearchParams();

  const search = searchParams.get("q") ?? "";

  const categories = [
    ...new Set(courses.map((course) => course.category)),
  ].sort();

  const levels = [
    ...new Set(courses.map((course) => course.level)),
  ].sort();

  const requestedCategory = searchParams.get("category") ?? "";
  const requestedLevel = searchParams.get("level") ?? "";

  const category = categories.includes(requestedCategory)
    ? requestedCategory
    : "";

  const level = levels.includes(requestedLevel)
    ? requestedLevel
    : "";

  function updateFilter(name: string, value: string) {
    const url = new URL(window.location.href);

    if (value) {
      url.searchParams.set(name, value);
    } else {
      url.searchParams.delete(name);
    }

    if (url.toString() !== window.location.href) {
      window.history.pushState(null, "", url.toString());
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const value = String(formData.get("q") ?? "").trim();

    updateFilter("q", value);
  }

  function clearFilters() {
    const url = new URL(window.location.href);

    url.searchParams.delete("q");
    url.searchParams.delete("category");
    url.searchParams.delete("level");

    window.history.pushState(null, "", url.toString());
  }

  const hasFilters =
    searchParams.has("q") ||
    searchParams.has("category") ||
    searchParams.has("level");

  return (
    <section
      aria-label="Search and filter courses"
      className="rounded-2xl border border-border bg-surface p-5"
    >
      <div className="grid items-end gap-4 lg:grid-cols-[2fr_1fr_1fr]">
        <form
          key={search}
          onSubmit={handleSearch}
        >
          <label
            htmlFor="course-search"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Search courses
          </label>

          <div className="flex gap-2">
            <input
              id="course-search"
              name="q"
              type="search"
              defaultValue={search}
              placeholder="Search by title or description..."
              className={`${fieldClassName} min-w-0`}
            />

            <button
              type="submit"
              className="rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Search
            </button>
          </div>
        </form>

        <div>
          <label
            htmlFor="course-category"
            className="mb-2 block text-sm font-medium text-foreground"
          >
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
          <label
            htmlFor="course-level"
            className="mb-2 block text-sm font-medium text-foreground"
          >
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
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="mt-4 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Clear filters
        </button>
      )}
    </section>
  );
}