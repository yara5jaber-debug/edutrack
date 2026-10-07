"use client";

import { useEffect, useRef, useState } from "react";

import CompleteLessonButton from "@/components/courses/complete-lesson-button";
import { usePlaybackSpeed } from "@/hooks/use-playback-speed";
import { useVideoResume } from "@/hooks/use-video-resume";
import type { Lesson } from "@/types/lesson";

type LessonVideoPlayerProps = {
  lesson: Lesson;
};

export default function LessonVideoPlayer({
  lesson,
}: LessonVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

  const playbackSpeed = usePlaybackSpeed();

  useVideoResume({
    videoRef,
    lessonId: lesson.id,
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
    setHasError(false);
    videoRef.current?.load();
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
      className="overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <video
        ref={videoRef}
        src={lesson.videoUrl}
        controls
        playsInline
        preload="metadata"
        aria-label={lesson.title}
        onError={() => setHasError(true)}
        onLoadedMetadata={(event) => {
          event.currentTarget.defaultPlaybackRate = playbackSpeed;
          event.currentTarget.playbackRate = playbackSpeed;
        }}
        className="aspect-video w-full bg-black"
      >
        Your browser does not support video playback.
      </video>

      {hasError && (
        <div
          role="alert"
          className="border-b border-border bg-red-50 p-4"
        >
          <p className="text-sm text-red-700">
            We could not load this video. Please try again.
          </p>

          <button
            type="button"
            onClick={retryVideo}
            className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Retry video
          </button>
        </div>
      )}

      <div className="p-5 sm:p-6">
        <p className="text-sm font-medium text-primary">
          {lesson.module}
        </p>

        <h2
          id="selected-lesson-title"
          className="mt-2 break-words text-xl font-semibold text-foreground"
        >
          {lesson.order}. {lesson.title}
        </h2>

        <p className="mt-3 text-sm leading-7 text-muted">
          {lesson.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted">
            Preferred playback speed: {playbackSpeed}×
          </p>

          <button
            type="button"
            onClick={restartVideo}
            disabled={hasError}
            className="min-h-11 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors enabled:hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
          >
            Start from beginning
          </button>
        </div>

        <p className="mt-3 text-xs leading-6 text-muted">
          Playback position is saved on this browser when storage
          is available.
        </p>

        <div className="mt-5">
          <CompleteLessonButton lesson={lesson} />
        </div>
      </div>
    </section>
  );
}