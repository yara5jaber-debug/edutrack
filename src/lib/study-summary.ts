import type { StudyActivity } from "@/types/study-activity";

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Hebron",
});

const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

export function getStudyDayKey(date: Date): string {
  const parts = dayFormatter.formatToParts(date);

  const year = parts.find(
    (part) => part.type === "year",
  )!.value;

  const month = parts.find(
    (part) => part.type === "month",
  )!.value;

  const day = parts.find(
    (part) => part.type === "day",
  )!.value;

  return `${year}-${month}-${day}`;
}

function shiftDay(dayKey: string, amount: number): string {
  const date = new Date(`${dayKey}T12:00:00.000Z`);

  date.setUTCDate(date.getUTCDate() + amount);

  return date.toISOString().slice(0, 10);
}

export function getWeeklyStudySummary(
  activities: StudyActivity[],
  today: string,
  goalMinutes: number,
) {
  const secondsByDay = new Map<string, number>();
  const seenIds = new Set<string>();

  for (const activity of activities) {
    if (
      seenIds.has(activity.id) ||
      !Number.isFinite(activity.durationSeconds) ||
      activity.durationSeconds <= 0
    ) {
      continue;
    }

    const start = new Date(activity.startedAt);

    if (Number.isNaN(start.getTime())) {
      continue;
    }

    seenIds.add(activity.id);

    const dayKey = getStudyDayKey(start);

    if (dayKey > today) {
      continue;
    }

    secondsByDay.set(
      dayKey,
      (secondsByDay.get(dayKey) ?? 0) +
        activity.durationSeconds,
    );
  }

  const todayDate = new Date(`${today}T12:00:00.000Z`);
  const weekday = todayDate.getUTCDay();

  const daysSinceMonday = (weekday + 6) % 7;
  const monday = shiftDay(today, -daysSinceMonday);

  const days = dayLabels.map((label, index) => {
    const date = shiftDay(monday, index);

    return {
      date,
      label,
      seconds: secondsByDay.get(date) ?? 0,
      isToday: date === today,
      isFuture: date > today,
    };
  });

  const totalSeconds = days.reduce(
    (total, day) => total + day.seconds,
    0,
  );

  const goalSeconds =
    Number.isFinite(goalMinutes) && goalMinutes > 0
      ? goalMinutes * 60
      : 180 * 60;

  const progress = Math.min(
    100,
    Math.round((totalSeconds / goalSeconds) * 100),
  );

  let streak = 0;

  let streakDay =
    (secondsByDay.get(today) ?? 0) > 0
      ? today
      : shiftDay(today, -1);

  while ((secondsByDay.get(streakDay) ?? 0) > 0) {
    streak += 1;
    streakDay = shiftDay(streakDay, -1);
  }

  return {
    days,
    totalSeconds,
    totalMinutes: Math.floor(totalSeconds / 60),
    progress,
    streak,
  };
}