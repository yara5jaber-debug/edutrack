"use client";

import { calendarEventStyles } from "@/lib/calendar-presentation";
import type { CalendarEvent } from "@/types/calendar-event";

type CalendarDayEventsProps = {
  compact?: boolean;
  day: string;
  events: CalendarEvent[];
  onSelectEvent: (event: CalendarEvent) => void;
};

const dayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

export default function CalendarDayEvents({
  day,
  events,
  onSelectEvent,
  compact = false,
}: CalendarDayEventsProps) {
  const dayLabel = dayFormatter.format(new Date(`${day}T12:00:00Z`));

  return (
    <section
      aria-label={`Events for ${dayLabel}`}
      className={
        compact
          ? "space-y-3 md:rounded-2xl md:border md:border-border md:bg-surface md:p-6"
          : "rounded-2xl border border-border bg-surface p-4 sm:p-6"
      }
    >
      {compact && (
        <h3 className="text-sm font-semibold text-foreground md:hidden">
          {new Intl.DateTimeFormat("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            timeZone: "UTC",
          }).format(new Date(`${day}T12:00:00Z`))}
        </h3>
      )}
      {events.length === 0 ? (
        <p className="text-sm text-muted">No events on this day.</p>
      ) : (
        <ul className="space-y-3">
          {events.map((event) => {
            const style = calendarEventStyles[event.type];
            const start = new Date(event.start);
            const end = new Date(event.end);

            const hasEnd =
              Number.isFinite(end.getTime()) && end.getTime() > start.getTime();

            return (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => onSelectEvent(event)}
                  aria-haspopup="dialog"
                  className="flex min-h-16 w-full items-stretch gap-3 rounded-xl border border-border bg-surface p-3 text-left transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-4"
                >
                  <span
                    className={`${compact ? "w-[min(8rem,48%)]" : "w-20"} shrink-0 text-xs leading-5 text-muted sm:w-28`}
                  >
                    <time dateTime={event.start}>
                      {timeFormatter.format(start)}
                    </time>

                    {hasEnd && (
                      <>
                        {" – "}
                        <time dateTime={event.end}>
                          {timeFormatter.format(end)}
                        </time>
                      </>
                    )}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`w-1 shrink-0 rounded-full ${style.dot}`}
                  />

                  <span className="min-w-0 flex-1">
                    <span className="block wrap-break-word text-sm font-semibold leading-5 text-foreground">
                      {event.title}
                    </span>

                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-5 text-muted">
                      <span className="inline-flex items-center gap-1">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.75}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="size-3.5 shrink-0"
                        >
                          <rect x="5" y="4" width="14" height="17" rx="2" />
                          <rect x="9" y="2" width="6" height="4" rx="1" />
                          <path d="m9 13 2 2 4-4" />
                        </svg>

                        {style.label}
                      </span>

                      {event.location && (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={1.75}
                            strokeLinecap="round"
                            strokeLinejoin="round"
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
}
