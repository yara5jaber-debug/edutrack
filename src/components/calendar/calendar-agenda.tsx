"use client";

import { useSearchParams } from "next/navigation";

import CalendarDayEvents from "@/components/calendar/calendar-day-events";
import CalendarEmptyDay from "@/components/calendar/calendar-empty-day";
import CalendarMonthGrid from "@/components/calendar/calendar-month-grid";
import CalendarWeekGrid from "@/components/calendar/calendar-week-grid";
import { useCalendarEvents } from "@/hooks/use-calendar-events";
import { useCurrentTime } from "@/hooks/use-current-time";
import {
  getCalendarDay,
  getCalendarMonth,
  isValidCalendarDay,
  isValidCalendarMonth,
  shiftCalendarMonth,
} from "@/lib/calendar-date";
import {
  calendarEventStyles,
  eventOccursOnDay,
} from "@/lib/calendar-presentation";
import {
  getCalendarTitle,
  shiftCalendarDay,
  type CalendarView,
} from "@/lib/calendar-view";
import type {
  CalendarEvent,
  CalendarEventType,
} from "@/types/calendar-event";

import { useState } from "react";
import CalendarEventDialog from "@/components/calendar/calendar-event-dialog";

type CalendarAgendaProps = {
  userId: string;
  initialMonth: string;
};

const eventTypes: CalendarEventType[] = [
  "class",
  "assignment",
  "workshop",
  "meeting",
  "exam",
];

const views: CalendarView[] = ["month", "week", "day"];

const buttonClassName =
  "inline-flex h-10 items-center justify-center rounded-lg border border-border bg-surface px-3 text-sm font-medium shadow-sm transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-40";

function ArrowIcon({ next = false }: { next?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d={next ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} />
    </svg>
  );
}

