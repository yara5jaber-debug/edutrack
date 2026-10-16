"use client";

import { Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import CourseDetailsSkeleton from "@/components/courses/course-details-skeleton";
import CourseHero, {
  type CourseInstructor,
} from "@/components/courses/course-hero";
import CourseLessons from "@/components/courses/course-lessons";
import CourseOverview from "@/components/courses/course-overview";
import CourseProgressCard from "@/components/courses/course-progress-card";
import CourseResources from "@/components/courses/course-resources";

import { useCourse } from "@/hooks/use-course";
import { useUserLessons } from "@/hooks/use-user-lessons";
import { apiRequest } from "@/lib/api";

type CourseDetailsProps = {
  courseId: string;
  userId: string;
};

type CourseTab = "overview" | "lessons" | "resources";

export default function CourseDetails(
  props: CourseDetailsProps,
) {
  return (
    <Suspense fallback={<CourseDetailsSkeleton />}>
      <CourseDetailsContent {...props} />
    </Suspense>
  );
}

function CourseDetailsContent({
  courseId,
  userId,
}: CourseDetailsProps) {
  const searchParams = useSearchParams();

  const courseQuery = useCourse(courseId);
  const lessonsQuery = useUserLessons(courseId, userId);

  const instructorsQuery = useQuery({
    queryKey: ["instructors"],
    queryFn: () =>
      apiRequest<CourseInstructor[]>("/instructors"),
  });

  const requestedTab = searchParams.get("tab");

  const selectedTab: CourseTab =
    requestedTab === "lessons" || requestedTab === "resources"
      ? requestedTab
      : requestedTab === "overview"
        ? "overview"
        : searchParams.has("lesson")
          ? "lessons"
          : "overview";

  function selectTab(tab: CourseTab) {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);

    if (url.toString() !== window.location.href) {
      window.history.pushState(null, "", url.toString());
    }
  }

  function startCourse() {
    const lessons = lessonsQuery.data ?? [];

    const nextLesson =
      lessons.find((lesson) => !lesson.completed) ??
      lessons[0];

    if (!nextLesson) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("tab", "lessons");
    url.searchParams.set("lesson", nextLesson.id);

    if (url.toString() !== window.location.href) {
      window.history.pushState(null, "", url.toString());
    }
  }

  if (courseQuery.isError) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-border bg-surface p-6"
      >
        <h1 className="text-xl font-semibold text-foreground">
          Course details are unavailable
        </h1>

        <p className="mt-2 text-sm text-muted">
          We could not load this course. Please try again.
        </p>

        <button
          type="button"
          disabled={courseQuery.isFetching}
          onClick={() => void courseQuery.refetch()}
          className="mt-4 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {courseQuery.isFetching
            ? "Trying again..."
            : "Try again"}
        </button>
      </section>
    );
  }

  if (courseQuery.isPending) {
    return <CourseDetailsSkeleton />;
  }

  const course = courseQuery.data;

  if (!course) {
    return (
      <section className="rounded-2xl border border-border bg-surface p-8">
        <h1 className="text-2xl font-semibold text-foreground">
          Course not found
        </h1>

        <Link
          href="/courses"
          className="mt-4 inline-block rounded text-sm text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Back to courses
        </Link>
      </section>
    );
  }

  const instructor = instructorsQuery.data?.find(
    (item) => item.id === course.instructorId,
  );

  const lessons = lessonsQuery.data ?? [];

  const totalLessons = lessonsQuery.isSuccess
    ? lessons.length
    : course.totalLessons;

  const completedCount = lessons.filter(
    (lesson) => lesson.completed,
  ).length;

  const tabs: {
    value: CourseTab;
    label: string;
    count?: number;
  }[] = [
    {
      value: "overview",
      label: "Overview",
    },
    {
      value: "lessons",
      label: "Lessons",
      count: totalLessons,
    },
    {
      value: "resources",
      label: "Resources",
      count: course.resources.length,
    },
  ];

  return (
    <div>
      <Link
        href="/courses"
        className="inline-flex items-center gap-2 rounded text-sm font-medium text-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <path d="M19 12H5m6-6-6 6 6 6" />
        </svg>

        Back to courses
      </Link>

      <div className="mt-4">
        <CourseHero
          course={course}
          instructor={instructor}
          totalLessons={totalLessons}
        >
          <CourseProgressCard
            courseId={courseId}
            userId={userId}
            completedCount={completedCount}
            totalLessons={totalLessons}
            isPending={lessonsQuery.isPending}
            isError={lessonsQuery.isError}
            isFetching={lessonsQuery.isFetching}
            onRetry={() => void lessonsQuery.refetch()}
            onStart={startCourse}
          />
        </CourseHero>
      </div>

      {instructorsQuery.isError && (
        <div role="alert" className="mt-3 text-sm text-muted">
          Instructor details could not be loaded.{" "}
          <button
            type="button"
            disabled={instructorsQuery.isFetching}
            onClick={() => void instructorsQuery.refetch()}
            className="rounded text-primary underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          >
            Try again
          </button>
        </div>
      )}

      <nav
        aria-label="Course sections"
        className="mt-6 flex gap-4 overflow-x-auto border-b border-border"
      >
        {tabs.map((tab) => {
          const isSelected = selectedTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => selectTab(tab.value)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-2 py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary ${
                isSelected
                  ? "border-primary text-primary"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                {tab.value === "overview" ? (
                  <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v6M12 7h.01" />
                  </>
                ) : tab.value === "lessons" ? (
                  <>
                    <path d="M4 5h16M4 10h7M4 15h4" />
                    <path d="m14 11 6 4-6 4v-8Z" />
                  </>
                ) : (
                  <>
                    <path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v1" />
                    <path d="M3 7h18l-2 13H5L3 7Z" />
                  </>
                )}
              </svg>

              {tab.label}

              {tab.count !== undefined && (
                <span className="rounded-full bg-border/50 px-2 py-0.5 text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-6">
        {selectedTab === "overview" && (
          <CourseOverview
            course={course}
            totalLessons={totalLessons}
            instructor={instructor}
          />
        )}

        {selectedTab === "lessons" && (
          <CourseLessons
            courseId={courseId}
            userId={userId}
          />
        )}

        {selectedTab === "resources" && (
          <CourseResources resources={course.resources} />
        )}
      </div>
    </div>
  );
}