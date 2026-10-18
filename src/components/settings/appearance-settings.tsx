"use client";

import { useId, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const themes = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

type ThemeValue = (typeof themes)[number]["value"];

function subscribe() {
  return () => {};
}

function getSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

function ThemeIcon({ theme }: { theme: ThemeValue }) {
  return (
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
      {theme === "light" ? (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </>
      ) : theme === "dark" ? (
        <path d="M20.9 13.1A9 9 0 0 1 10.9 3.1a9 9 0 1 0 10 10Z" />
      ) : (
        <>
          <path d="M5 16V5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v11" />
          <path d="M3 16h18v3H3zM10 16h4" />
        </>
      )}
    </svg>
  );
}

export default function AppearanceSettings() {
  const { theme, setTheme } = useTheme();
  const sectionId = useId();
  const radioName = useId();

  const isMounted = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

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
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4"
            >
              <path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 2-2c0-.5-.2-1-.6-1.4a1.5 1.5 0 0 1 1.1-2.6H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z" />
              <circle cx="7.5" cy="10" r=".75" />
              <circle cx="10" cy="6.5" r=".75" />
              <circle cx="15" cy="7" r=".75" />
            </svg>
          </span>

          <h2
            id={sectionId}
            className="text-base font-semibold text-foreground"
          >
            Appearance
          </h2>
        </div>

        <p className="mt-2 text-sm leading-6 text-muted">
          Choose how EduTrack looks. System follows your device
          setting.
        </p>
      </div>

      <fieldset
        disabled={!isMounted}
        className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6"
      >
        <legend className="sr-only">Theme</legend>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {themes.map((option) => {
            const isSelected =
              isMounted && theme === option.value;

            const previewBackground =
              option.value === "light"
                ? "#f1f5f9"
                : option.value === "dark"
                  ? "#0f172a"
                  : "linear-gradient(to right, #f1f5f9 50%, #0f172a 50%)";

            const firstLineColor =
              option.value === "dark"
                ? "bg-slate-600"
                : option.value === "system"
                  ? "bg-slate-400/70"
                  : "bg-white";

            const secondLineColor =
              option.value === "dark"
                ? "bg-slate-700"
                : option.value === "system"
                  ? "bg-slate-400/70"
                  : "bg-white/80";

            return (
              <label
                key={option.value}
                className="relative min-w-0 cursor-pointer"
              >
                <input
                  type="radio"
                  name={radioName}
                  value={option.value}
                  checked={isSelected}
                  onChange={() => setTheme(option.value)}
                  className="peer sr-only"
                />

                <span
                  className={`block rounded-xl border-2 p-2 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-primary peer-disabled:cursor-wait peer-disabled:opacity-60 ${
                    isSelected
                      ? "border-primary"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ background: previewBackground }}
                    className="block h-16 overflow-hidden rounded-lg p-2 sm:h-20"
                  >
                    <span
                      className={`block h-2 w-2/3 rounded-full ${firstLineColor}`}
                    />

                    <span
                      className={`mt-1.5 block h-2 w-1/2 rounded-full ${secondLineColor}`}
                    />
                  </span>

                  <span className="mt-2 flex items-center justify-center gap-1.5 text-xs font-medium text-foreground sm:text-sm">
                    <ThemeIcon theme={option.value} />
                    {option.label}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
}