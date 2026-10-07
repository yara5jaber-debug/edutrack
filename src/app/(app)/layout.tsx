import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import AppNavigation from "@/components/layout/app-navigation";
import MobileNavigation from "@/components/layout/mobile-navigation";
import LogoutButton from "@/components/auth/logout-button";
import { getCurrentUser } from "@/lib/current-user";

type AppLayoutProps = {
  children: ReactNode;
};

export default async function AppLayout({
  children,
}: AppLayoutProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const initials =
    user.fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:not-sr-only focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <aside className="hidden border-r border-border bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:p-6">
        <Link
          href="/dashboard"
          className="inline-block w-fit rounded text-2xl font-bold tracking-tight text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          EduTrack
        </Link>

        <div className="mt-10">
          <AppNavigation />
        </div>

        <div className="mt-auto border-t border-border pt-5">
          <p className="text-xs leading-5 text-muted">
            One lesson closer to your goals.
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="border-b border-border bg-surface px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <Link
              href="/dashboard"
              className="rounded text-xl font-bold tracking-tight text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              EduTrack
            </Link>

            <MobileNavigation />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 lg:mt-0 lg:border-t-0 lg:pt-0">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
              >
                {initials}
              </span>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.fullName}
                </p>

                <p className="text-xs capitalize text-muted">
                  {user.role}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <LogoutButton />
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}