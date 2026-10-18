"use client";

import { useId } from "react";

import { useAssignments } from "@/hooks/use-assignments";
import { useCurrentTime } from "@/hooks/use-current-time";
import { useDashboard } from "@/hooks/use-dashboard";
import { useStudyActivities } from "@/hooks/use-study-activities";
import { getStudyDayKey } from "@/lib/study-summary";
import type { StudyActivity } from "@/types/study-activity";

type ProfileAchievementsProps = {
  userId: string;
};

type AchievementIconName =
  | "steps"
  | "book"
  | "trophy"
  | "crown"
  | "fire"
  | "alarm"
  | "timer"
  | "graduate";

function AchievementIcon({
  name,
}: {
  name: AchievementIconName;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-6"
    >
      {name === "steps" && (
        <>
          <ellipse cx="7" cy="7" rx="3" ry="5" />
          <path d="M5 12v5a2 2 0 0 0 4 0v-5" />
          <ellipse cx="17" cy="12" rx="3" ry="5" />
          <path d="M15 17v3a2 2 0 0 0 4 0v-3" />
        </>
      )}

      {name === "book" && (
        <>
          <path d="M12 5v16" />
          <path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2" />
          <path d="M12 5c3-2 7-2 10-1v6" />
          <path d="m15 16 2 2 4-5" />
        </>
      )}

      {name === "trophy" && (
        <>
          <path d="M8 3h8v7a4 4 0 0 1-8 0V3Z" />
          <path d="M8 5H4v3a4 4 0 0 0 4 4M16 5h4v3a4 4 0 0 1-4 4" />
          <path d="M12 14v6M8 21h8M9 20h6" />
        </>
      )}

      {name === "crown" && (
        <>
          <path d="m3 6 5 4 4-7 4 7 5-4-3 12H6L3 6Z" />
          <path d="M6 21h12" />
        </>
      )}

      {name === "fire" && (
        <path d="M12 3c1 5-3 6-3 10-2-1-3-3-3-3-4 7 0 12 6 12 7 0 11-8 5-14 0 4-2 5-2 5 0-5-3-10-3-10Z" />
      )}

      {name === "alarm" && (
        <>
          <circle cx="12" cy="13" r="8" />
          <path d="m4 3-3 3M20 3l3 3M6 20l-2 2M18 20l2 2" />
          <path d="m8 13 3 3 5-6" />
        </>
      )}

      {name === "timer" && (
        <>
          <circle cx="12" cy="14" r="8" />
          <path d="M9 2h6M12 2v4M18 7l2-2M12 14l3-3" />
        </>
      )}

      {name === "graduate" && (
        <>
          <path d="m2 9 10-5 10 5-10 5L2 9Z" />
          <path d="M6 11v6c3 3 9 3 12 0v-6M22 9v7" />
        </>
      )}
    </svg>
  );
}

function getStudyTotals(
  activities: StudyActivity[],
  userId: string,
  now: number,
) {
  const seenIds = new Set<string>();
  const studyDays = new Set<string>();
  let seconds = 0;

  for (const activity of activities) {
    const startedAt = Date.parse(activity.startedAt);

    if (
      activity.userId !== userId ||
      activity.type !== "study_session" ||
      seenIds.has(activity.id) ||
      !Number.isFinite(startedAt) ||
      startedAt > now ||
      !Number.isFinite(activity.durationSeconds) ||
      activity.durationSeconds <= 0
    ) {
      continue;
    }

    seenIds.add(activity.id);
    seconds += activity.durationSeconds;
    studyDays.add(getStudyDayKey(new Date(startedAt)));
  }

  const days = [...studyDays].sort();

  let longestStreak = 0;
  let currentStreak = 0;
  let previousDay: number | null = null;

  for (const day of days) {
    const timestamp = Date.parse(`${day}T12:00:00Z`);

    currentStreak =
      previousDay !== null &&
      timestamp - previousDay === 86_400_000
        ? currentStreak + 1
        : 1;

    longestStreak = Math.max(longestStreak, currentStreak);
    previousDay = timestamp;
  }

  return {
    hours: seconds / 3600,
    longestStreak,
  };
}

