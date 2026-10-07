"use client";

import { clearDemoSession } from "@/lib/auth-session";

export default function LogoutButton() {
  function handleLogout() {
    clearDemoSession();
    window.location.replace("/login");
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      Sign out
    </button>
  );
}