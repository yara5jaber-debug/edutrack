import { apiRequest } from "@/lib/api";
import type { CalendarEvent } from "@/types/calendar-event";

export async function getUserCalendarEvents(
  userId: string,
): Promise<CalendarEvent[]> {
  const query = new URLSearchParams({ userId });

  const events = await apiRequest<CalendarEvent[]>(
    `/calendarEvents?${query.toString()}`,
  );

  return [...events].sort(
    (first, second) =>
      new Date(first.start).getTime() -
      new Date(second.start).getTime(),
  );
}