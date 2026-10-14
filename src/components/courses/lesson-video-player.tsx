"use client";

import { useEffect, useRef, useState } from "react";

import CompleteLessonButton from "@/components/courses/complete-lesson-button";
import { usePlaybackSpeed } from "@/hooks/use-playback-speed";
import { useStudyTracking } from "@/hooks/use-study-tracking";
import { useVideoResume } from "@/hooks/use-video-resume";
import type { Lesson } from "@/types/lesson";

type LessonVideoPlayerProps = {
  lesson: Lesson;
  userId: string;
};

export default function LessonVideoPlayer({
  lesson,
  userId,
}: LessonVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [hasError, setHasError] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const playbackSpeed = usePlaybackSpeed();

  useVideoResume({
    videoRef,
    userId,
    lessonId: lesson.id,
    videoUrl: lesson.videoUrl,
  });

  const { hasSaveError } = useStudyTracking({
    videoRef,
    userId,
    courseId: lesson.courseId,
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    videoUrl: lesson.videoUrl,
  });

  useEffect(() => {
    const video = videoRef.current;

    if (video) {
      video.defaultPlaybackRate = playbackSpeed;
      video.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  function retryVideo() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    setHasError(false);
    setIsReady(false);
    video.load();
  }

  function restartVideo() {
    const video = videoRef.current;

    if (!video || video.readyState < 1 || video.error) {
      return;
    }

    video.pause();
    video.currentTime = 0;
  }

  return (
    <section
      aria-labelledby="selected-lesson-title"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <video
        ref={videoRef}
        src={lesson.videoUrl}
        controls
        playsInline
        preload="metadata"
        aria-label={lesson.title}
        onError={() => {
          setHasError(true);
          setIsReady(false);
        }}
        onEmptied={() => setIsReady(false)}
        onLoadedMetadata={(event) => {
          event.currentTarget.defaultPlaybackRate =
            playbackSpeed;

          event.currentTarget.playbackRate = playbackSpeed;

          setHasError(false);
          setIsReady(true);
        }}
        className="aspect-video w-full bg-black object-contain"
      >
        Your browser does not support video playback.
      </video>

      {hasError && (
        <div
          role="alert"
          className="border-b border-red-500/30 bg-red-500/10 p-5"
        >
          <h3 className="text-sm font-semibold text-foreground">
            Video is unavailable
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            We could not load this video. Check your connection
            and try again.
          </p>

          <button
            type="button"
            onClick={retryVideo}
            className="mt-4 min-h-11 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Retry video
          </button>
        </div>
      )}

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {lesson.module}
          </span>

          <span className="rounded-full bg-background px-3 py-1 text-xs font-medium text-muted">
            {lesson.duration} min
          </span>

          {lesson.completed && (
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600">
              Completed
            </span>
          )}
        </div>

        <p className="mt-5 text-xs font-medium uppercase tracking-widest text-muted">
          Lesson {lesson.order}
        </p>

        <h3
          id="selected-lesson-title"
          className="mt-2 wrap-break-word text-xl font-semibold leading-8 text-foreground sm:text-2xl"
        >
          {lesson.title}
        </h3>

        <p className="mt-3 wrap-break-word text-sm leading-7 text-muted">
          {lesson.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
          <div>
            <p className="text-xs text-muted">
              Preferred playback speed
            </p>

            <p className="mt-1 text-sm font-semibold text-foreground">
              {playbackSpeed}×
            </p>
          </div>

          <button
            type="button"
            onClick={restartVideo}
            disabled={!isReady || hasError}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-medium text-foreground transition-colors enabled:hover:border-primary/40 enabled:hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 shrink-0"
            >
              <path d="M3 11a9 9 0 1 1 2.5 7" />
              <path d="M3 4v7h7" />
            </svg>

            Start from beginning
          </button>
        </div>

        <p className="mt-4 text-xs leading-6 text-muted">
          Your playback position is saved separately for your
          account in this browser when storage is available.
        </p>

        <p className="mt-2 text-xs leading-6 text-muted">
          Study time is recorded while the video plays in a
          visible tab.
        </p>

        {hasSaveError && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm leading-6 text-foreground"
          >
            Some study time could not be saved. Check your
            connection. Video playback can continue.
          </p>
        )}

        <div className="mt-5 border-t border-border pt-5">
          <CompleteLessonButton
            lesson={lesson}
            userId={userId}
          />
        </div>
      </div>
    </section>
  );
}