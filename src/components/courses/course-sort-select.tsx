"use client";

import { useSearchParams } from "next/navigation";

import {
  COURSE_SORT_OPTIONS,
  getCourseSort,
} from "@/lib/course-sort";

export default function CourseSortSelect() {
  const searchParams = useSearchParams();
  const selectedSort = getCourseSort(searchParams.get("sort"));

  function changeSort(value: string) {
    const sort = getCourseSort(value);
    const url = new URL(window.location.href);

    if (sort === "default") {
      url.searchParams.delete("sort");
    } else {
      url.searchParams.set("sort", sort);
    }

    window.history.pushState(null, "", url.toString());
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <label
        htmlFor="course-sort"
        className="text-sm font-medium text-foreground"
      >
        Sort courses
      </label>

      <select
        id="course-sort"
        value={selectedSort}
        onChange={(event) => changeSort(event.target.value)}
        className="rounded-xl border border-border bg-surface px-4 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        {COURSE_SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}