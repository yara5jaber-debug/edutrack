"use client";

import { useCallback, useSyncExternalStore } from "react";

export const WEEKLY_GOALS = [1, 2, 3, 5, 7] as const;

export type WeeklyGoal = (typeof WEEKLY_GOALS)[number];

const DEFAULT_GOAL: WeeklyGoal = 3;
const CHANGE_EVENT = "edutrack-weekly-goal-change";

function isWeeklyGoal(value: number): value is WeeklyGoal {
  return WEEKLY_GOALS.some((goal) => goal === value);
}

function getServerSnapshot(): WeeklyGoal {
  return DEFAULT_GOAL;
}

export function useWeeklyGoal(userId: string) {
  const storageKey =
    `edutrack_weekly_goal:${encodeURIComponent(userId)}`;

  const getSnapshot = useCallback((): WeeklyGoal => {
    if (!userId) {
      return DEFAULT_GOAL;
    }

    try {
      const storedValue = window.localStorage.getItem(storageKey);

      if (storedValue === null) {
        return DEFAULT_GOAL;
      }

      const value = Number(storedValue);

      return isWeeklyGoal(value) ? value : DEFAULT_GOAL;
    } catch {
      return DEFAULT_GOAL;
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
        const changedKey = (event as CustomEvent<string>).detail;

        if (changedKey === storageKey) {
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

  const weeklyGoal = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const saveWeeklyGoal = useCallback(
    (value: number): boolean => {
      if (!userId || !isWeeklyGoal(value)) {
        return false;
      }

      try {
        window.localStorage.setItem(storageKey, String(value));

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
    [storageKey, userId],
  );

  return {
    weeklyGoal,
    saveWeeklyGoal,
  };
}