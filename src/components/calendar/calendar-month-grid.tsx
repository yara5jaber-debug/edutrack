"use client";

import CalendarMobileMonth from "@/components/calendar/calendar-mobile-month";

import { useCurrentTime } from "@/hooks/use-current-time";
import { getCalendarDay } from "@/lib/calendar-date";
import {
  calendarEventStyles,
  calendarTimeFormatter,
  eventOccursOnDay,
} from "@/lib/calendar-presentation";
import type { CalendarEvent } from "@/types/calendar-event";

type CalendarMonthGridProps = {
  month: string;
  events: CalendarEvent[];
  selectedDay: string | null;
  onSelectDay: (day: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
};

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function CalendarMonthGrid({
  month,
  events,
  selectedDay,
  onSelectDay,
  onSelectEvent,
}: CalendarMonthGridProps) {
  const now = useCurrentTime();
  const today = now === null ? null : getCalendarDay(new Date(now));

  const firstDate = new Date(`${month}-01T12:00:00Z`);
  const offset = (firstDate.getUTCDay() + 6) % 7;

  const lastDate = new Date(firstDate);
  lastDate.setUTCMonth(lastDate.getUTCMonth() + 1);
  lastDate.setUTCDate(0);

  const weekCount = Math.ceil((offset + lastDate.getUTCDate()) / 7);

  const sortedEvents = [...events]
    .filter((event) => Number.isFinite(Date.parse(event.start)))
    .sort(
      (first, second) => Date.parse(first.start) - Date.parse(second.start),
    );

  return (
    <section
      aria-label="Monthly calendar"
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <CalendarMobileMonth
        month={month}
        events={sortedEvents}
        selectedDay={selectedDay}
        today={today}
        onSelectDay={onSelectDay}
      />
      <div
        role="region"
        aria-label="Calendar event grid"
        tabIndex={0}
        className="hidden overflow-x-auto md:block focus-visible:outline-2 focus-visible:outline-primary"
      >
        <table className="w-full min-w-[700px] table-fixed border-collapse">
          <caption className="sr-only">
            Calendar for {month}. Select an event to view details.
          </caption>

          <thead>
            <tr>
              {weekdays.map((weekday) => (
                <th
                  key={weekday}
                  scope="col"
                  className="border-b border-border bg-background px-3 py-2.5 text-left text-xs font-medium uppercase text-muted"
                >
                  <abbr title={weekday} className="no-underline">
                    {weekday.slice(0, 3)}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {Array.from({ length: weekCount }, (_, weekIndex) => (
              <tr key={weekIndex}>
                {weekdays.map((weekday, weekdayIndex) => {
                  const date = new Date(firstDate);

                  date.setUTCDate(1 - offset + weekIndex * 7 + weekdayIndex);

                  const dayKey = date.toISOString().slice(0, 10);
                  const isOutsideMonth = dayKey.slice(0, 7) !== month;

                  const dayEvents = sortedEvents.filter((event) =>
                    eventOccursOnDay(event, dayKey),
                  );

                  const isToday = dayKey === today;

                  return (
                    <td
                      key={weekday}
                      className={`border border-border p-0 align-top ${
                        selectedDay === dayKey
                          ? "bg-primary/5"
                          : isOutsideMonth
                            ? "bg-background/60"
                            : ""
                      }`}
                    >
                      <div className="min-h-32 min-w-0 p-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectDay(dayKey)}
                          aria-pressed={selectedDay === dayKey}
                          aria-current={isToday ? "date" : undefined}
                          aria-label={`${dayKey}, ${dayEvents.length} events`}
                          className={`mb-1 flex size-7 items-center justify-center rounded-full text-xs focus-visible:outline-2 focus-visible:outline-primary ${
                            isToday
                              ? "bg-primary font-semibold text-primary-foreground"
                              : isOutsideMonth
                                ? "text-muted hover:bg-primary/10"
                                : "text-foreground hover:bg-primary/10"
                          }`}
                        >
                          {date.getUTCDate()}
                        </button>

                        <div className="flex min-w-0 flex-col gap-1">
                          {dayEvents.slice(0, 3).map((event) => {
                            const time = calendarTimeFormatter.format(
                              new Date(event.start),
                            );

                            return (
                              <button
                                key={event.id}
                                type="button"
                                onClick={() => onSelectEvent(event)}
                                aria-label={`${time} ${event.title}, view details`}
                                title={`${time} ${event.title}`}
                                className={`block w-full truncate rounded-md border px-1 py-0.5 text-left text-xs leading-4 focus-visible:outline-2 focus-visible:outline-primary ${
                                  calendarEventStyles[event.type].badge
                                }`}
                              >
                                <span className="mr-1 opacity-80">{time}</span>

                                {event.title}
                              </button>
                            );
                          })}

                          {dayEvents.length > 3 && (
                            <button
                              type="button"
                              onClick={() => onSelectDay(dayKey)}
                              className="rounded px-1 text-left text-xs text-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                            >
                              +{dayEvents.length - 3} more
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
