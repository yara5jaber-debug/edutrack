"use client";

import { useCallback, useSyncExternalStore } from "react";

export type NotificationPreferences = {
  emailNotifications: boolean;
  assignmentReminders: boolean;
  courseUpdates: boolean;
};

const DEFAULT_PREFERENCES: NotificationPreferences = {
  emailNotifications: true,
  assignmentReminders: true,
  courseUpdates: false,
};

const DEFAULT_SNAPSHOT = JSON.stringify(DEFAULT_PREFERENCES);

const CHANGE_EVENT = "edutrack-notification-preferences-change";

function getServerSnapshot() {
  return DEFAULT_SNAPSHOT;
}

function normalizePreferences(
  value: unknown,
): NotificationPreferences {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return { ...DEFAULT_PREFERENCES };
  }

  const record = value as Record<string, unknown>;

  return {
    emailNotifications:
      typeof record.emailNotifications === "boolean"
        ? record.emailNotifications
        : DEFAULT_PREFERENCES.emailNotifications,

    assignmentReminders:
      typeof record.assignmentReminders === "boolean"
        ? record.assignmentReminders
        : DEFAULT_PREFERENCES.assignmentReminders,

    courseUpdates:
      typeof record.courseUpdates === "boolean"
        ? record.courseUpdates
        : DEFAULT_PREFERENCES.courseUpdates,
  };
}

export function useNotificationPreferences(userId: string) {
  const storageKey =
    `edutrack_notifications:${encodeURIComponent(userId)}`;

  const getSnapshot = useCallback((): string => {
    if (!userId) {
      return DEFAULT_SNAPSHOT;
    }

    try {
      const stored = window.localStorage.getItem(storageKey);

      if (!stored) {
        return DEFAULT_SNAPSHOT;
      }

      return JSON.stringify(
        normalizePreferences(JSON.parse(stored)),
      );
    } catch {
      return DEFAULT_SNAPSHOT;
    }
  }, [storageKey, userId]);

  const subscribe = useCallback(
    (callback: () => void) => {
      function handleStorage(event: StorageEvent) {
        if (event.key === storageKey || event.key === null) {
          callback();
        }
      }

      function handleChange(event: Event) {
        if (
          (event as CustomEvent<string>).detail === storageKey
        ) {
          callback();
        }
      }

      window.addEventListener("storage", handleStorage);
      window.addEventListener(CHANGE_EVENT, handleChange);

      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(CHANGE_EVENT, handleChange);
      };
    },
    [storageKey],
  );

  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const preferences = normalizePreferences(
    JSON.parse(snapshot),
  );

  const savePreference = useCallback(
    (
      key: keyof NotificationPreferences,
      enabled: boolean,
    ): boolean => {
      if (!userId) {
        return false;
      }

      try {
        const current = normalizePreferences(
          JSON.parse(getSnapshot()),
        );

        window.localStorage.setItem(
          storageKey,
          JSON.stringify({
            ...current,
            [key]: enabled,
          }),
        );

        window.dispatchEvent(
          new CustomEvent<string>(CHANGE_EVENT, {
            detail: storageKey,
          }),
        );

        return true;
      } catch {
        return false;
      }
    },
    [getSnapshot, storageKey, userId],
  );

  return {
    preferences,
    savePreference,
  };
}