"use client";

import { useEffect, useId, useRef, useState } from "react";

import { clearDemoSession } from "@/lib/auth-session";

type LogoutButtonProps = {
  variant?: "default" | "sidebar";
};

export default function LogoutButton({
  variant = "default",
}: LogoutButtonProps) {
  const titleId = useId();
  const descriptionId = useId();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previousOverflow = useRef<string | null>(null);

  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState("");

  const isSidebar = variant === "sidebar";

  useEffect(() => {
    return () => {
      if (previousOverflow.current !== null) {
        document.body.style.overflow = previousOverflow.current;
        previousOverflow.current = null;
      }
    };
  }, []);

  function openConfirmation() {
    const dialog = dialogRef.current;

    if (!dialog || dialog.open) {
      return;
    }

    setError("");
    setIsLeaving(false);

    dialog.showModal();

    previousOverflow.current = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    cancelRef.current?.focus();
  }

  function closeConfirmation() {
    if (!isLeaving) {
      dialogRef.current?.close();
    }
  }

  function restoreScrolling() {
    if (previousOverflow.current !== null) {
      document.body.style.overflow = previousOverflow.current;
      previousOverflow.current = null;
    }
  }

  function handleLogout() {
    if (isLeaving) {
      return;
    }

    setIsLeaving(true);
    setError("");

    try {
      clearDemoSession();
      window.location.replace("/login");
    } catch {
      setIsLeaving(false);
      setError("We could not log you out. Please try again.");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openConfirmation}
        aria-haspopup="dialog"
        className={`inline-flex min-h-10 items-center gap-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          isSidebar
            ? "w-full justify-start rounded-lg px-3 py-2 text-slate-400 hover:bg-white/5 hover:text-white"
            : "justify-center rounded-xl border border-border bg-surface px-4 py-2 text-foreground hover:bg-background"
        }`}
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
          className="size-5 shrink-0"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="M9 12h12m-5-5 5 5-5 5" />
        </svg>

        <span>{isSidebar ? "Log out" : "Sign out"}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-busy={isLeaving}
        onClose={restoreScrolling}
        onCancel={(event) => {
          if (isLeaving) {
            event.preventDefault();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
          }
        }}
        onClick={(event) => {
          if (event.target !== event.currentTarget) {
            return;
          }

          const bounds = event.currentTarget.getBoundingClientRect();

          const isOutside =
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom;

          if (isOutside) {
            closeConfirmation();
          }
        }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[436px] overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-left text-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-[3px]"
      >
        <div className="relative p-6">
          <h2
            id={titleId}
            className="pr-8 text-lg font-semibold tracking-tight"
          >
            Log out of EduTrack?
          </h2>

          <button
            type="button"
            onClick={closeConfirmation}
            disabled={isLeaving}
            aria-label="Close logout confirmation"
            className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              className="size-4"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>

          <p
            id={descriptionId}
            className="mt-3 text-sm leading-6 text-muted"
          >
            You&apos;ll need to sign in again to access your
            courses and assignments.
          </p>

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-border bg-background px-6 py-4">
          <button
            ref={cancelRef}
            type="button"
            onClick={closeConfirmation}
            disabled={isLeaving}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLeaving}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors enabled:hover:bg-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:cursor-wait disabled:opacity-60"
          >
            {isLeaving ? "Logging out..." : "Log out"}
          </button>
        </div>
      </dialog>
    </>
  );
}