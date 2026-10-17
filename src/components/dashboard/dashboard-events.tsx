"use client";

import Link from "next/link";

import { useCalendarEvents } from "@/hooks/use-calendar-events";
import { useCurrentTime } from "@/hooks/use-current-time";
import {
  getCalendarDay,
  getCalendarMonth,
} from "@/lib/calendar-date";
import type { CalendarEventType } from "@/types/calendar-event";

type DashboardEventsProps = {
  userId: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Hebron",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Hebron",
});

const eventLabels: Record<CalendarEventType, string> = {
  class: "Live class",
  assignment: "Assignment",
  exam: "Exam",
  meeting: "Meeting",
  workshop: "Workshop",
};

const eventColors: Record<CalendarEventType, string> = {
  class: "bg-blue-400",
  assignment: "bg-amber-400",
  exam: "bg-rose-400",
  meeting: "bg-purple-400",
  workshop: "bg-emerald-400",
};

export default function DashboardEvents({
  userId,
}: DashboardEventsProps) {
  const now = useCurrentTime();
  const eventsQuery = useCalendarEvents(userId);

  const today =
    now === null ? null : getCalendarDay(new Date(now));

  const todayEvents = (eventsQuery.data ?? [])
    .filter((event) => {
      const start = new Date(event.start);
      const end = new Date(event.end);

      if (
        !today ||
        !Number.isFinite(start.getTime()) ||
        !Number.isFinite(end.getTime())
      ) {
        return false;
      }

      const lastMoment = new Date(
        Math.max(start.getTime(), end.getTime() - 1),
      );

      return (
        getCalendarDay(start) <= today &&
        getCalendarDay(lastMoment) >= today
      );
    })
    .sort(
      (first, second) =>
        Date.parse(first.start) - Date.parse(second.start),
    );

  return (
    <section
      aria-labelledby="today-schedule-heading"
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="today-schedule-heading"
            className="text-base font-semibold text-foreground"
          >
            Today&apos;s schedule
          </h2>

          <p className="mt-1 text-sm text-muted">
            {now === null
              ? "Loading date..."
              : dateFormatter.format(new Date(now))}
          </p>
        </div>

        <Link
          href="/calendar"
          className="inline-flex items-center gap-2 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          Calendar
          <span aria-hidden="true">→</span>
        </Link>
      </div>

      {eventsQuery.isError ? (
        <div className="mt-5">
          <p role="alert" className="text-sm text-muted">
            We could not load your schedule.
          </p>

          <button
            type="button"
            disabled={eventsQuery.isFetching}
            onClick={() => void eventsQuery.refetch()}
            className="mt-3 rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          >
            {eventsQuery.isFetching
              ? "Trying again..."
              : "Try again"}
          </button>
        </div>
      ) : eventsQuery.isPending || now === null ? (
        <p role="status" className="mt-5 text-sm text-muted">
          Loading your schedule...
        </p>
      ) : todayEvents.length === 0 ? (
        <p className="mt-5 rounded-xl border border-border p-4 text-sm leading-6 text-muted">
          No events scheduled for today.
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {todayEvents.map((event) => {
            const start = new Date(event.start);
            const end = new Date(event.end);

            const isDone = end.getTime() <= now;
            const isOngoing =
              start.getTime() <= now && !isDone;

            const params = new URLSearchParams({
              month: getCalendarMonth(new Date(now)),
              day: getCalendarDay(new Date(now)),
            });

            return (
              <li key={event.id}>
                <Link
                  href={`/calendar?${params.toString()}`}
                  className="flex items-stretch gap-3 rounded-xl border border-border px-4 py-3 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="w-11 shrink-0 text-center">
                    <time
                      dateTime={event.start}
                      className="block text-sm font-semibold text-muted"
                    >
                      {timeFormatter.format(start)}
                    </time>

                    <span className="mt-0.5 block text-[11px] text-muted">
                      {isDone
                        ? "Done"
                        : isOngoing
                          ? "Now"
                          : "Upcoming"}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-1 shrink-0 rounded-full ${eventColors[event.type]}`}
                  />

                  <div className="min-w-0">
                    <h3 className="text-sm font-medium leading-5 text-foreground">
                      {event.title}
                    </h3>

                    <p className="mt-0.5 text-xs leading-5 text-muted">
                      {eventLabels[event.type]}
                      {event.location
                        ? ` · ${event.location}`
                        : ""}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}