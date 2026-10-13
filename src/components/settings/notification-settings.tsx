"use client";

import { useId } from "react";

import {
  useSaveUserSettings,
  useUserSettings,
} from "@/hooks/use-user-settings";
import { DEFAULT_USER_SETTINGS } from "@/services/settings-service";

type NotificationSettingsProps = {
  userId: string;
};

type PreferenceKey =
  | "emailNotifications"
  | "assignmentReminders"
  | "courseUpdates";

const options: {
  key: PreferenceKey;
  label: string;
  description: string;
}[] = [
  {
    key: "emailNotifications",
    label: "Email notifications",
    description:
      "Receive a weekly summary and important account emails.",
  },
  {
    key: "assignmentReminders",
    label: "Assignment reminders",
    description:
      "Get reminded 24 hours before an assignment is due.",
  },
  {
    key: "courseUpdates",
    label: "Course updates",
    description:
      "Hear about new lessons and resources in your courses.",
  },
];

export default function NotificationSettings({
  userId,
}: NotificationSettingsProps) {
  const sectionId = useId();

  const settingsQuery = useUserSettings(userId);
  const saveMutation = useSaveUserSettings(userId);

  const settings =
    settingsQuery.data ?? DEFAULT_USER_SETTINGS;

  function togglePreference(key: PreferenceKey) {
    if (saveMutation.isPending) {
      return;
    }

    saveMutation.mutate({
      [key]: !settings[key],
    });
  }

  return (
    <section
      aria-labelledby={`${sectionId}-heading`}
      className="grid gap-6 border-b border-border pb-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8"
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
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
              <path d="M10 21h4" />
            </svg>
          </span>

          <h2
            id={`${sectionId}-heading`}
            className="text-base font-semibold text-foreground"
          >
            Notifications
          </h2>
        </div>

        <p className="mt-3 text-sm leading-6 text-muted">
          Decide which updates you want to receive.
        </p>
      </div>

      <div
        aria-busy={saveMutation.isPending}
        className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6"
      >
        {settingsQuery.isError ? (
          <div>
            <p role="alert" className="text-sm text-red-600">
              We could not load your preferences.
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
            Loading your preferences...
          </p>
        ) : (
          <>
            <div className="divide-y divide-border">
              {options.map((option) => {
                const enabled = settings[option.key];
                const labelId =
                  `${sectionId}-${option.key}-label`;
                const descriptionId =
                  `${sectionId}-${option.key}-description`;

                return (
                  <div
                    key={option.key}
                    className="flex items-center justify-between gap-5 py-5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p
                        id={labelId}
                        className="text-sm font-medium text-foreground"
                      >
                        {option.label}
                      </p>

                      <p
                        id={descriptionId}
                        className="mt-1 text-sm leading-6 text-muted"
                      >
                        {option.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-labelledby={labelId}
                      aria-describedby={descriptionId}
                      disabled={saveMutation.isPending}
                      onClick={() =>
                        togglePreference(option.key)
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-wait disabled:opacity-60 ${
                        enabled ? "bg-primary" : "bg-muted/30"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-5 rounded-full bg-white shadow-sm motion-safe:transition-transform ${
                          enabled
                            ? "translate-x-5"
                            : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            {saveMutation.isPending && (
              <p role="status" className="mt-4 text-xs text-muted">
                Saving your preferences...
              </p>
            )}

            {saveMutation.isSuccess && (
              <p role="status" className="mt-4 text-xs text-muted">
                Your notification preferences have been saved.
              </p>
            )}

            {saveMutation.isError && (
              <p role="alert" className="mt-4 text-xs text-red-600">
                We could not save your preferences. Please try again.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}