export default function CalendarAgenda({
  userId,
  initialMonth,
}: CalendarAgendaProps) {
  const searchParams = useSearchParams();
    const [selectedEvent, setSelectedEvent] =
    useState<CalendarEvent | null>(null);
  const eventsQuery = useCalendarEvents(userId);
  const now = useCurrentTime();

  const requestedMonth = searchParams.get("month");

  const selectedMonth = isValidCalendarMonth(requestedMonth)
    ? requestedMonth
    : initialMonth;

  const requestedView = searchParams.get("view");

  const selectedView: CalendarView =
    requestedView === "week" || requestedView === "day"
      ? requestedView
      : "month";

  const requestedDay = searchParams.get("day");

  const selectedDay = isValidCalendarDay(
    requestedDay,
    selectedMonth,
  )
    ? requestedDay
    : null;

  const today = now === null
    ? null
    : getCalendarDay(new Date(now));

  const anchorDay =
    selectedDay ??
    (today?.startsWith(`${selectedMonth}-`)
      ? today
      : `${selectedMonth}-01`);

  function updateCalendar(
    month: string,
    day: string | null,
    view: CalendarView = selectedView,
  ) {
    if (!isValidCalendarMonth(month)) {
      return;
    }

    const url = new URL(window.location.href);
    url.searchParams.set("month", month);
    url.searchParams.set("view", view);

    if (day && isValidCalendarDay(day, month)) {
      url.searchParams.set("day", day);
    } else {
      url.searchParams.delete("day");
    }

    window.history.pushState(null, "", url.toString());
  }

  function selectDay(day: string) {
    const month = day.slice(0, 7);

    if (isValidCalendarDay(day, month)) {
      updateCalendar(month, day);
    }
  }

  function selectView(view: CalendarView) {
    updateCalendar(selectedMonth, anchorDay, view);
  }

  function getNavigationTarget(direction: -1 | 1) {
    if (selectedView === "month") {
      return {
        month: shiftCalendarMonth(selectedMonth, direction),
        day: null,
      };
    }

    const day = shiftCalendarDay(
      anchorDay,
      direction * (selectedView === "week" ? 7 : 1),
    );

    return {
      month: day.slice(0, 7),
      day,
    };
  }

  function navigate(direction: -1 | 1) {
    const target = getNavigationTarget(direction);
    updateCalendar(target.month, target.day);
  }

  function showToday() {
    const date = new Date();

    updateCalendar(
      getCalendarMonth(date),
      getCalendarDay(date),
    );
  }

  if (eventsQuery.isError) {
    return (
      <section
        role="alert"
        className="rounded-2xl border border-border bg-surface p-6"
      >
        <p className="text-sm text-muted">
          We could not load your calendar.
        </p>

        <button
          type="button"
          disabled={eventsQuery.isFetching}
          onClick={() => void eventsQuery.refetch()}
          className={`${buttonClassName} mt-4`}
        >
          {eventsQuery.isFetching ? "Trying again..." : "Try again"}
        </button>
      </section>
    );
  }

  if (eventsQuery.isPending || now === null) {
    return (
      <p role="status" className="text-sm text-muted">
        Loading your calendar...
      </p>
    );
  }

  const events = eventsQuery.data
    .filter(
      (event) =>
        event.userId === userId &&
        Number.isFinite(Date.parse(event.start)),
    )
    .sort(
      (first, second) =>
        Date.parse(first.start) - Date.parse(second.start),
    );

  const detailDay =
    selectedView === "day" ? anchorDay : selectedDay;

  const dayEvents = detailDay
    ? events.filter((event) =>
        eventOccursOnDay(event, detailDay),
      )
    : [];

  const title = getCalendarTitle(
    selectedView,
    selectedMonth,
    anchorDay,
  );

  return (
    <section aria-label="Learning calendar" className="space-y-5">
      <div className="flex flex-col items-start gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            aria-label={`Previous ${selectedView}`}
            disabled={
              !isValidCalendarMonth(
                getNavigationTarget(-1).month,
              )
            }
            onClick={() => navigate(-1)}
            className={buttonClassName}
          >
            <ArrowIcon />
          </button>

          <button
            type="button"
            onClick={showToday}
            className={buttonClassName}
          >
            Today
          </button>

          <button
            type="button"
            aria-label={`Next ${selectedView}`}
            disabled={
              !isValidCalendarMonth(
                getNavigationTarget(1).month,
              )
            }
            onClick={() => navigate(1)}
            className={buttonClassName}
          >
            <ArrowIcon next />
          </button>

          <h2
            aria-live="polite"
            className="ml-2 text-lg font-semibold text-foreground"
          >
            {title}
          </h2>
        </div>

        <div
          role="group"
          aria-label="Calendar view"
          className="inline-flex rounded-lg border border-border bg-background p-1"
        >
          {views.map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={selectedView === view}
              onClick={() => selectView(view)}
              className={`min-h-8 rounded-md px-3 text-sm font-medium capitalize focus-visible:outline-2 focus-visible:outline-primary ${
                selectedView === view
                  ? "border border-border bg-surface text-foreground shadow-sm"
                  : "border border-transparent text-muted hover:text-foreground"
              }`}
            >
              {view}
            </button>
          ))}
        </div>
      </div>

      <ul
        aria-label="Event types"
        className="flex flex-wrap gap-2"
      >
        {eventTypes.map((type) => (
          <li
            key={type}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs"
          >
            <span
              aria-hidden="true"
              className={`size-2 rounded-full ${calendarEventStyles[type].dot}`}
            />

            {calendarEventStyles[type].label}
          </li>
        ))}
      </ul>

      {selectedView === "month" && (
          <CalendarMonthGrid
            month={selectedMonth}
            events={events}
            selectedDay={selectedDay}
            onSelectDay={selectDay}
            onSelectEvent={setSelectedEvent}
          />
      )}

      {selectedView === "week" && (
        <CalendarWeekGrid
          day={anchorDay}
          events={events}
          onSelectDay={selectDay}
          onSelectEvent={setSelectedEvent}
        />
      )}

      {detailDay && (
        selectedView === "day" && dayEvents.length === 0 ? (
          <CalendarEmptyDay />
        ) : (
          <CalendarDayEvents
            day={detailDay}
            events={dayEvents}
            onSelectEvent={setSelectedEvent}
          />
        )
      )}
      {selectedEvent && (
        <CalendarEventDialog
          key={selectedEvent.id}
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </section>
  );
}