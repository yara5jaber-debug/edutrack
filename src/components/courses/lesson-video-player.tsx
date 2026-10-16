"use client";

import { useEffect, useRef, useState } from "react";

import LessonContent from "@/components/courses/lesson-content";
import { useCourse } from "@/hooks/use-course";
import { usePlaybackSpeed } from "@/hooks/use-playback-speed";
import { useStudyTracking } from "@/hooks/use-study-tracking";
import { useVideoResume } from "@/hooks/use-video-resume";
import type { Lesson } from "@/types/lesson";

type LessonVideoPlayerProps = {
  lesson: Lesson;
  userId: string;
  canGoPrevious: boolean;
  canGoNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export default function LessonVideoPlayer({
  lesson,
  userId,
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
}: LessonVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [playError, setPlayError] = useState("");

  const courseQuery = useCourse(lesson.courseId);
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

  async function playVideo() {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    setPlayError("");

    try {
      await video.play();
    } catch {
      setPlayError(
        "Playback could not start. Try the video controls or retry.",
      );
    }
  }

  function retryVideo() {
    setHasError(false);
    setHasStarted(false);
    setPlayError("");
    videoRef.current?.load();
  }

  return (
    <section
      aria-labelledby="selected-lesson-title"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          src={lesson.videoUrl}
          poster={courseQuery.data?.thumbnail}
          controls
          playsInline
          preload="metadata"
          aria-label={lesson.title}
          onPlay={() => {
            setHasStarted(true);
            setPlayError("");
          }}
          onError={() => setHasError(true)}
          onLoadedMetadata={(event) => {
            event.currentTarget.defaultPlaybackRate = playbackSpeed;
            event.currentTarget.playbackRate = playbackSpeed;
            setHasError(false);
          }}
          className="size-full object-contain"
        >
          Your browser does not support video playback.
        </video>

        {!hasStarted && !hasError && (
          <>
            <p className="pointer-events-none absolute left-4 top-3 right-4 truncate text-sm font-medium text-white [text-shadow:0_1px_4px_black]">
              Lesson {lesson.order} · {lesson.title}
            </p>

            <button
              type="button"
              onClick={() => void playVideo()}
              aria-label={`Play ${lesson.title}`}
              className="absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-indigo-600 shadow-[0_0_0_8px_rgba(255,255,255,0.2)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-white"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ml-1 size-9"
              >
                <path d="M8 5.5a1 1 0 0 1 1.5-.86l10 6a1.6 1.6 0 0 1 0 2.72l-10 6A1 1 0 0 1 8 18.5v-13Z" />
              </svg>
            </button>
          </>
        )}
      </div>

      {(hasError || playError) && (
        <div
          role="alert"
          className="border-b border-border bg-red-500/10 p-4"
        >
          <p className="text-sm leading-6 text-foreground">
            {hasError
              ? "We could not load this video. Check your connection and try again."
              : playError}
          </p>

          <button
            type="button"
            onClick={retryVideo}
            className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Retry video
          </button>
        </div>
      )}

      {hasSaveError && (
        <p
          role="alert"
          className="border-b border-border bg-amber-500/10 px-5 py-3 text-sm leading-6 text-foreground"
        >
          Some study time could not be saved. Check your connection.
        </p>
      )}

      <LessonContent
        lesson={lesson}
        userId={userId}
        canGoPrevious={canGoPrevious}
        canGoNext={canGoNext}
        onPrevious={onPrevious}
        onNext={onNext}
      />
    </section>
  );
}