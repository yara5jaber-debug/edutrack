"use client";

import { clearDemoSession } from "@/lib/auth-session";

type LogoutButtonProps = {
  variant?: "default" | "sidebar";
};

export default function LogoutButton({
  variant = "default",
}: LogoutButtonProps) {
  const isSidebar = variant === "sidebar";

  function handleLogout() {
    clearDemoSession();
    window.location.replace("/login");
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={`inline-flex min-h-10 items-center gap-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        isSidebar
          ? "w-full justify-start rounded-lg px-3 py-2 text-slate-400 hover:bg-white/5 hover:text-white"
          : "justify-center rounded-xl border border-border bg-surface px-4 py-2 text-foreground hover:bg-background"
      }`}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5 shrink-0"
      >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <path d="M9 12h12m-5-5 5 5-5 5" />
      </svg>

      <span>{isSidebar ? "Log out" : "Sign out"}</span>
    </button>
  );
}