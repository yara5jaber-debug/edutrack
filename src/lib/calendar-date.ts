const monthFormatter = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "2-digit",
  timeZone: "Asia/Hebron",
});

export function getCalendarMonth(date: Date): string {
  const parts = monthFormatter.formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;

  return `${year}-${month}`;
}

export function isValidCalendarMonth(
  value: string | null,
): value is string {
  return (
    value !== null &&
    /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value)
  );
}

export function shiftCalendarMonth(
  month: string,
  direction: -1 | 1,
): string {
  const date = new Date(`${month}-01T12:00:00.000Z`);

  date.setUTCMonth(date.getUTCMonth() + direction);

  const year = date.getUTCFullYear();
  const nextMonth = String(date.getUTCMonth() + 1).padStart(2, "0");

  return `${year}-${nextMonth}`;
}

const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Hebron",
});

export function getCalendarDay(date: Date): string {
  const parts = dayFormatter.formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

export function isValidCalendarDay(
  value: string | null,
  month: string,
): value is string {
  if (
    !value ||
    !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value) ||
    !value.startsWith(`${month}-`)
  ) {
    return false;
  }

  const date = new Date(`${value}T12:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}