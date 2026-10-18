import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import LogoutButton from "@/components/auth/logout-button";
import AccountMenu from "@/components/layout/account-menu";
import AppNavigation from "@/components/layout/app-navigation";
import BottomNavigation from "@/components/layout/bottom-navigation";
import HeaderNotifications from "@/components/layout/header-notifications";
import HeaderSearch from "@/components/layout/header-search";
import MobileNavigation from "@/components/layout/mobile-navigation";
import ThemeToggle from "@/components/layout/theme-toggle";
import { getCurrentUser } from "@/lib/current-user";

type AppLayoutProps = {
  children: ReactNode;
};

function Brand({ sidebar = false }: { sidebar?: boolean }) {
  return (
    <Link
      href="/dashboard"
      aria-label="EduTrack home"
      className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-sm">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <path d="m2 9 10-5 10 5-10 5-10-5Z" />
          <path d="M6 11v5c3 3 9 3 12 0v-5" />
          <path d="M22 9v6" />
        </svg>
      </span>

      {sidebar && (
        <span className="text-xl font-bold tracking-tight text-white">
          EduTrack
        </span>
      )}
    </Link>
  );
}

export default async function AppLayout({ children }: AppLayoutProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:not-sr-only focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-white/10 bg-sidebar lg:flex">
        <div className="px-5 pt-5">
          <Brand sidebar />
        </div>

        <div className="mt-8 min-h-0 flex-1 overflow-y-auto px-3">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Menu
          </p>

          <AppNavigation />
        </div>

        <div className="mx-3 space-y-1 border-t border-white/10 py-4">
          <ThemeToggle />
          <LogoutButton variant="sidebar" />
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b border-border bg-surface">
          <div className="flex h-16 items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
            <div className="flex shrink-0 items-center gap-3 lg:hidden">
              <MobileNavigation />
              <Brand />
            </div>

            <div className="min-w-0 flex-1">
              <HeaderSearch userId={user.id} />
            </div>

            <div className="ml-auto flex min-w-0 shrink-0 items-center gap-2 sm:gap-4">
              <HeaderNotifications userId={user.id} />

              <AccountMenu
                user={{
                  fullName: user.fullName,
                  role: user.role,
                  avatar: user.avatar,
                }}
              />
            </div>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1400px] px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-8 lg:px-8 lg:pb-8"
        >
          {children}
        </main>
      </div>

      <BottomNavigation />
    </div>
  );
}
