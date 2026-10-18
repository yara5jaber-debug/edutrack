import ChangePasswordForm from "@/components/settings/change-password-form";
import LogoutButton from "@/components/auth/logout-button";

type SecuritySettingsProps = {
  userId: string;
};

export default function SecuritySettings({
  userId,
}: SecuritySettingsProps) {
  return (
    <section
      aria-labelledby="security-heading"
      className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8"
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
              <path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Z" />
              <path d="m8 12 3 3 5-6" />
            </svg>
          </span>

          <h2
            id="security-heading"
            className="text-sm font-semibold text-foreground"
          >
            Privacy &amp; Security
          </h2>
        </div>

        <p className="mt-2 text-sm leading-6 text-muted">
          Keep your account secure and review your active
          session.
        </p>
      </div>

      <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
        <ChangePasswordForm userId={userId} />

        <section
          aria-labelledby="active-session-heading"
          className="mt-6 border-t border-border pt-6"
        >
          <h3
            id="active-session-heading"
            className="text-sm font-semibold text-foreground"
          >
            Active session
          </h3>

          <div className="mt-3 flex flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-muted"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="12"
                    rx="2"
                  />
                  <path d="M12 16v4m-4 0h8" />
                </svg>
              </span>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-foreground">
                    This browser
                  </p>

                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-600">
                    Current session
                  </span>
                </div>

                <p className="mt-1 text-sm leading-5 text-muted">
                  You are signed in on this browser.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <LogoutButton />
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}