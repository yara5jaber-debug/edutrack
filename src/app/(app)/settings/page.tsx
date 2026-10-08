import type { Metadata } from "next";
import { redirect } from "next/navigation";

import PlaybackSettings from "@/components/settings/playback-settings";
import PageHeader from "@/components/shared/page-header";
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
      <PageHeader
        eyebrow="Your preferences"
        title="Settings"
        description="Make your learning experience work for you."
      />

      <PlaybackSettings />
    </div>
  );
}