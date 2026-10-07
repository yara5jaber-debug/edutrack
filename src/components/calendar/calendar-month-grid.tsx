"use client";

import { getCalendarDay } from "@/lib/calendar-date";
import type { CalendarEvent } from "@/types/calendar-event";

type CalendarMonthGridProps = {
  month: string;
  events: CalendarEvent[];
  selectedDay: string | null;
  onSelectDay: (day: string) => void;
};

const weekdays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function CalendarMonthGrid({
  month,
  events,
  selectedDay,
  onSelectDay,
}: CalendarMonthGridProps) {
  const firstDate = new Date(`${month}-01T12:00:00.000Z`);
  const firstWeekday = firstDate.getUTCDay();

  const lastDate = new Date(firstDate);
  lastDate.setUTCMonth(lastDate.getUTCMonth() + 1);
  lastDate.setUTCDate(0);

  const daysInMonth = lastDate.getUTCDate();

  const cellCount =
    Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

  const eventsByDay = new Map<string, CalendarEvent[]>();

  for (const event of events) {
    const day = getCalendarDay(new Date(event.start));
    const dayEvents = eventsByDay.get(day) ?? [];

    dayEvents.push(event);
    eventsByDay.set(day, dayEvents);
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="w-full min-w-[640px] table-fixed border-collapse">
        <caption className="sr-only">
          Events calendar for {month}. Select a day to view its events.
        </caption>

        <thead>
          <tr>
            {weekdays.map((weekday) => (
              <th
                key={weekday}
                scope="col"
                className="border-b border-border bg-background px-2 py-3 text-center text-xs font-medium text-muted"
              >
                <abbr title={weekday} className="no-underline">
                  {weekday.slice(0, 3)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {Array.from({ length: cellCount / 7 }, (_, weekIndex) => (
            <tr key={weekIndex}>
              {Array.from({ length: 7 }, (_, weekdayIndex) => {
                const cellIndex = weekIndex * 7 + weekdayIndex;
                const dayNumber = cellIndex - firstWeekday + 1;

                if (dayNumber < 1 || dayNumber > daysInMonth) {
                  return (
                    <td
                      key={weekdayIndex}
                      className="h-28 border border-border bg-background/50"
                    />
                  );
                }

                const dayKey =
                  `${month}-${String(dayNumber).padStart(2, "0")}`;

                const dayEvents = eventsByDay.get(dayKey) ?? [];
                const isSelected = selectedDay === dayKey;

                return (
                  <td
                    key={weekdayIndex}
                    className="h-28 border border-border p-0 align-top"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDay(dayKey)}
                      aria-pressed={isSelected}
                      aria-label={`${dayKey}, ${dayEvents.length} events`}
                      className={`flex min-h-28 w-full flex-col gap-2 p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${
                        isSelected
                          ? "bg-primary/10"
                          : "hover:bg-background"
                      }`}
                    >
                      <span
                        className={`flex size-7 items-center justify-center rounded-full text-sm font-medium ${
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground"
                        }`}
                      >
                        {dayNumber}
                      </span>

                      {dayEvents.length > 0 && (
                        <span className="text-xs font-medium text-primary">
                          {dayEvents.length}{" "}
                          {dayEvents.length === 1 ? "event" : "events"}
                        </span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}