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

const eventColors = {
  class: "bg-blue-50 text-blue-700",
  assignment: "bg-amber-50 text-amber-700",
  exam: "bg-red-50 text-red-700",
  meeting: "bg-purple-50 text-purple-700",
  workshop: "bg-emerald-50 text-emerald-700",
} satisfies Record<CalendarEvent["type"], string>;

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

  const weekCount = Math.ceil(
    (firstWeekday + daysInMonth) / 7,
  );

  const eventsByDay = new Map<string, CalendarEvent[]>();

  const sortedEvents = [...events].sort(
    (first, second) =>
      new Date(first.start).getTime() -
      new Date(second.start).getTime(),
  );

  for (const event of sortedEvents) {
    const day = getCalendarDay(new Date(event.start));
    const dayEvents = eventsByDay.get(day) ?? [];

    dayEvents.push(event);
    eventsByDay.set(day, dayEvents);
  }

  return (
    <section
      aria-label="Monthly calendar"
      className="min-w-0 overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <p className="text-sm font-semibold text-foreground">
          Your monthly schedule
        </p>

        <p className="text-xs leading-6 text-muted">
          Select a day to view its events.
        </p>
      </div>

      <div
        role="region"
        aria-label="Calendar table; scroll horizontally on smaller screens"
        tabIndex={0}
        className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary"
      >
        <table className="w-full min-w-[700px] table-fixed border-collapse">
          <caption className="sr-only">
            Events calendar for {month}. Select a day to view
            its events.
          </caption>

          <thead>
            <tr>
              {weekdays.map((weekday) => (
                <th
                  key={weekday}
                  scope="col"
                  className="border-b border-border bg-background px-2 py-3 text-center text-xs font-semibold text-muted"
                >
                  <abbr
                    title={weekday}
                    className="no-underline"
                  >
                    {weekday.slice(0, 3)}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {Array.from(
              { length: weekCount },
              (_, weekIndex) => (
                <tr key={weekIndex}>
                  {Array.from(
                    { length: 7 },
                    (_, weekdayIndex) => {
                      const cellIndex =
                        weekIndex * 7 + weekdayIndex;

                      const dayNumber =
                        cellIndex - firstWeekday + 1;

                      if (
                        dayNumber < 1 ||
                        dayNumber > daysInMonth
                      ) {
                        return (
                          <td
                            key={weekdayIndex}
                            className="h-36 border border-border bg-background/60"
                          />
                        );
                      }

                      const dayKey = `${month}-${String(
                        dayNumber,
                      ).padStart(2, "0")}`;

                      const dayEvents =
                        eventsByDay.get(dayKey) ?? [];

                      const isSelected =
                        selectedDay === dayKey;

                      const previewEvents =
                        dayEvents.slice(0, 2);

                      const remainingCount =
                        dayEvents.length -
                        previewEvents.length;

                      return (
                        <td
                          key={weekdayIndex}
                          className="border border-border p-0 align-top"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onSelectDay(dayKey)
                            }
                            aria-pressed={isSelected}
                            aria-label={`${dayKey}, ${
                              dayEvents.length
                            } ${
                              dayEvents.length === 1
                                ? "event"
                                : "events"
                            }`}
                            className={`flex min-h-36 w-full min-w-0 flex-col gap-2 p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${
                              isSelected
                                ? "bg-primary/10"
                                : "hover:bg-background"
                            }`}
                          >
                            <span
                              className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                                isSelected
                                  ? "bg-primary text-primary-foreground"
                                  : "text-foreground"
                              }`}
                            >
                              {dayNumber}
                            </span>

                            <span
                              aria-hidden="true"
                              className="flex w-full min-w-0 flex-col gap-1.5"
                            >
                              {previewEvents.map(
                                (event) => (
                                  <span
                                    key={event.id}
                                    title={event.title}
                                    className={`block truncate rounded-md px-2 py-1 text-xs font-medium ${
                                      eventColors[
                                        event.type
                                      ]
                                    }`}
                                  >
                                    {event.title}
                                  </span>
                                ),
                              )}

                              {remainingCount > 0 && (
                                <span className="px-1 text-xs font-medium text-muted">
                                  +{remainingCount} more
                                </span>
                              )}
                            </span>
                          </button>
                        </td>
                      );
                    },
                  )}
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>

      <p className="border-t border-border px-5 py-3 text-xs leading-6 text-muted">
        Events appear on their start date. Select a day to
        see the full details below.
      </p>
    </section>
  );
}