export default function ProfileAchievements({
  userId,
}: ProfileAchievementsProps) {
  const headingId = useId();
  const dashboard = useDashboard(userId);
  const assignmentsQuery = useAssignments(userId);
  const studyQuery = useStudyActivities(userId);
  const now = useCurrentTime();

  const hasError =
    dashboard.isError ||
    assignmentsQuery.isError ||
    studyQuery.isError;

  const isPending =
    dashboard.isPending ||
    assignmentsQuery.isPending ||
    studyQuery.isPending ||
    now === null;

  const isFetching =
    dashboard.isFetching ||
    assignmentsQuery.isFetching ||
    studyQuery.isFetching;

  async function retry() {
    await Promise.all([
      dashboard.refetch(),
      assignmentsQuery.refetch(),
      studyQuery.refetch(),
    ]);
  }

  if (hasError || isPending) {
    return (
      <section
        aria-labelledby={headingId}
        className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
      >
        <h2
          id={headingId}
          className="text-base font-semibold text-foreground"
        >
          Achievements
        </h2>

        {hasError ? (
          <div role="alert" className="mt-3 text-sm text-muted">
            <p>We could not load your achievements.</p>

            <button
              type="button"
              disabled={isFetching}
              onClick={() => void retry()}
              className="mt-3 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
            >
              {isFetching ? "Trying again..." : "Try again"}
            </button>
          </div>
        ) : (
          <p role="status" className="mt-3 text-sm text-muted">
            Loading your achievements...
          </p>
        )}
      </section>
    );
  }

  const study = getStudyTotals(
    studyQuery.data ?? [],
    userId,
    now,
  );

  const onTimeAssignments = new Set(
    (assignmentsQuery.data ?? [])
      .filter((assignment) => {
        if (
          assignment.userId !== userId ||
          assignment.status !== "completed" ||
          !assignment.completedAt
        ) {
          return false;
        }

        const completedAt = Date.parse(assignment.completedAt);
        const dueAt = Date.parse(assignment.dueDate);

        return (
          Number.isFinite(completedAt) &&
          Number.isFinite(dueAt) &&
          completedAt <= now &&
          completedAt < dueAt
        );
      })
      .map((assignment) => assignment.id),
  ).size;

  const achievements: {
    title: string;
    description: string;
    icon: AchievementIconName;
    color: string;
    value: number;
    target: number;
  }[] = [
    {
      title: "First Steps",
      description: "Complete your first lesson",
      icon: "steps",
      color: "from-sky-400 to-indigo-500",
      value: dashboard.completedLessons,
      target: 1,
    },
    {
      title: "Bookworm",
      description: "Complete 25 lessons",
      icon: "book",
      color: "from-emerald-400 to-teal-600",
      value: dashboard.completedLessons,
      target: 25,
    },
    {
      title: "Course Finisher",
      description: "Finish a whole course",
      icon: "trophy",
      color: "from-amber-400 to-orange-500",
      value: dashboard.completedCourses,
      target: 1,
    },
    {
      title: "Triple Crown",
      description: "Finish three courses",
      icon: "crown",
      color: "from-yellow-400 to-amber-600",
      value: dashboard.completedCourses,
      target: 3,
    },
    {
      title: "On Fire",
      description: "Study 5 days in a row",
      icon: "fire",
      color: "from-orange-400 to-rose-500",
      value: study.longestStreak,
      target: 5,
    },
    {
      title: "Always On Time",
      description: "Submit 3 assignments before the deadline",
      icon: "alarm",
      color: "from-violet-400 to-purple-600",
      value: onTimeAssignments,
      target: 3,
    },
    {
      title: "Marathoner",
      description: "Study for 10 hours in total",
      icon: "timer",
      color: "from-blue-400 to-indigo-600",
      value: study.hours,
      target: 10,
    },
    {
      title: "Scholar",
      description: "Complete 60 lessons",
      icon: "graduate",
      color: "from-fuchsia-400 to-violet-600",
      value: dashboard.completedLessons,
      target: 60,
    },
  ];

  const unlockedCount = achievements.filter(
    (achievement) => achievement.value >= achievement.target,
  ).length;

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id={headingId}
            className="text-base font-semibold text-foreground"
          >
            Achievements
          </h2>

          <p className="mt-1 text-sm leading-6 text-muted">
            Milestones earned along your learning journey
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          {unlockedCount}/8 unlocked
        </span>
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {achievements.map((achievement) => {
          const unlocked =
            achievement.value >= achievement.target;

          const value = Math.min(
            achievement.value,
            achievement.target,
          );

          const progress =
            (value / achievement.target) * 100;

          const displayValue = Number(
            value.toFixed(1),
          );

          return (
            <li
              key={achievement.title}
              className={`flex min-w-0 items-center gap-3 rounded-2xl border p-4 ${
                unlocked
                  ? "border-border bg-surface"
                  : "border-dashed border-border bg-background"
              }`}
            >
              <span
                aria-hidden="true"
                className={`relative flex size-12 shrink-0 items-center justify-center rounded-2xl ${
                  unlocked
                    ? `bg-linear-to-br ${achievement.color} text-white shadow-md`
                    : "bg-border/30 text-muted"
                }`}
              >
                <AchievementIcon name={achievement.icon} />

                {!unlocked && (
                  <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-surface text-muted">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      className="size-3"
                    >
                      <rect
                        x="5"
                        y="10"
                        width="14"
                        height="11"
                        rx="2"
                      />
                      <path d="M8 10V6a4 4 0 0 1 8 0v4" />
                    </svg>
                  </span>
                )}
              </span>

              <div className="min-w-0 flex-1">
                <h3
                  className={`text-sm font-semibold ${
                    unlocked ? "text-foreground" : "text-muted"
                  }`}
                >
                  {achievement.title}
                  <span className="sr-only">
                    {unlocked ? " — Unlocked" : " — Locked"}
                  </span>
                </h3>

                <p className="text-xs leading-4 text-muted">
                  {achievement.description}
                </p>

                {!unlocked && (
                  <div className="mt-2 flex items-center gap-2">
                    <div
                      role="progressbar"
                      aria-label={`${achievement.title} progress`}
                      aria-valuemin={0}
                      aria-valuemax={achievement.target}
                      aria-valuenow={value}
                      aria-valuetext={`${displayValue} of ${achievement.target}`}
                      className="h-1 flex-1 overflow-hidden rounded-full bg-border"
                    >
                      <div
                        style={{ width: `${progress}%` }}
                        className="h-full rounded-full bg-primary/70"
                      />
                    </div>

                    <span className="shrink-0 text-[10px] text-muted tabular-nums">
                      {displayValue}/{achievement.target}
                    </span>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}