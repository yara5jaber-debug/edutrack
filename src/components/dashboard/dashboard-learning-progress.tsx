"use client";

import { useState } from "react";

import StudyProgressChart, {
  type StudyMonth,
} from "@/components/dashboard/study-progress-chart";

import { useCurrentTime } from "@/hooks/use-current-time";
import { useDashboardActivities } from "@/hooks/use-dashboard-activities";
import { useEnrollments } from "@/hooks/use-enrollments";
import { getCalendarMonth } from "@/lib/calendar-date";

type DashboardLearningProgressProps = {
  userId: string;
};

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

function formatStudyTime(seconds: number) {
  if (seconds > 0 && seconds < 60) {
    return "<1 min";
  }

  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  return hours > 0
    ? `${hours}h ${minutes % 60}m`
    : `${minutes} min`;
}

export default function DashboardLearningProgress({
  userId,
}: DashboardLearningProgressProps) {
  const [monthCount, setMonthCount] = useState(6);

  const now = useCurrentTime();
  const activitiesQuery = useDashboardActivities(userId);
  const enrollmentsQuery = useEnrollments(userId);

  const isError =
    activitiesQuery.isError || enrollmentsQuery.isError;

  const isPending =
    activitiesQuery.isPending ||
    enrollmentsQuery.isPending ||
    now === null;

  const isFetching =
    activitiesQuery.isFetching || enrollmentsQuery.isFetching;

  const months: StudyMonth[] = [];

  if (now !== null) {
    const currentMonth = getCalendarMonth(new Date(now));
    const [year, month] = currentMonth.split("-").map(Number);

    for (let offset = monthCount - 1; offset >= 0; offset--) {
      const date = new Date(
        Date.UTC(year, month - 1 - offset, 1, 12),
      );

      months.push({
        key: date.toISOString().slice(0, 7),
        label: monthFormatter.format(date),
        minutes: 0,
        completedLessons: 0,
      });
    }
  }

  const monthsByKey = new Map(
    months.map((month) => [month.key, month]),
  );

  const seenActivities = new Set<string>();
  let totalSeconds = 0;

  for (const activity of activitiesQuery.data ?? []) {
    const seconds = activity.durationSeconds;

    if (
      activity.type !== "study_session" ||
      seenActivities.has(activity.id) ||
      typeof seconds !== "number" ||
      !Number.isFinite(seconds) ||
      seconds <= 0
    ) {
      continue;
    }

    seenActivities.add(activity.id);

    const date = new Date(
      activity.startedAt ?? activity.createdAt,
    );

    if (
      !Number.isFinite(date.getTime()) ||
      now === null ||
      date.getTime() > now
    ) {
      continue;
    }

    const month = monthsByKey.get(getCalendarMonth(date));

    if (month) {
      month.minutes += seconds / 60;
      totalSeconds += seconds;
    }
  }

  const completedIds = new Set<string>();

  for (const enrollment of enrollmentsQuery.data ?? []) {
    if (enrollment.userId !== userId) {
      continue;
    }

    for (const lesson of enrollment.completedLessons ?? []) {
      const key = `${enrollment.courseId}:${lesson.lessonId}`;
      const date = new Date(lesson.completedAt);

      if (
        completedIds.has(key) ||
        !Number.isFinite(date.getTime()) ||
        now === null ||
        date.getTime() > now
      ) {
        continue;
      }

      const month = monthsByKey.get(getCalendarMonth(date));

      if (month) {
        completedIds.add(key);
        month.completedLessons += 1;
      }
    }
  }

  return (
    <section
      aria-labelledby="learning-progress-heading"
      className="min-w-0 self-start rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2
            id="learning-progress-heading"
            className="text-base font-semibold text-foreground"
          >
            Learning Progress
          </h2>

          <p className="mt-1 text-sm text-muted">
            Time spent watching lessons
          </p>
        </div>

        <div>
          <label htmlFor="learning-period" className="sr-only">
            Learning progress period
          </label>

          <select
            id="learning-period"
            value={monthCount}
            onChange={(event) =>
              setMonthCount(Number(event.target.value))
            }
            className="h-10 rounded-lg border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          >
            <option value={3}>Last 3 months</option>
            <option value={6}>Last 6 months</option>
            <option value={12}>Last 12 months</option>
          </select>
        </div>
      </div>

      {isError ? (
        <div className="mt-6">
          <p role="alert" className="text-sm text-muted">
            We could not load your learning progress.
          </p>

          <button
            type="button"
            disabled={isFetching}
            onClick={() => {
              void activitiesQuery.refetch();
              void enrollmentsQuery.refetch();
            }}
            className="mt-3 rounded text-sm text-primary underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          >
            {isFetching ? "Trying again..." : "Try again"}
          </button>
        </div>
      ) : isPending ? (
        <p role="status" className="mt-6 text-sm text-muted">
          Loading learning progress...
        </p>
      ) : (
        <>
          <dl className="mt-5 flex flex-wrap gap-8">
            <div>
              <dd className="text-2xl font-semibold text-foreground">
                {formatStudyTime(totalSeconds)}
              </dd>
              <dt className="mt-1 text-xs text-muted">
                Total study time
              </dt>
            </div>

            <div>
              <dd className="text-2xl font-semibold text-foreground">
                {completedIds.size}
              </dd>
              <dt className="mt-1 text-xs text-muted">
                Lessons completed
              </dt>
            </div>
          </dl>

          <StudyProgressChart months={months} />
        </>
      )}
    </section>
  );
}