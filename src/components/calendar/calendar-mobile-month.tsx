"use client";

import {
  calendarEventStyles,
  eventOccursOnDay,
} from "@/lib/calendar-presentation";
import type { CalendarEvent } from "@/types/calendar-event";

type CalendarMobileMonthProps = {
  month: string;
  events: CalendarEvent[];
  selectedDay: string | null;
  today: string | null;
  onSelectDay: (day: string) => void;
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
const dayFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default function CalendarMobileMonth({
  month,
  events,
  selectedDay,
  today,
  onSelectDay,
}: CalendarMobileMonthProps) {
  const firstDate = new Date(`${month}-01T12:00:00Z`);
  const offset = (firstDate.getUTCDay() + 6) % 7;
  const lastDate = new Date(firstDate);
  lastDate.setUTCMonth(lastDate.getUTCMonth() + 1);
  lastDate.setUTCDate(0);
  const cellCount = Math.ceil((offset + lastDate.getUTCDate()) / 7) * 7;

  return (
    <div className="p-3 md:hidden">
      <div aria-hidden="true" className="grid grid-cols-7">
        {weekdays.map((day) => (
          <span
            key={day}
            className="py-2 text-center text-xs font-medium text-muted"
          >
            {day[0]}
          </span>
        ))}
      </div>
      <div
        role="group"
        aria-label="Select a calendar day"
        className="grid grid-cols-7 gap-y-1"
      >
        {Array.from({ length: cellCount }, (_, index) => {
          const date = new Date(firstDate);
          date.setUTCDate(1 - offset + index);
          const dayKey = date.toISOString().slice(0, 10);
          const outside = dayKey.slice(0, 7) !== month;
          const selected = dayKey === selectedDay;
          const isToday = dayKey === today;
          const dayEvents = events.filter((event) =>
            eventOccursOnDay(event, dayKey),
          );
          const eventTypes = [...new Set(dayEvents.map((event) => event.type))];

          return (
            <button
              key={dayKey}
              type="button"
              onClick={() => onSelectDay(dayKey)}
              aria-label={`${dayFormatter.format(date)}, ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`}
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              className={`flex h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${
                selected
                  ? "bg-primary text-primary-foreground"
                  : isToday
                    ? "font-semibold text-primary hover:bg-primary/10"
                    : outside
                      ? "text-muted/70 hover:bg-background"
                      : "text-foreground hover:bg-background"
              }`}
            >
              <span>{date.getUTCDate()}</span>
              <span
                aria-hidden="true"
                className="flex h-1.5 items-center justify-center gap-0.5"
              >
                {eventTypes.slice(0, 3).map((type) => (
                  <span
                    key={type}
                    className={`size-1.5 rounded-full ${selected ? "bg-primary-foreground/80" : calendarEventStyles[type].dot}`}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
