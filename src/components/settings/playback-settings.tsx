"use client";

import { useId, useState } from "react";

import {
  PLAYBACK_SPEEDS,
  setPlaybackSpeed,
  usePlaybackSpeed,
} from "@/hooks/use-playback-speed";

export default function PlaybackSettings() {
  const playbackSpeed = usePlaybackSpeed();
  const settingsId = useId();

  const [feedback, setFeedback] = useState("");
  const [hasError, setHasError] = useState(false);

  const headingId = `${settingsId}-heading`;
  const selectId = `${settingsId}-speed`;
  const hintId = `${settingsId}-hint`;

  function handleSpeedChange(speed: number) {
    const saved = setPlaybackSpeed(speed);

    setHasError(!saved);
    setFeedback(
      saved
        ? "Your playback preference has been saved."
        : "We could not save this preference. Allow browser storage and try again.",
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <header className="border-b border-border p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6"
            >
              <rect x="3" y="5" width="18" height="14" rx="3" />
              <path d="m10 9 5 3-5 3V9Z" />
            </svg>
          </span>

          <div className="min-w-0">
            <h2
              id={headingId}
              className="text-xl font-semibold text-foreground"
            >
              Video playback
            </h2>

            <p className="mt-2 text-sm leading-7 text-muted">
              Set a comfortable pace for your lesson videos.
            </p>
          </div>
        </div>
      </header>

      <div className="space-y-6 p-5 sm:p-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="max-w-lg">
            <label
              htmlFor={selectId}
              className="block text-sm font-semibold text-foreground"
            >
              Default playback speed
            </label>

            <select
              id={selectId}
              value={playbackSpeed}
              aria-describedby={hintId}
              onChange={(event) =>
                handleSpeedChange(Number(event.target.value))
              }
              className="mt-3 min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {PLAYBACK_SPEEDS.map((speed) => (
                <option key={speed} value={speed}>
                  {speed}x
                  {speed === 1 ? " (Normal)" : ""}
                </option>
              ))}
            </select>

            <p
              id={hintId}
              className="mt-3 text-xs leading-6 text-muted"
            >
              Changes apply automatically to lesson videos.
              No save button is needed.
            </p>
          </div>

          <div className="rounded-xl border border-primary/15 bg-primary/5 p-5">
            <p className="text-xs font-medium text-muted">
              Current preference
            </p>

            <p className="mt-3 text-3xl font-semibold tabular-nums text-primary">
              {playbackSpeed}x
            </p>

            <p className="mt-2 text-sm text-muted">
              {playbackSpeed === 1
                ? "Normal playback speed"
                : playbackSpeed < 1
                  ? "A slower pace for extra focus"
                  : "A faster pace for your lessons"}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-background p-4">
          <p className="text-sm font-medium text-foreground">
            Saved on this browser
          </p>

          <p className="mt-2 text-xs leading-6 text-muted">
            Your preference is shared across accounts using
            this browser. It does not sync to other devices,
            and clearing browser data resets it.
          </p>
        </div>

        {feedback && (
          <p
            role={hasError ? "alert" : "status"}
            className={`rounded-xl border p-4 text-sm leading-6 ${
              hasError
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            {feedback}
          </p>
        )}

        <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-6 text-muted">
            Prefer the original pace? Restore normal speed.
          </p>

          <button
            type="button"
            onClick={() => handleSpeedChange(1)}
            disabled={playbackSpeed === 1}
            className="min-h-11 shrink-0 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset to 1x
          </button>
        </div>
      </div>
    </section>
  );
}