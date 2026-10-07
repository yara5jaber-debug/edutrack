import type { User } from "@/types/user";

type ProfileDetailsProps = {
  user: User;
};

export default function ProfileDetails({
  user,
}: ProfileDetailsProps) {
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const accountDetails = [
    {
      label: "Full name",
      value: user.fullName,
    },
    {
      label: "Email address",
      value: user.email,
    },
    {
      label: "Account role",
      value: user.role,
    },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <section
        aria-labelledby="profile-name"
        className="rounded-2xl border border-border bg-surface p-6 text-center"
      >
        <div
          aria-hidden="true"
          className="mx-auto flex size-24 items-center justify-center rounded-full bg-primary/10 text-3xl font-semibold text-primary"
        >
          {initials}
        </div>

        <h2
          id="profile-name"
          className="mt-5 text-xl font-semibold text-foreground"
        >
          {user.fullName}
        </h2>

        <p className="mt-2 break-words text-sm text-muted">
          {user.email}
        </p>

        <span className="mt-4 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium capitalize text-primary">
          {user.role}
        </span>
      </section>

      <section
        aria-labelledby="account-details-heading"
        className="rounded-2xl border border-border bg-surface p-6 sm:p-8"
      >
        <h2
          id="account-details-heading"
          className="text-xl font-semibold text-foreground"
        >
          Account details
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted">
          Your current account information.
        </p>

        <dl className="mt-6 divide-y divide-border">
          {accountDetails.map((detail) => (
            <div
              key={detail.label}
              className="grid gap-2 py-5 first:pt-0 last:pb-0 sm:grid-cols-[160px_minmax(0,1fr)]"
            >
              <dt className="text-sm text-muted">
                {detail.label}
              </dt>

              <dd className="break-words text-sm font-medium text-foreground">
                {detail.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}