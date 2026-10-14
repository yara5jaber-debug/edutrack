"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";

import { useStudyActivities } from "@/hooks/use-study-activities";
import { useUserSettings } from "@/hooks/use-user-settings";
import {
  getStudyDayKey,
  getWeeklyStudySummary,
} from "@/lib/study-summary";
import { DEFAULT_USER_SETTINGS } from "@/services/settings-service";

type WeeklyStudyCardProps = {
  userId: string;
};

function getSnapshot() {
  return getStudyDayKey(new Date());
}

function getServerSnapshot() {
  return "";
}

function subscribe(callback: () => void) {
  const intervalId = window.setInterval(callback, 60_000);

  function handleVisibilityChange() {
    if (document.visibilityState === "visible") {
      callback();
    }
  }

  window.addEventListener("focus", callback);
  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange,
  );

  return () => {
    window.clearInterval(intervalId);
    window.removeEventListener("focus", callback);
    document.removeEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );
  };
}

function formatMinutes(seconds: number) {
  if (seconds > 0 && seconds < 60) {
    return "<1 min";
  }

  return `${Math.floor(seconds / 60)} min`;
}

export default function WeeklyStudyCard({
  userId,
}: WeeklyStudyCardProps) {
  const today = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const activitiesQuery = useStudyActivities(userId);
  const settingsQuery = useUserSettings(userId);

  const isFetching =
    activitiesQuery.isFetching || settingsQuery.isFetching;

  const isError =
    activitiesQuery.isError || settingsQuery.isError;

  const isPending =
    activitiesQuery.isPending ||
    settingsQuery.isPending ||
    !today;

  const goalMinutes =
    settingsQuery.data?.weeklyGoalMinutes ??
    DEFAULT_USER_SETTINGS.weeklyGoalMinutes;

  return (
    <section
      aria-labelledby="weekly-study-heading"
      className="flex h-full min-w-0 flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="weekly-study-heading"
          className="text-base font-semibold text-foreground"
        >
          This week
        </h2>

        <Link
          href="/settings"
          className="rounded text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Adjust goal
        </Link>
      </div>

      <p className="mt-1 text-sm text-muted">
        Weekly study goal
      </p>

      {isError ? (
        <div className="mt-6">
          <p role="alert" className="text-sm text-red-600">
            We could not load your study activity.
          </p>

          <button
            type="button"
            disabled={isFetching}
            onClick={() => {
              void activitiesQuery.refetch();
              void settingsQuery.refetch();
            }}
            className="mt-4 rounded-lg border border-border px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
          >
            {isFetching ? "Trying again..." : "Try again"}
          </button>
        </div>
      ) : isPending ? (
        <div role="status" className="mt-6 space-y-5">
          <span className="sr-only">
            Loading your weekly study activity...
          </span>

          <div
            aria-hidden="true"
            className="h-24 rounded-xl bg-border/60 motion-safe:animate-pulse"
          />

          <div
            aria-hidden="true"
            className="h-16 rounded-xl bg-border/60 motion-safe:animate-pulse"
          />
        </div>
      ) : (
        <WeeklyStudyContent
          activities={activitiesQuery.data ?? []}
          today={today}
          goalMinutes={goalMinutes}
        />
      )}
    </section>
  );
}

type WeeklyStudyContentProps = {
  activities: NonNullable<
    ReturnType<typeof useStudyActivities>["data"]
  >;
  today: string;
  goalMinutes: number;
};

function WeeklyStudyContent({
  activities,
  today,
  goalMinutes,
}: WeeklyStudyContentProps) {
  const summary = getWeeklyStudySummary(
    activities,
    today,
    goalMinutes,
  );

  const goalHours = goalMinutes / 60;

  const maxDailySeconds = Math.max(
    60,
    ...summary.days.map((day) => day.seconds),
  );

  return (
    <>
      <div className="mt-5 flex flex-wrap items-center gap-5">
        <div
          role="progressbar"
          aria-label="Weekly study goal progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.progress}
          aria-valuetext={`${formatMinutes(summary.totalSeconds)} of ${goalHours} hours`}
          className="relative flex size-24 shrink-0 items-center justify-center"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            className="absolute inset-0 size-full -rotate-90"
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              strokeWidth="9"
              className="stroke-background"
            />

            <circle
              cx="50"
              cy="50"
              r="44"
              fill="none"
              stroke="#7c3aed"
              strokeWidth="9"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${summary.progress} 100`}
            />
          </svg>

          <span
            aria-hidden="true"
            className="relative text-xl font-bold text-foreground"
          >
            {summary.progress}%
          </span>
        </div>

        <div>
          <p className="text-2xl font-semibold tracking-tight text-foreground">
            {formatMinutes(summary.totalSeconds)}
          </p>

          <p className="mt-1 text-sm text-muted">
            of {goalHours}h goal
          </p>

          {summary.streak > 0 && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-1 text-xs font-semibold text-amber-600">
              <span aria-hidden="true">🔥</span>
              {summary.streak}-day streak
            </p>
          )}
        </div>
      </div>

      <ul
        aria-label="Study time by day, Monday to Sunday"
        className="mt-auto grid grid-cols-7 gap-2 pt-6"
      >
        {summary.days.map((day) => {
          const height =
            day.seconds > 0
              ? Math.max(
                  5,
                  (day.seconds / maxDailySeconds) * 100,
                )
              : 0;

          return (
            <li key={day.date} className="min-w-0 text-center">
              <div
                aria-hidden="true"
                className="relative h-14 overflow-hidden rounded-md bg-background"
              >
                <div
                  style={{ height: `${height}%` }}
                  className={`absolute inset-x-0 bottom-0 rounded-md ${
                    day.isToday
                      ? "bg-gradient-to-t from-indigo-600 to-violet-500"
                      : "bg-violet-400/70"
                  }`}
                />
              </div>

              <span
                aria-hidden="true"
                className={`mt-2 block text-[10px] ${
                  day.isToday
                    ? "font-semibold text-primary"
                    : "text-muted"
                }`}
              >
                {day.label}
              </span>

              <span className="sr-only">
                {day.date}
                {day.isToday ? ", today" : ""}
                {": "}
                {day.isFuture
                  ? "Upcoming day"
                  : formatMinutes(day.seconds)}
              </span>
            </li>
          );
        })}
      </ul>

      {summary.totalSeconds === 0 && (
        <p className="mt-3 text-xs leading-5 text-muted">
          Watch a lesson to start this week&apos;s progress.
        </p>
      )}
    </>
  );
}