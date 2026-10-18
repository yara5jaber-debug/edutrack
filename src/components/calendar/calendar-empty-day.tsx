export default function CalendarEmptyDay() {
  return (
    <section
      aria-labelledby="empty-calendar-day-heading"
      className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-12 text-center"
    >
      <span
        aria-hidden="true"
        className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-6"
        >
          <path d="M20 12V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7" />
          <path d="M7 1v4M16 1v4M3 9h17m-4 7 5 5m0-5-5 5" />
        </svg>
      </span>

      <h2
        id="empty-calendar-day-heading"
        className="mt-4 text-base font-semibold text-foreground"
      >
        No events scheduled
      </h2>

      <p className="mt-1 text-sm text-muted">
        Enjoy the free time, or plan some study sessions.
      </p>
    </section>
  );
}