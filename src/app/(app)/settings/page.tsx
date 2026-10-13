import type { Metadata } from "next";
import { redirect } from "next/navigation";

import AppearanceSettings from "@/components/settings/appearance-settings";
import LanguageSettings from "@/components/settings/language-settings";
import NotificationSettings from "@/components/settings/notification-settings";
import SecuritySettings from "@/components/settings/security-settings";
import WeeklyGoalSettings from "@/components/settings/weekly-goal-settings";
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

        <p className="mt-2 text-base leading-6 text-muted">
          Manage your preferences and account security.
        </p>
      </header>

      <AppearanceSettings />

      <WeeklyGoalSettings userId={user.id} />

      <LanguageSettings />

      <NotificationSettings userId={user.id} />

      <SecuritySettings userId={user.id} />
    </div>
  );
}