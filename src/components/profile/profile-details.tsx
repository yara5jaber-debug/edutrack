import type { User } from "@/types/user";

type ProfileDetailsProps = {
  user: User;
};

export default function ProfileDetails({
  user,
}: ProfileDetailsProps) {
  const initials =
    user.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  const accountDetails = [
    { label: "Full name", value: user.fullName },
    { label: "Email address", value: user.email },
    { label: "Account role", value: user.role },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
      <section
        aria-labelledby="profile-name"
        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
      >
        <div
          aria-hidden="true"
          className="h-24 bg-linear-to-br from-primary/20 via-primary/10 to-blue-50"
        />

        <div className="px-6 pb-7 text-center">
          <div
            aria-hidden="true"
            className="relative mx-auto -mt-12 flex size-24 items-center justify-center rounded-2xl border-4 border-surface bg-primary text-3xl font-semibold text-primary-foreground shadow-sm"
          >
            {initials}
          </div>

          <h2
            id="profile-name"
            className="mt-5 wrap-anywhere text-xl font-semibold text-foreground"
          >
            {user.fullName}
          </h2>

          <p className="mt-2 wrap-anywhere text-sm leading-6 text-muted">
            {user.email}
          </p>

          <span className="mt-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold capitalize text-primary">
            {user.role}
          </span>

          <p className="mt-6 border-t border-border pt-5 text-xs leading-6 text-muted">
            One lesson closer to your goals.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="account-details-heading"
        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
      >
        <header className="border-b border-border p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Account overview
          </p>

          <h2
            id="account-details-heading"
            className="mt-2 text-xl font-semibold text-foreground"
          >
            Personal information
          </h2>

          <p className="mt-2 text-sm leading-7 text-muted">
            The details associated with your EduTrack account.
          </p>
        </header>

        <dl className="divide-y divide-border px-5 sm:px-6">
          {accountDetails.map((detail) => (
            <div
              key={detail.label}
              className="grid gap-2 py-5 sm:grid-cols-[160px_minmax(0,1fr)]"
            >
              <dt className="text-sm text-muted">
                {detail.label}
              </dt>

              <dd className="min-w-0 wrap-anywhere text-sm font-semibold text-foreground">
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}