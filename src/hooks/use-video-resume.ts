"use client";

import { useEffect, type RefObject } from "react";

type UseVideoResumeOptions = {
  videoRef: RefObject<HTMLVideoElement | null>;
  userId: string;
  lessonId: string;
  videoUrl: string;
};

export function useVideoResume({
  videoRef,
  userId,
  lessonId,
  videoUrl,
}: UseVideoResumeOptions) {
  const storageKey =
    `edutrack_video_position:${encodeURIComponent(userId)}` +
    `:${encodeURIComponent(lessonId)}` +
    `:${encodeURIComponent(videoUrl)}`;

  useEffect(() => {
    const currentVideo = videoRef.current;

    if (!currentVideo || !userId) {
      return;
    }

    const video: HTMLVideoElement = currentVideo;

    let isReady = false;
    let lastSavedAt = 0;

    function clearPosition() {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Playback continues when storage is unavailable.
      }
    }

    function restorePosition() {
      if (isReady) {
        return;
      }

      const duration = video.duration;

      if (!Number.isFinite(duration) || duration <= 0) {
        return;
      }

      try {
        const savedPosition = Number(
          window.localStorage.getItem(storageKey) ?? "0",
        );

        if (
          Number.isFinite(savedPosition) &&
          savedPosition > 0 &&
          savedPosition < duration - 1
        ) {
          video.currentTime = savedPosition;
        } else {
          clearPosition();
          video.currentTime = 0;
        }
      } catch {
        // Start normally if the position cannot be restored.
      }

      isReady = true;
    }

    function savePosition() {
      if (!isReady || video.error || video.seeking) {
        return;
      }

      if (video.ended) {
        clearPosition();
        return;
      }

      const position = video.currentTime;

      if (!Number.isFinite(position) || position < 0) {
        return;
      }

      try {
        window.localStorage.setItem(
          storageKey,
          String(position),
        );

        lastSavedAt = Date.now();
      } catch {
        // Storage failure does not interrupt playback.
      }
    }

    function handleTimeUpdate() {
      if (Date.now() - lastSavedAt >= 5000) {
        savePosition();
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        savePosition();
      }
    }

    function handleEmptied() {
      isReady = false;
    }

    video.addEventListener("loadedmetadata", restorePosition);
    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("pause", savePosition);
    video.addEventListener("seeked", savePosition);
    video.addEventListener("ended", clearPosition);
    video.addEventListener("emptied", handleEmptied);

    window.addEventListener("pagehide", savePosition);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    if (video.readyState >= 1) {
      restorePosition();
    }

    return () => {
      savePosition();

      video.removeEventListener("loadedmetadata", restorePosition);
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("pause", savePosition);
      video.removeEventListener("seeked", savePosition);
      video.removeEventListener("ended", clearPosition);
      video.removeEventListener("emptied", handleEmptied);

      window.removeEventListener("pagehide", savePosition);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [videoRef, userId, storageKey]);
}