"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";

import {
  useNotifications,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
} from "@/hooks/use-notifications";

type HeaderNotificationsProps = {
  userId: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Hebron",
});

function getNotificationHref(link: string) {
  return /^\/(courses|assignments|calendar)(\/|\?|#|$)/.test(link)
    ? link
    : "/dashboard";
}

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : dateFormatter.format(date);
}

export default function HeaderNotifications({
  userId,
}: HeaderNotificationsProps) {
  const panelId = useId();
  const headingId = useId();

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const [isOpen, setIsOpen] = useState(false);

  const notificationsQuery = useNotifications(userId);
  const markRead = useMarkNotificationRead(userId);
  const markAllRead = useMarkAllNotificationsRead(userId);

  const notifications = notificationsQuery.data ?? [];

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const isSaving = markRead.isPending || markAllRead.isPending;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown,
      );
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleToggle() {
    if (!isOpen) {
      markRead.reset();
      markAllRead.reset();
    }

    setIsOpen((current) => !current);
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        aria-controls={panelId}
        className="relative flex size-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-background hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute right-0 top-0 flex min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold leading-4 text-white ring-2 ring-surface"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <section
          id={panelId}
          aria-labelledby={headingId}
          className="fixed left-4 right-4 top-20 z-50 overflow-hidden rounded-xl border border-border bg-surface shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-96"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <h2
              id={headingId}
              className="text-sm font-semibold text-foreground"
            >
              Notifications
            </h2>

            <button
              type="button"
              disabled={
                unreadCount === 0 ||
                isSaving ||
                notificationsQuery.isPending ||
                notificationsQuery.isError
              }
              onClick={() => markAllRead.mutate()}
              className="rounded text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              {markAllRead.isPending
                ? "Saving..."
                : "Mark all as read"}
            </button>
          </header>

          <div className="max-h-[min(420px,60dvh)] overflow-y-auto">
            {notificationsQuery.isPending ? (
              <p
                role="status"
                className="p-5 text-sm text-muted"
              >
                Loading notifications...
              </p>
            ) : notificationsQuery.isError ? (
              <div className="p-5">
                <p
                  role="alert"
                  className="text-sm text-red-600"
                >
                  We could not load your notifications.
                </p>

                <button
                  type="button"
                  disabled={notificationsQuery.isFetching}
                  onClick={() =>
                    void notificationsQuery.refetch()
                  }
                  className="mt-3 rounded-lg border border-border px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
                >
                  {notificationsQuery.isFetching
                    ? "Trying again..."
                    : "Try again"}
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <p className="p-5 text-sm text-muted">
                You have no notifications yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <Link
                      href={getNotificationHref(
                        notification.link,
                      )}
                      onClick={() => {
                        if (!notification.read && !isSaving) {
                          markRead.mutate(notification.id);
                        }

                        setIsOpen(false);
                      }}
                      className={`block px-4 py-4 transition-colors hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary ${
                        notification.read
                          ? ""
                          : "bg-primary/5"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${
                            notification.read
                              ? "bg-transparent"
                              : "bg-primary"
                          }`}
                        />

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground">
                            {notification.title}

                            {!notification.read && (
                              <span className="sr-only">
                                {" "}
                                (unread)
                              </span>
                            )}
                          </p>

                          <p className="mt-1 wrap-break-word text-xs leading-5 text-muted">
                            {notification.message}
                          </p>

                          <time
                            dateTime={notification.createdAt}
                            className="mt-2 block text-xs text-muted"
                          >
                            {formatDate(
                              notification.createdAt,
                            )}
                          </time>
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {(markRead.isError || markAllRead.isError) && (
            <p
              role="alert"
              className="border-t border-border px-4 py-3 text-xs leading-5 text-red-600"
            >
              Some notifications could not be marked as read.
              Please try again.
            </p>
          )}
        </section>
      )}
    </div>
  );
}