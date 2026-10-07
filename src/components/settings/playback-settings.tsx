"use client";

import { useState } from "react";

import {
  PLAYBACK_SPEEDS,
  setPlaybackSpeed,
  usePlaybackSpeed,
} from "@/hooks/use-playback-speed";

export default function PlaybackSettings() {
  const playbackSpeed = usePlaybackSpeed();

  const [feedback, setFeedback] = useState("");
  const [hasError, setHasError] = useState(false);

  function handleSpeedChange(value: string) {
    const saved = setPlaybackSpeed(Number(value));

    setHasError(!saved);

    setFeedback(
      saved
        ? "Your playback preference has been saved."
        : "We could not save this preference in your browser.",
    );
  }

  return (
    <section
      aria-labelledby="playback-settings-heading"
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <h2
        id="playback-settings-heading"
        className="text-xl font-semibold text-foreground"
      >
        Video playback
      </h2>

      <p className="mt-2 text-sm leading-7 text-muted">
        Choose the default speed for lesson videos.
        This preference is saved in this browser.
      </p>

      <div className="mt-6 max-w-sm">
        <label
          htmlFor="default-playback-speed"
          className="block text-sm font-medium text-foreground"
        >
          Default playback speed
        </label>

        <select
          id="default-playback-speed"
          value={playbackSpeed}
          onChange={(event) =>
            handleSpeedChange(event.target.value)
          }
          className="mt-2 w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {PLAYBACK_SPEEDS.map((speed) => (
            <option key={speed} value={speed}>
              {speed}× {speed === 1 ? "(Normal)" : ""}
            </option>
          ))}
        </select>
      </div>

      {feedback && (
        <p
          role={hasError ? "alert" : "status"}
          className={`mt-4 text-sm ${
            hasError ? "text-red-600" : "text-emerald-700"
          }`}
        >
          {feedback}
        </p>
      )}
    </section>
  );
}