"use client";

import { useSyncExternalStore } from "react";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "Asia/Hebron",
});

function getSnapshot() {
  return dateFormatter.format(new Date());
}

function getServerSnapshot() {
  return "";
}

function subscribe(callback: () => void) {
  const intervalId = window.setInterval(callback, 60_000);

  function handleVisibilityChange() {
    if (document.visibilityState === "visible") {
      callback();
    }
  }

  window.addEventListener("focus", callback);
  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange,
  );

  return () => {
    window.clearInterval(intervalId);
    window.removeEventListener("focus", callback);
    document.removeEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );
  };
}

export default function DashboardDate() {
  const today = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <div className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm text-muted shadow-sm">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4 text-primary"
      >
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 11h18" />
        <path d="M8 15h2M14 15h2M8 18h2" />
      </svg>

      {today ? (
        <span>{today}</span>
      ) : (
        <span role="status">Loading date...</span>
      )}
    </div>
  );
}