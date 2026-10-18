"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";

import { useCourses } from "@/hooks/use-courses";
import { calendarEventStyles } from "@/lib/calendar-presentation";
import type { CalendarEvent } from "@/types/calendar-event";

type CalendarEventDialogProps = {
  event: CalendarEvent;
  onClose: () => void;
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Hebron",
});

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

export default function CalendarEventDialog({
  event,
  onClose,
}: CalendarEventDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const coursesQuery = useCourses();

  const course = coursesQuery.data?.find(
    (item) => item.id === event.courseId,
  );

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;

      if (
        previousFocus instanceof HTMLElement &&
        previousFocus.isConnected
      ) {
        previousFocus.focus();
      }
    };
  }, []);

  const start = new Date(event.start);
  const end = new Date(event.end);

  const hasEnd =
    Number.isFinite(end.getTime()) &&
    end.getTime() > start.getTime();

  const eventStyle = calendarEventStyles[event.type];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={(closeEvent) => {
  if (!closeEvent.currentTarget.open) {
    onClose();
  }
}}
      onClick={(clickEvent) => {
        if (clickEvent.target !== clickEvent.currentTarget) {
          return;
        }

        const bounds = clickEvent.currentTarget.getBoundingClientRect();

        if (
          clickEvent.clientX < bounds.left ||
          clickEvent.clientX > bounds.right ||
          clickEvent.clientY < bounds.top ||
          clickEvent.clientY > bounds.bottom
        ) {
          dialogRef.current?.close();
        }
      }}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-[436px] overflow-y-auto rounded-2xl border border-border bg-surface p-6 text-foreground shadow-2xl backdrop:bg-slate-950/55 backdrop:backdrop-blur-[3px]"
    >
      <div className="flex items-start justify-between gap-3">
        <h2
          id={titleId}
          className="min-w-0 wrap-break-word text-lg font-semibold leading-6"
        >
          {event.title}
        </h2>

        <button
          type="button"
          aria-label="Close event details"
          onClick={() => dialogRef.current?.close()}
          className="-mt-2 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            className="size-4"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <span
        className={`mt-2 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs ${eventStyle.badge}`}
      >
        <span
          aria-hidden="true"
          className={`size-1.5 rounded-full ${eventStyle.dot}`}
        />
        {eventStyle.label}
      </span>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex items-start gap-3">
          <dt className="text-muted">
            <span className="sr-only">Date</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 11h18" />
            </svg>
          </dt>

          <dd>
            <time dateTime={event.start}>
              {dateFormatter.format(start)}
            </time>
          </dd>
        </div>

        <div className="flex items-start gap-3">
          <dt className="text-muted">
            <span className="sr-only">Time</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </dt>

          <dd>
            {timeFormatter.format(start)}

            {hasEnd && (
              <>
                {" – "}
                {dateFormatter.format(start) !==
                  dateFormatter.format(end) &&
                  `${dateFormatter.format(end)}, `}
                {timeFormatter.format(end)}
              </>
            )}
          </dd>
        </div>

        {event.location && (
          <div className="flex items-start gap-3">
            <dt className="text-muted">
              <span className="sr-only">Location</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className="size-4"
              >
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </dt>

            <dd className="min-w-0 wrap-break-word">
              {event.location}
            </dd>
          </div>
        )}

        {event.courseId && (
          <div className="flex items-start gap-3">
            <dt className="text-muted">
              <span className="sr-only">Course</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className="size-4"
              >
                <path d="M12 5v16M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2M12 5c3-2 7-2 10-1v15c-3-1-7-1-10 2" />
              </svg>
            </dt>

            <dd>
              <Link
                href={`/courses/${encodeURIComponent(event.courseId)}`}
                className="rounded font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
              >
                {course?.title ?? "Open related course"}
              </Link>
            </dd>
          </div>
        )}
      </dl>

      {event.description && (
        <div className="mt-5 rounded-xl bg-background p-4">
          <h3 className="text-xs font-medium uppercase text-muted">
            Description
          </h3>

          <p className="mt-2 wrap-break-word whitespace-pre-line text-sm leading-6">
            {event.description}
          </p>
        </div>
      )}
    </dialog>
  );
}