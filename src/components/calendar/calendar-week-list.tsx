"use client";

import {
  calendarEventStyles,
  eventOccursOnDay,
} from "@/lib/calendar-presentation";
import { getCalendarWeek } from "@/lib/calendar-view";
import type { CalendarEvent } from "@/types/calendar-event";

type CalendarWeekListProps = {
  day: string;
  events: CalendarEvent[];
  onSelectDay: (day: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

export default function CalendarWeekList({
  day,
  events,
  onSelectDay,
  onSelectEvent,
}: CalendarWeekListProps) {
  return (
    <div className="space-y-6 md:hidden">
      {getCalendarWeek(day).map((dayKey) => {
        const dayEvents = events.filter((event) =>
          eventOccursOnDay(event, dayKey),
        );

        return (
          <section
            key={dayKey}
            aria-labelledby={`week-day-${dayKey}`}
          >
            <h3
              id={`week-day-${dayKey}`}
              className="mb-2 text-sm font-semibold text-foreground"
            >
              <button
                type="button"
                onClick={() => onSelectDay(dayKey)}
                className="rounded text-left hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
              >
                {dateFormatter.format(new Date(`${dayKey}T12:00:00Z`))}
              </button>
            </h3>

            {dayEvents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-5 text-sm text-muted">
                No events scheduled
              </div>
            ) : (
              <ul className="space-y-2">
                {dayEvents.map((event) => {
                  const start = new Date(event.start);
                  const end = new Date(event.end);
                  const hasEnd =
                    Number.isFinite(end.getTime()) &&
                    end.getTime() > start.getTime();

                  return (
                    <li key={event.id}>
                      <button
                        type="button"
                        onClick={() => onSelectEvent(event)}
                        aria-haspopup="dialog"
                        className="flex w-full items-stretch gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-primary sm:gap-4"
                      >
                        <span className="w-24 shrink-0 text-xs leading-5 text-muted sm:w-28">
                          {timeFormatter.format(start)}
                          {hasEnd && ` – ${timeFormatter.format(end)}`}
                        </span>

                        <span
                          aria-hidden="true"
                          className={`w-1 shrink-0 rounded-full ${
                            calendarEventStyles[event.type].dot
                          }`}
                        />

                        <span className="min-w-0 flex-1">
                          <span className="block wrap-break-word text-sm font-semibold leading-5 text-foreground">
                            {event.title}
                          </span>

                          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                            <span>
                              {calendarEventStyles[event.type].label}
                            </span>

                            {event.location && (
                              <span className="inline-flex min-w-0 items-center gap-1">
                                <svg
                                  aria-hidden="true"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={1.75}
                                  className="size-3.5 shrink-0"
                                >
                                  <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                                  <circle cx="12" cy="10" r="3" />
                                </svg>

                                <span className="wrap-break-word">
                                  {event.location}
                                </span>
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}