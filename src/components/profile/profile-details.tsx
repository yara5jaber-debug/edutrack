"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";

import { useAssignments } from "@/hooks/use-assignments";
import { useDashboard } from "@/hooks/use-dashboard";
import type { User } from "@/types/user";

type ProfileDetailsProps = {
  user: User;
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0"
    >
      {children}
    </svg>
  );
}

function ProfileAvatar({
  src,
  initials,
}: {
  src: string;
  initials: string;
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative mx-auto -mt-12 flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-surface bg-primary text-3xl font-semibold text-primary-foreground">
      {src && !hasError ? (
        <Image
          src={src}
          alt=""
          fill
          unoptimized
          sizes="96px"
          onError={() => setHasError(true)}
          className="object-cover"
        />
      ) : (
        initials
      )}
    </div>
  );
}

const joinedFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Hebron",
});

export default function ProfileDetails({
  user,
}: ProfileDetailsProps) {
  const dashboard = useDashboard(user.id);
  const assignmentsQuery = useAssignments(user.id);

  const initials =
    user.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  const joinedDate = new Date(user.joinedAt);
  const hasJoinedDate = Number.isFinite(joinedDate.getTime());

  const completedAssignments = (assignmentsQuery.data ?? []).filter(
    (assignment) =>
      assignment.userId === user.id &&
      assignment.status === "completed",
  ).length;

  const stats = [
    {
      label: "Courses",
      value: dashboard.coursesWithProgress.length,
      isPending: dashboard.isPending,
      isError: dashboard.isError,
      icon: (
        <>
          <path d="M12 5v16" />
          <path d="M12 5C9 3 5 3 2 4v15c3-1 7-1 10 2" />
          <path d="M12 5c3-2 7-2 10-1v15c-3-1-7-1-10 2" />
        </>
      ),
    },
    {
      label: "Lessons done",
      value: dashboard.completedLessons,
      isPending: dashboard.isPending,
      isError: dashboard.isError,
      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </>
      ),
    },
    {
      label: "Assignments done",
      value: completedAssignments,
      isPending: assignmentsQuery.isPending,
      isError: assignmentsQuery.isError,
      icon: (
        <>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <rect x="9" y="2" width="6" height="4" rx="1" />
          <path d="m9 13 2 2 4-4" />
        </>
      ),
    },
  ];

  const hasStatsError =
    dashboard.isError || assignmentsQuery.isError;

  const isRetrying =
    dashboard.isFetching || assignmentsQuery.isFetching;

  async function retryStats() {
    await Promise.all([
      dashboard.refetch(),
      assignmentsQuery.refetch(),
    ]);
  }

  return (
    <section
      aria-labelledby="profile-name"
      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
    >
      <div
        aria-hidden="true"
        className="relative h-24 bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.2)_1px,transparent_1px)] bg-size-[14px_14px]" />
      </div>

      <div className="px-5 pb-6 sm:px-6">
        <ProfileAvatar
          key={user.avatar}
          src={user.avatar}
          initials={initials}
        />

        <div className="mt-3 text-center">
          <h2
            id="profile-name"
            className="wrap-anywhere text-xl font-semibold text-foreground"
          >
            {user.fullName}
          </h2>

          <span className="mt-2 inline-block rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-xs font-medium capitalize text-primary">
            {user.role}
          </span>
        </div>

        <div className="mt-5 space-y-2 text-sm text-foreground">
          <p className="flex items-center gap-3">
            <span className="text-muted">
              <Icon>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </Icon>
            </span>

            <span className="min-w-0 wrap-anywhere">
              {user.email}
            </span>
          </p>

          {hasJoinedDate && (
            <p className="flex items-center gap-3">
              <span className="text-muted">
                <Icon>
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 11h18" />
                </Icon>
              </span>

              <span>
                Joined{" "}
                <time dateTime={user.joinedAt}>
                  {joinedFormatter.format(joinedDate)}
                </time>
              </span>
            </p>
          )}
        </div>

        <dl className="mt-6 grid grid-cols-3 divide-x divide-border overflow-hidden rounded-xl border border-border">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="min-w-0 px-2 py-3 text-center"
            >
              <dt className="sr-only">
                {stat.label}
              </dt>

              <dd className="flex flex-col items-center">
                <span aria-hidden="true" className="text-primary">
                  <Icon>{stat.icon}</Icon>
                </span>

                <span className="mt-2 text-xl font-semibold leading-6 text-foreground tabular-nums">
                  {stat.isError || stat.isPending ? "—" : stat.value}
                </span>

                <span
                  aria-hidden="true"
                  className="mt-1 text-xs leading-4 text-muted"
                >
                  {stat.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        {hasStatsError ? (
          <div role="alert" className="mt-3 text-xs text-muted">
            Some learning statistics could not be loaded.{" "}
            <button
              type="button"
              onClick={() => void retryStats()}
              disabled={isRetrying}
              className="rounded text-primary underline focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50"
            >
              {isRetrying ? "Trying again..." : "Try again"}
            </button>
          </div>
        ) : (
          (dashboard.isPending || assignmentsQuery.isPending) && (
            <p role="status" className="mt-3 text-xs text-muted">
              Loading learning statistics...
            </p>
          )
        )}
      </div>
    </section>
  );
}