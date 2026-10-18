export type CalendarView = "month" | "week" | "day";

export function shiftCalendarDay(
  day: string,
  amount: number,
): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);

  return date.toISOString().slice(0, 10);
}

export function getCalendarWeek(day: string): string[] {
  const date = new Date(`${day}T12:00:00Z`);
  const offset = (date.getUTCDay() + 6) % 7;

  return Array.from({ length: 7 }, (_, index) =>
    shiftCalendarDay(day, index - offset),
  );
}

const dayTitleFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const monthTitleFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const weekTitleFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function getCalendarTitle(
  view: CalendarView,
  month: string,
  day: string,
): string {
  if (view === "month") {
    return monthTitleFormatter.format(
      new Date(`${month}-01T12:00:00Z`),
    );
  }

  if (view === "day") {
    return dayTitleFormatter.format(
      new Date(`${day}T12:00:00Z`),
    );
  }

  const week = getCalendarWeek(day);

  return weekTitleFormatter.formatRange(
    new Date(`${week[0]}T12:00:00Z`),
    new Date(`${week[6]}T12:00:00Z`),
  );
}