"use client";

import CalendarWeekList from "@/components/calendar/calendar-week-list";
import { useCurrentTime } from "@/hooks/use-current-time";
import { getCalendarDay } from "@/lib/calendar-date";
import {
  calendarEventStyles,
  eventOccursOnDay,
} from "@/lib/calendar-presentation";
import { getCalendarWeek } from "@/lib/calendar-view";
import type { CalendarEvent } from "@/types/calendar-event";

type CalendarWeekGridProps = {
  day: string;
  events: CalendarEvent[];
  onSelectDay: (day: string) => void;
  onSelectEvent: (event: CalendarEvent) => void;
};

const weekdayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  timeZone: "UTC",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

export default function CalendarWeekGrid({
  day,
  events,
  onSelectDay,
  onSelectEvent,
}: CalendarWeekGridProps) {
  const now = useCurrentTime();
  const today = now === null ? null : getCalendarDay(new Date(now));
  const week = getCalendarWeek(day);

  return (
    <>
      <CalendarWeekList
        day={day}
        events={events}
        onSelectDay={onSelectDay}
        onSelectEvent={onSelectEvent}
      />

      <section
        aria-label="Weekly calendar"
        className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block"
      >
        <div
          role="region"
          aria-label="Weekly calendar; scroll horizontally"
          tabIndex={0}
          className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-primary"
        >
          <div className="grid min-w-[700px] grid-cols-7">
            {week.map((dayKey) => {
              const date = new Date(`${dayKey}T12:00:00Z`);
              const isToday = dayKey === today;
              const dayEvents = events.filter((event) =>
                eventOccursOnDay(event, dayKey),
              );

              return (
                <div
                  key={dayKey}
                  className="min-w-0 border-r border-border last:border-r-0"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDay(dayKey)}
                    aria-label={`View events for ${dayKey}`}
                    aria-current={isToday ? "date" : undefined}
                    className="flex h-[74px] w-full flex-col items-center justify-center gap-1 border-b border-border bg-background text-sm focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <span className="text-xs uppercase text-muted">
                      {weekdayFormatter.format(date)}
                    </span>

                    <span
                      className={`flex size-7 items-center justify-center rounded-full font-semibold ${
                        isToday
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {date.getUTCDate()}
                    </span>
                  </button>

                  <ul
                    aria-label={`Events on ${dayKey}`}
                    className="min-h-[308px] space-y-2 p-2"
                  >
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
                            className={`block w-full rounded-lg border p-2 text-left transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-primary ${
                              calendarEventStyles[event.type].badge
                            }`}
                          >
                            <span className="block text-[10px] leading-4">
                              {timeFormatter.format(start)}
                              {hasEnd && ` – ${timeFormatter.format(end)}`}
                            </span>

                            <span className="mt-0.5 block wrap-break-word text-xs font-medium leading-4">
                              {event.title}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}