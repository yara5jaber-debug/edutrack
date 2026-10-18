"use client";

import { useSearchParams } from "next/navigation";

import AssignmentsTable from "@/components/assignments/assignments-table";
import { useAssignments } from "@/hooks/use-assignments";
import { useCourses } from "@/hooks/use-courses";
import { useCurrentTime } from "@/hooks/use-current-time";
import {
  getAssignmentDisplayStatus,
  type AssignmentDisplayStatus,
} from "@/lib/assignment-status";

function SelectChevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute right-3 top-3 size-4 text-muted"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

type AssignmentsListProps = {
  userId: string;
};

type AssignmentFilter = "all" | AssignmentDisplayStatus;

const tabs: {
  value: AssignmentFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "overdue", label: "Overdue" },
];

const controlClassName =
  "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

export default function AssignmentsList({ userId }: AssignmentsListProps) {
  const searchParams = useSearchParams();
  const assignmentsQuery = useAssignments(userId);
  const coursesQuery = useCourses();
  const now = useCurrentTime();

  const requestedStatus = searchParams.get("status");

  const selectedStatus: AssignmentFilter =
    requestedStatus === "pending" ||
    requestedStatus === "completed" ||
    requestedStatus === "overdue"
      ? requestedStatus
      : "all";

  const search = searchParams.get("q") ?? "";
  const selectedCourse = searchParams.get("course") ?? "";
  const requestedDue = searchParams.get("due") ?? "";

  const selectedDue =
    requestedDue === "7" || requestedDue === "30" ? requestedDue : "";

  function updateFilter(key: string, value: string, replace = false) {
    const url = new URL(window.location.href);

    if (!value || (key === "status" && value === "all")) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }

    if (replace) {
      window.history.replaceState(null, "", url.toString());
    } else {
      window.history.pushState(null, "", url.toString());
    }
  }

  const isFetching = assignmentsQuery.isFetching || coursesQuery.isFetching;

  if (assignmentsQuery.isError || coursesQuery.isError) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-border bg-surface p-6"
      >
        <h2 className="font-semibold">Assignments are unavailable</h2>

        <p className="mt-2 text-sm text-muted">
          We could not load your assignments and course details.
        </p>

        <button
          type="button"
          disabled={isFetching}
          onClick={() => {
            void assignmentsQuery.refetch();
            void coursesQuery.refetch();
          }}
          className="mt-4 min-h-11 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </section>
    );
  }

  if (assignmentsQuery.isPending || coursesQuery.isPending || now === null) {
    return (
      <div role="status" className="space-y-4">
        <span className="sr-only">Loading assignments...</span>

        <div
          aria-hidden="true"
          className="h-10 rounded-lg bg-border/50 motion-safe:animate-pulse"
        />

        <div
          aria-hidden="true"
          className="h-80 rounded-2xl bg-border/40 motion-safe:animate-pulse"
        />
      </div>
    );
  }

  const assignments = assignmentsQuery.data.filter(
    (assignment) => assignment.userId === userId,
  );

  const courseNames = new Map(
    coursesQuery.data.map((course) => [course.id, course.title]),
  );

  const assignmentCourseIds = new Set(
    assignments.map((assignment) => assignment.courseId),
  );

  const courseOptions = coursesQuery.data
    .filter((course) => assignmentCourseIds.has(course.id))
    .sort((first, second) => first.title.localeCompare(second.title));

  const counts = {
    all: assignments.length,
    pending: 0,
    completed: 0,
    overdue: 0,
  };

  for (const assignment of assignments) {
    counts[getAssignmentDisplayStatus(assignment, now)] += 1;
  }

  const query = search.trim().toLowerCase();

  const visibleAssignments = assignments
    .filter((assignment) => {
      const status = getAssignmentDisplayStatus(assignment, now);

      if (selectedStatus !== "all" && status !== selectedStatus) {
        return false;
      }

      if (selectedCourse && assignment.courseId !== selectedCourse) {
        return false;
      }

      const searchableText =
        `${assignment.title} ${courseNames.get(assignment.courseId) ?? ""}`.toLowerCase();

      if (query && !searchableText.includes(query)) {
        return false;
      }

      if (selectedDue) {
        const dueTime = Date.parse(assignment.dueDate);
        const limit = now + Number(selectedDue) * 86_400_000;

        if (!Number.isFinite(dueTime) || dueTime < now || dueTime > limit) {
          return false;
        }
      }

      return true;
    })
    .sort((first, second) => {
      const firstTime = Date.parse(first.dueDate);
      const secondTime = Date.parse(second.dueDate);

      return (
        (Number.isFinite(firstTime) ? firstTime : Infinity) -
        (Number.isFinite(secondTime) ? secondTime : Infinity)
      );
    });

  function clearFilters() {
    const url = new URL(window.location.href);

    for (const key of ["status", "q", "course", "due"]) {
      url.searchParams.delete(key);
    }

    window.history.pushState(null, "", url.toString());
  }

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Filter assignments by status"
        className="flex gap-3 overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
      >
        {tabs.map((tab) => {
          const isSelected = selectedStatus === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => updateFilter("status", tab.value)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-primary ${
                isSelected
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              {tab.label}

              <span
                className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                  isSelected ? "bg-primary/10" : "bg-border/20"
                }`}
              >
                {counts[tab.value]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_208px_208px]">
        <div className="relative">
          <label htmlFor="assignment-search" className="sr-only">
            Search assignments or courses
          </label>

          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            className="pointer-events-none absolute left-3 top-3 size-4 text-muted"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>

          <input
            id="assignment-search"
            type="search"
            value={search}
            onChange={(event) => updateFilter("q", event.target.value, true)}
            placeholder="Search assignments or courses..."
            className={`${controlClassName} pl-9 placeholder:text-muted`}
          />
        </div>

        <div className="relative">
          <label htmlFor="assignment-course" className="sr-only">
            Filter by course
          </label>

          <select
            id="assignment-course"
            value={selectedCourse}
            onChange={(event) => updateFilter("course", event.target.value)}
            className={`${controlClassName} appearance-none pr-9`}
          >
            <option value="">All courses</option>

            {courseOptions.map((course) => (
              <option key={course.id} value={course.id}>
                {course.title}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>

        <div className="relative">
          <label htmlFor="assignment-due" className="sr-only">
            Filter by due date
          </label>

          <select
            id="assignment-due"
            value={selectedDue}
            onChange={(event) => updateFilter("due", event.target.value)}
            className={`${controlClassName} appearance-none pr-9`}
          >
            <option value="">Any due date</option>
            <option value="7">Next 7 days</option>
            <option value="30">Next 30 days</option>
          </select>
          <SelectChevron />
        </div>
      </div>

      <p role="status" className="sr-only">
        Showing {visibleAssignments.length} of {assignments.length} assignments
      </p>

      {visibleAssignments.length > 0 ? (
        <AssignmentsTable
          assignments={visibleAssignments}
          courseNames={courseNames}
          now={now}
        />
      ) : (
        <section className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <h2 className="text-lg font-semibold">
            {assignments.length === 0
              ? "No assignments yet"
              : "No matching assignments"}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {assignments.length === 0
              ? "Your assignments will appear here when available."
              : "Try another search or clear your filters."}
          </p>

          {assignments.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 min-h-11 rounded-lg px-3 text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
            >
              Clear filters
            </button>
          )}
        </section>
      )}
    </div>
  );
}
