"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import CalendarMonthGrid from "@/components/calendar/calendar-month-grid";
import { useCalendarEvents } from "@/hooks/use-calendar-events";
import {
  getCalendarDay,
  getCalendarMonth,
  isValidCalendarDay,
  isValidCalendarMonth,
  shiftCalendarMonth,
} from "@/lib/calendar-date";
import type { CalendarEventType } from "@/types/calendar-event";

type CalendarAgendaProps = {
  userId: string;
  initialMonth: string;
};

const eventLabels: Record<CalendarEventType, string> = {
  class: "Live class",
  assignment: "Assignment deadline",
  exam: "Exam",
  meeting: "Meeting",
  workshop: "Workshop",
};

const eventColors: Record<CalendarEventType, string> = {
  class: "bg-blue-50 text-blue-700",
  assignment: "bg-amber-50 text-amber-700",
  exam: "bg-red-50 text-red-700",
  meeting: "bg-purple-50 text-purple-700",
  workshop: "bg-emerald-50 text-emerald-700",
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Hebron",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

const monthTitleFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const navigationButtonClassName =
  "min-h-11 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40";
export default function CalendarAgenda({
  userId,
  initialMonth,
}: CalendarAgendaProps) {
  const searchParams = useSearchParams();

  const requestedMonth = searchParams.get("month");

  const selectedMonth = isValidCalendarMonth(requestedMonth)
    ? requestedMonth
    : initialMonth;

  const requestedDay = searchParams.get("day");

  const selectedDay = isValidCalendarDay(
    requestedDay,
    selectedMonth,
  )
    ? requestedDay
    : null;

  const {
    data: events,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCalendarEvents(userId);

  function selectMonth(month: string) {
    if (!isValidCalendarMonth(month)) {
      return;
    }

    if (month === selectedMonth && !searchParams.has("day")) {
      return;
    }

    const url = new URL(window.location.href);

    url.searchParams.set("month", month);
    url.searchParams.delete("day");

    window.history.pushState(null, "", url.toString());
  }

  function selectDay(day: string | null) {
    if (day !== null && !isValidCalendarDay(day, selectedMonth)) {
      return;
    }

    if (day === selectedDay) {
      return;
    }

    const url = new URL(window.location.href);

    url.searchParams.set("month", selectedMonth);

    if (day) {
      url.searchParams.set("day", day);
    } else {
      url.searchParams.delete("day");
    }

    window.history.pushState(null, "", url.toString());
  }

  if (isPending) {
    return (
      <p role="status" className="text-sm text-muted">
        Loading your calendar...
      </p>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6"
      >
        <p className="text-sm text-red-700">
          We could not load your calendar. Please try again.
        </p>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground enabled:hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
        >
          {isFetching ? "Trying again..." : "Try again"}
        </button>
      </div>
    );
  }

  const monthEvents = (events ?? []).filter(
    (event) =>
      getCalendarMonth(new Date(event.start)) === selectedMonth,
  );

  const visibleEvents = selectedDay
    ? monthEvents.filter(
        (event) =>
          getCalendarDay(new Date(event.start)) === selectedDay,
      )
    : monthEvents;

  const monthTitle = monthTitleFormatter.format(
    new Date(`${selectedMonth}-01T12:00:00.000Z`),
  );

  return (
    <section
      aria-labelledby="agenda-heading"
      className="min-w-0 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h2
            id="agenda-heading"
            className="text-xl font-semibold text-foreground"
          >
            {monthTitle}
          </h2>

          <p className="mt-2 text-xs text-muted">
            Times are shown in the Palestine time zone.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <button
            type="button"
            aria-label="Previous month"
            disabled={selectedMonth === "1000-01"}
            onClick={() =>
              selectMonth(shiftCalendarMonth(selectedMonth, -1))
            }
            className={navigationButtonClassName}
          >
            ← Previous
          </button>

          <div>
            <label
              htmlFor="calendar-month"
              className="mb-2 block text-xs font-medium text-muted"
            >
              Select month
            </label>

            <input
              id="calendar-month"
              type="month"
              min="1000-01"
              max="9999-12"
              value={selectedMonth}
              onChange={(event) => selectMonth(event.target.value)}
              className="rounded-xl border border-border bg-surface px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
          </div>

          <button
            type="button"
            aria-label="Next month"
            disabled={selectedMonth === "9999-12"}
            onClick={() =>
              selectMonth(shiftCalendarMonth(selectedMonth, 1))
            }
            className={navigationButtonClassName}
          >
            Next →
          </button>

          <button
            type="button"
            onClick={() => selectMonth(initialMonth)}
            className={navigationButtonClassName}
          >
            Current month
          </button>
        </div>
      </div>

      <CalendarMonthGrid
        month={selectedMonth}
        events={monthEvents}
        selectedDay={selectedDay}
        onSelectDay={selectDay}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted">
          {visibleEvents.length} events
          {selectedDay
            ? ` on ${selectedDay}`
            : ` in ${monthTitle}`}
        </p>

        {selectedDay && (
          <button
            type="button"
            onClick={() => selectDay(null)}
            className="text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Show entire month
          </button>
        )}
      </div>

      {visibleEvents.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8">
          <h3 className="text-lg font-semibold text-foreground">
            {selectedDay
              ? "No events on this day"
              : "No events this month"}
          </h3>

          <p className="mt-2 text-sm text-muted">
            {selectedDay
              ? "Select another day or show the entire month."
              : "Choose another month to view your schedule."}
          </p>
        </div>
      ) : (
        <ol className="space-y-4">
          {visibleEvents.map((event) => {
            const start = new Date(event.start);
            const end = new Date(event.end);

            const hasEndTime =
              end.getTime() !== start.getTime();

            const endsOnAnotherDay =
              getCalendarDay(start) !== getCalendarDay(end);

            return (
              <li key={event.id}>
                <article className="grid gap-5 rounded-2xl border border-border bg-surface p-5 sm:grid-cols-[190px_minmax(0,1fr)] sm:p-6">
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      <time dateTime={event.start}>
                        {dateFormatter.format(start)}
                      </time>
                    </p>

                    <p className="mt-2 text-sm text-muted">
                      {timeFormatter.format(start)}

                      {hasEndTime && (
                        <>
                          {" – "}
                          <time dateTime={event.end}>
                            {endsOnAnotherDay &&
                              `${dateFormatter.format(end)}, `}
                            {timeFormatter.format(end)}
                          </time>
                        </>
                      )}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${eventColors[event.type]}`}
                    >
                      {eventLabels[event.type]}
                    </span>

                    <h3 className="mt-3 text-lg font-semibold text-foreground">
                      {event.title}
                    </h3>

                    <p className="mt-2 text-sm leading-7 text-muted">
                      {event.description}
                    </p>

                    <p className="mt-3 text-sm text-muted">
                      Location: {event.location}
                    </p>

                    {event.courseId && (
                      <Link
                        href={`/courses/${encodeURIComponent(event.courseId)}`}
                        className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
                      >
                        Open related course →
                      </Link>
                    )}
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}