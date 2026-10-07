"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "edutrack_playback_speed";
const CHANGE_EVENT = "edutrack-playback-speed-change";

export const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2];

function getSnapshot(): number {
  try {
    const storedSpeed = Number(
      window.localStorage.getItem(STORAGE_KEY) ?? "1",
    );

    return PLAYBACK_SPEEDS.includes(storedSpeed)
      ? storedSpeed
      : 1;
  } catch {
    return 1;
  }
}

function getServerSnapshot(): number {
  return 1;
}

function subscribe(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      callback();
    }
  }

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function setPlaybackSpeed(speed: number): boolean {
  if (!PLAYBACK_SPEEDS.includes(speed)) {
    return false;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, String(speed));

    window.dispatchEvent(new Event(CHANGE_EVENT));

    return true;
  } catch {
    return false;
  }
}

export function usePlaybackSpeed(): number {
  return useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
}