"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { useCalendarEvents } from "@/hooks/use-calendar-events";
import {
  getCalendarDay,
  getCalendarMonth,
} from "@/lib/calendar-date";

type DashboardEventsProps = {
  userId: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

export default function DashboardEvents({
  userId,
}: DashboardEventsProps) {
  const [now, setNow] = useState<number | null>(null);

  const {
    data: events,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCalendarEvents(userId);

  useEffect(() => {
    function updateClock() {
      setNow(Date.now());
    }

    const timeoutId = window.setTimeout(updateClock, 0);
    const intervalId = window.setInterval(updateClock, 60_000);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        updateClock();
      }
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, []);

  const upcomingEvents = (events ?? [])
    .filter(
      (event) =>
        now !== null &&
        new Date(event.end).getTime() > now,
    )
    .sort(
      (first, second) =>
        new Date(first.start).getTime() -
        new Date(second.start).getTime(),
    )
    .slice(0, 3);

  return (
    <section
      aria-labelledby="dashboard-events-heading"
      className="rounded-2xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="dashboard-events-heading"
          className="text-xl font-semibold text-foreground"
        >
          Upcoming events
        </h2>

        <Link
          href="/calendar"
          className="rounded text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          View calendar
        </Link>
      </div>

      <p className="mt-2 text-xs leading-6 text-muted">
        Times are shown in the Palestine time zone.
      </p>

      {isError ? (
        <div className="mt-5">
          <p role="alert" className="text-sm text-red-700">
            We could not load your upcoming events.
          </p>

          <button
            type="button"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="mt-4 rounded-xl border border-border px-4 py-3 text-sm font-medium text-foreground transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isFetching ? "Trying again..." : "Try again"}
          </button>
        </div>
      ) : isPending || now === null ? (
        <p role="status" className="mt-5 text-sm text-muted">
          Loading your schedule...
        </p>
      ) : upcomingEvents.length === 0 ? (
        <div className="mt-5 rounded-xl bg-background p-5">
          <p className="font-medium text-foreground">
            No upcoming events
          </p>

          <p className="mt-2 text-sm leading-6 text-muted">
            Check your calendar to explore your schedule.
          </p>
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {upcomingEvents.map((event) => {
            const start = new Date(event.start);

            const isOngoing =
              now !== null && start.getTime() <= now;

            const params = new URLSearchParams({
              month: getCalendarMonth(start),
              day: getCalendarDay(start),
            });

            return (
              <li key={event.id}>
                <Link
                  href={`/calendar?${params.toString()}`}
                  className="block rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
                      {event.type}
                    </span>

                    {isOngoing && (
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                        Happening now
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 wrap-break-word text-sm font-semibold leading-6 text-foreground">
                    {event.title}
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-muted">
                    <time dateTime={event.start}>
                      {dateFormatter.format(start)}
                    </time>
                  </p>

                  <p className="mt-2 wrap-break-word text-xs leading-6 text-muted">
                    Location: {event.location}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}