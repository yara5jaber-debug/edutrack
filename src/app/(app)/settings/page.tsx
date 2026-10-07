import type { Metadata } from "next";
import { redirect } from "next/navigation";

import PlaybackSettings from "@/components/settings/playback-settings";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Settings
        </h1>

        <p className="mt-2 text-muted">
          Adjust your learning experience.
        </p>
      </header>

      <PlaybackSettings />
    </div>
  );
}