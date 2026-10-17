import Image from "next/image";
import Link from "next/link";

import type { DashboardCourseProgress } from "@/hooks/use-dashboard";

type DashboardMyCoursesProps = {
  courses: DashboardCourseProgress[];
};

export default function DashboardMyCourses({
  courses,
}: DashboardMyCoursesProps) {
  const activeCourses = courses.filter(
    (item) => !item.isCompleted,
  );

  const visibleCourses = activeCourses.slice(0, 4);

  return (
    <section
      aria-labelledby="dashboard-courses-heading"
      className="h-full min-w-0 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="dashboard-courses-heading"
            className="text-base font-semibold text-foreground"
          >
            My Courses
          </h2>

          <p className="mt-1 text-sm text-muted">
            Continue where you left off
          </p>
        </div>

        <Link
          href="/courses?view=enrolled"
          className="inline-flex shrink-0 items-center gap-2 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          View All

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
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </Link>
      </div>

      {visibleCourses.length === 0 ? (
        <div className="mt-6 rounded-xl bg-background p-5">
          <p className="text-sm font-medium text-foreground">
            {courses.length === 0
              ? "Your learning journey starts here"
              : "You have completed your enrolled courses"}
          </p>

          <Link
            href="/courses"
            className="mt-3 inline-block rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
          >
            Explore courses
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-7">
          {visibleCourses.map((item) => {
            const params = new URLSearchParams({
              tab: "lessons",
            });

            if (item.nextLesson) {
              params.set("lesson", item.nextLesson.id);
            }

            const href =
              `/courses/${encodeURIComponent(item.course.id)}` +
              `?${params.toString()}`;

            return (
              <li key={item.course.id}>
                <Link
                  href={href}
                  className="group flex items-start gap-4 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-background">
                    <Image
                      src={item.course.thumbnail}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-medium leading-6 text-foreground group-hover:text-primary">
                        {item.course.title}
                      </h3>

                      <span className="shrink-0 text-sm font-semibold text-foreground">
                        {item.progress}%
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {item.completedCount} of {item.totalLessons} lessons
                      {" · "}
                      {item.course.category}
                    </p>

                    <div
                      role="progressbar"
                      aria-label={`${item.course.title} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={item.progress}
                      className="mt-2 h-1.5 overflow-hidden rounded-full bg-background"
                    >
                      <div
                        style={{ width: `${item.progress}%` }}
                        className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-600"
                      />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}