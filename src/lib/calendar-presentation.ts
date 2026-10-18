import { getCalendarDay } from "@/lib/calendar-date";
import type {
  CalendarEvent,
  CalendarEventType,
} from "@/types/calendar-event";

export const calendarEventStyles = {
  class: {
    label: "Class",
    dot: "bg-violet-500",
    badge:
      "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  assignment: {
    label: "Assignment",
    dot: "bg-amber-500",
    badge:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  workshop: {
    label: "Workshop",
    dot: "bg-emerald-500",
    badge:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  meeting: {
    label: "Meeting",
    dot: "bg-sky-500",
    badge:
      "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  exam: {
    label: "Exam",
    dot: "bg-rose-500",
    badge:
      "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
} satisfies Record<
  CalendarEventType,
  { label: string; dot: string; badge: string }
>;

export const calendarTimeFormatter = new Intl.DateTimeFormat(
  "en-GB",
  {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Hebron",
  },
);

export function eventOccursOnDay(
  event: CalendarEvent,
  day: string,
): boolean {
  const start = Date.parse(event.start);

  if (!Number.isFinite(start)) {
    return false;
  }

  const end = Date.parse(event.end);

  const lastMoment = Number.isFinite(end)
    ? Math.max(start, end - 1)
    : start;

  return (
    getCalendarDay(new Date(start)) <= day &&
    getCalendarDay(new Date(lastMoment)) >= day
  );
}