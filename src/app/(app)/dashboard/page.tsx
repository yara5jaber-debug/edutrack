import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import DashboardOverview from "@/components/dashboard/dashboard-overview";
import DashboardAssignments from "@/components/dashboard/dashboard-assignments";
import DashboardEvents from "@/components/dashboard/dashboard-events";
import PageHeader from "@/components/shared/page-header";

import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const firstName = user.fullName.trim().split(/\s+/)[0] || "learner";

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Your learning overview"
        title={`Welcome back, ${firstName}!`}
        description="Follow your progress, continue your courses, and take your next step."
        actions={
          <Link
            href="/calendar"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            View my calendar
          </Link>
        }
      />

      <DashboardOverview userId={user.id} />

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <DashboardAssignments userId={user.id} />

        <DashboardEvents userId={user.id} />
      </div>
    </div>
  );
}