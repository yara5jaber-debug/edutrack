"use client";

import { useEffect, useState, type RefObject } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { saveStudyActivity } from "@/services/study-service";

type UseStudyTrackingOptions = {
  videoRef: RefObject<HTMLVideoElement | null>;
  userId: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  videoUrl: string;
};

export function useStudyTracking({
  videoRef,
  userId,
  courseId,
  lessonId,
  lessonTitle,
  videoUrl,
}: UseStudyTrackingOptions) {
  const queryClient = useQueryClient();
  const [hasSaveError, setHasSaveError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !userId) {
      return;
    }

    const player: HTMLVideoElement = video;

    let disposed = false;
    let isPlaying = false;
    let pendingSeconds = 0;
    let segmentStartedAt: string | null = null;

    let previousTick = performance.now();
    let previousPosition = player.currentTime;

    function resetSample() {
      previousTick = performance.now();
      previousPosition = player.currentTime;
    }

    function sampleTime() {
      const currentTick = performance.now();
      const currentPosition = player.currentTime;

      const elapsedSeconds =
        (currentTick - previousTick) / 1000;

      const mediaDelta =
        currentPosition - previousPosition;

      const expectedMediaDelta =
        elapsedSeconds * player.playbackRate;

      const canCount =
        isPlaying &&
        document.visibilityState === "visible" &&
        !player.seeking &&
        !player.error &&
        player.readyState >= 3 &&
        elapsedSeconds > 0 &&
        elapsedSeconds <= 2.5 &&
        mediaDelta > 0 &&
        mediaDelta <= expectedMediaDelta + 0.5;

      if (canCount) {
        const watchedSeconds = Math.min(
          elapsedSeconds,
          mediaDelta / player.playbackRate,
        );

        if (Number.isFinite(watchedSeconds)) {
          if (!segmentStartedAt) {
            segmentStartedAt = new Date(
              Date.now() - watchedSeconds * 1000,
            ).toISOString();
          }

          pendingSeconds += watchedSeconds;
        }
      }

      previousTick = currentTick;
      previousPosition = currentPosition;
    }

    async function flushTime() {
      if (pendingSeconds < 0.1 || !segmentStartedAt) {
        return;
      }

      const durationSeconds = pendingSeconds;
      const startedAt = segmentStartedAt;

      pendingSeconds = 0;
      segmentStartedAt = null;

      try {
        await saveStudyActivity({
          userId,
          courseId,
          lessonId,
          lessonTitle,
          durationSeconds,
          startedAt,
        });

                await Promise.all([
          queryClient.invalidateQueries({
            queryKey: ["study-activities", userId],
            exact: true,
          }),
          queryClient.invalidateQueries({
            queryKey: ["dashboard-activities", userId],
            exact: true,
          }),
        ]);

        if (!disposed) {
          setHasSaveError(false);
        }
      } catch {
        if (!disposed) {
          setHasSaveError(true);
        }
      }
    }

    function handlePlaying() {
      isPlaying = true;
      resetSample();
    }

    function handleStop() {
      sampleTime();
      isPlaying = false;
      resetSample();
      void flushTime();
    }

    function handleSeeking() {
      isPlaying = false;
      resetSample();
      void flushTime();
    }

    function handleSeeked() {
      isPlaying =
        !player.paused &&
        !player.ended &&
        !player.error &&
        player.readyState >= 3;

      resetSample();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "hidden") {
        isPlaying = false;
        resetSample();
        void flushTime();
      } else {
        isPlaying =
          !player.paused &&
          !player.ended &&
          !player.error &&
          player.readyState >= 3;

        resetSample();
      }
    }

    function handleRateChange() {
      resetSample();
    }

    const intervalId = window.setInterval(() => {
      sampleTime();

      if (pendingSeconds >= 30) {
        void flushTime();
      }
    }, 1000);

    player.addEventListener("playing", handlePlaying);
    player.addEventListener("pause", handleStop);
    player.addEventListener("waiting", handleStop);
    player.addEventListener("ended", handleStop);
    player.addEventListener("error", handleStop);
    player.addEventListener("emptied", handleStop);
    player.addEventListener("seeking", handleSeeking);
    player.addEventListener("seeked", handleSeeked);
    player.addEventListener("ratechange", handleRateChange);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    window.addEventListener("pagehide", handleStop);

    isPlaying =
      !player.paused &&
      !player.ended &&
      !player.error &&
      player.readyState >= 3;

    resetSample();

    return () => {
      sampleTime();
      isPlaying = false;
      disposed = true;

      window.clearInterval(intervalId);

      player.removeEventListener("playing", handlePlaying);
      player.removeEventListener("pause", handleStop);
      player.removeEventListener("waiting", handleStop);
      player.removeEventListener("ended", handleStop);
      player.removeEventListener("error", handleStop);
      player.removeEventListener("emptied", handleStop);
      player.removeEventListener("seeking", handleSeeking);
      player.removeEventListener("seeked", handleSeeked);
      player.removeEventListener("ratechange", handleRateChange);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );

      window.removeEventListener("pagehide", handleStop);

      void flushTime();
    };
  }, [
    videoRef,
    userId,
    courseId,
    lessonId,
    lessonTitle,
    videoUrl,
    queryClient,
  ]);

  return {
    hasSaveError,
  };
}