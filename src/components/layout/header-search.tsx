"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

import { useCourses } from "@/hooks/use-courses";
import { useAssignments } from "@/hooks/use-assignments";

type HeaderSearchProps = {
  userId: string;
};

export default function HeaderSearch({ userId }: HeaderSearchProps) {
  const inputId = useId();
  const panelId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const coursesQuery = useCourses();
  const assignmentsQuery = useAssignments(userId);

  const query = search.trim().toLowerCase();

  const isPending = coursesQuery.isPending || assignmentsQuery.isPending;

  const isError = coursesQuery.isError || assignmentsQuery.isError;

  const isFetching = coursesQuery.isFetching || assignmentsQuery.isFetching;

  const courses = (coursesQuery.data ?? [])
    .filter((course) =>
      `${course.title} ${course.description}`.toLowerCase().includes(query),
    )
    .slice(0, 5);

  const assignments = (assignmentsQuery.data ?? [])
    .filter((assignment) =>
      `${assignment.title} ${assignment.description}`
        .toLowerCase()
        .includes(query),
    )
    .slice(0, 5);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsOpen(true);
        if (window.matchMedia("(min-width: 640px)").matches) {
          inputRef.current?.focus();
        }
      }

      if (
        event.key === "Escape" &&
        containerRef.current?.contains(document.activeElement)
      ) {
        setIsOpen(false);
        if (window.matchMedia("(min-width: 640px)").matches) {
          inputRef.current?.focus();
        } else {
          triggerRef.current?.focus();
        }
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  function closeSearch() {
    setIsOpen(false);
    setSearch("");
  }

  const resultClassName =
    "block rounded-lg px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary";

  return (
    <div
      ref={containerRef}
      role="search"
      aria-label="Search courses and assignments"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
      className="relative flex w-full justify-end sm:block sm:max-w-md"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label="Search courses and assignments"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary sm:hidden"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          className="size-5"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
      </button>

      <div
        className={`${isOpen ? "block" : "hidden"} fixed inset-x-4 top-20 z-50 rounded-xl border border-border bg-surface p-3 shadow-xl sm:relative sm:inset-auto sm:block sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none`}
      >
        <div className="relative">
          <label htmlFor={inputId} className="sr-only">
            Search courses and assignments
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
            ref={inputRef}
            id={inputId}
            type="search"
            value={search}
            autoComplete="off"
            placeholder="Search courses, assignments..."
            aria-controls={isOpen ? panelId : undefined}
            onFocus={() => setIsOpen(true)}
            onChange={(event) => {
              setSearch(event.target.value);
              setIsOpen(true);
            }}
            className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 sm:pr-16 text-sm text-foreground outline-none placeholder:text-muted focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
          />

          <kbd className="pointer-events-none absolute hidden whitespace-nowrap sm:block right-2 top-1/2 -translate-y-1/2 rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
            Ctrl K
          </kbd>
        </div>

        {isOpen && (
          <section
            id={panelId}
            aria-label="Search results"
            className="relative sm:absolute left-0 right-0 top-full z-50 mt-2 max-h-[60dvh] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-xl"
          >
            {!query ? (
              <p className="px-3 py-4 text-sm text-muted">
                Start typing to find courses and assignments.
              </p>
            ) : isError ? (
              <div className="p-3">
                <p role="alert" className="text-sm text-red-600">
                  We could not load search results.
                </p>

                <button
                  type="button"
                  disabled={isFetching}
                  onClick={() => {
                    void coursesQuery.refetch();
                    void assignmentsQuery.refetch();
                  }}
                  className="mt-3 rounded-lg border border-border px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
                >
                  {isFetching ? "Trying again..." : "Try again"}
                </button>
              </div>
            ) : isPending ? (
              <p role="status" className="px-3 py-4 text-sm text-muted">
                Loading search results...
              </p>
            ) : courses.length === 0 && assignments.length === 0 ? (
              <p role="status" className="px-3 py-4 text-sm text-muted">
                No matching courses or assignments.
              </p>
            ) : (
              <nav aria-label="Search result links">
                {courses.length > 0 && (
                  <div>
                    <h2 className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted">
                      Courses
                    </h2>

                    <ul>
                      {courses.map((course) => (
                        <li key={course.id}>
                          <Link
                            href={`/courses/${encodeURIComponent(course.id)}`}
                            onClick={closeSearch}
                            className={resultClassName}
                          >
                            <span className="block font-medium">
                              {course.title}
                            </span>

                            <span className="mt-1 block text-xs text-muted">
                              {course.category}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {assignments.length > 0 && (
                  <div
                    className={
                      courses.length > 0
                        ? "mt-2 border-t border-border pt-2"
                        : ""
                    }
                  >
                    <h2 className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted">
                      Assignments
                    </h2>

                    <ul>
                      {assignments.map((assignment) => (
                        <li key={assignment.id}>
                          <Link
                            href={`/assignments/${encodeURIComponent(assignment.id)}`}
                            onClick={closeSearch}
                            className={resultClassName}
                          >
                            <span className="block font-medium">
                              {assignment.title}
                            </span>

                            <span className="mt-1 block text-xs capitalize text-muted">
                              {assignment.status}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </nav>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
