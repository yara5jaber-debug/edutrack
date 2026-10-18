"use client";

import { useId } from "react";

import {
  useSaveUserSettings,
  useUserSettings,
} from "@/hooks/use-user-settings";
import { DEFAULT_USER_SETTINGS } from "@/services/settings-service";

type WeeklyGoalSettingsProps = {
  userId: string;
};

const goals = [1, 2, 3, 5, 7];

export default function WeeklyGoalSettings({
  userId,
}: WeeklyGoalSettingsProps) {
  const sectionId = useId();
  const radioName = useId();

  const settingsQuery = useUserSettings(userId);
  const saveMutation = useSaveUserSettings(userId);

  const goalMinutes =
    settingsQuery.data?.weeklyGoalMinutes ??
    DEFAULT_USER_SETTINGS.weeklyGoalMinutes;

  function saveGoal(hours: number) {
    if (saveMutation.isPending) {
      return;
    }

    saveMutation.mutate({
      weeklyGoalMinutes: hours * 60,
    });
  }

  return (
    <section
      aria-labelledby={sectionId}
      className="grid gap-4 border-b border-border pb-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8"
    >
      <div>
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              className="size-4"
            >
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="5" />
              <circle cx="12" cy="12" r="1" />
            </svg>
          </span>

          <h2
            id={sectionId}
            className="text-base font-semibold text-foreground"
          >
            Learning goals
          </h2>
        </div>

        <p className="mt-2 text-sm leading-6 text-muted">
          Set a weekly study target. Your dashboard tracks
          progress toward it.
        </p>
      </div>

      <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        {settingsQuery.isError ? (
          <div>
            <p role="alert" className="text-sm text-red-600">
              We could not load your study goal.
            </p>

            <button
              type="button"
              disabled={settingsQuery.isFetching}
              onClick={() => void settingsQuery.refetch()}
              className="mt-3 rounded-lg border border-border px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
            >
              {settingsQuery.isFetching
                ? "Trying again..."
                : "Try again"}
            </button>
          </div>
        ) : settingsQuery.isPending ? (
          <p role="status" className="text-sm text-muted">
            Loading your study goal...
          </p>
        ) : (
          <>
            <fieldset
              disabled={saveMutation.isPending}
              aria-busy={saveMutation.isPending}
            >
              <legend className="text-sm font-medium text-foreground">
                Weekly study goal
              </legend>

              <div className="mt-3 grid grid-cols-5 gap-2">
                {goals.map((goal) => {
                  const selected = goalMinutes === goal * 60;

                  return (
                    <label
                      key={goal}
                      className="relative min-w-0 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={radioName}
                        value={goal}
                        checked={selected}
                        onChange={() => saveGoal(goal)}
                        aria-label={`${goal}h per week`}
                        className="peer sr-only"
                      />

                      <span
                        className={`flex min-h-[70px] flex-col items-center justify-center rounded-xl border px-1 py-3 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary peer-disabled:cursor-wait peer-disabled:opacity-60 ${
                          selected
                            ? "border-transparent bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xs"
                            : "border-border text-foreground hover:border-primary/40"
                        }`}
                      >
                        <span className="text-lg font-bold">
                          {goal}h
                        </span>

                        <span
                          className={`mt-1 text-[10px] sm:text-xs ${
                            selected
                              ? "text-white/80"
                              : "text-muted"
                          }`}
                        >
                          per week
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {saveMutation.isPending && (
              <p role="status" className="mt-4 text-xs text-muted">
                Saving your study goal...
              </p>
            )}

            {saveMutation.isSuccess && (
              <p role="status" className="mt-4 text-xs text-muted">
                Your weekly study goal has been saved.
              </p>
            )}

            {saveMutation.isError && (
              <p role="alert" className="mt-4 text-xs text-red-600">
                We could not save your goal. Please try again.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}