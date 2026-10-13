import type { Metadata } from "next";
import { redirect } from "next/navigation";

import DashboardDate from "@/components/dashboard/dashboard-date";
import DashboardOverview from "@/components/dashboard/dashboard-overview";
import DashboardAssignments from "@/components/dashboard/dashboard-assignments";
import DashboardEvents from "@/components/dashboard/dashboard-events";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const firstName =
    user.fullName.trim().split(/\s+/)[0] || "learner";

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Welcome back, {firstName}!{" "}
            <span aria-hidden="true">👋</span>
          </h1>

          <p className="mt-2 text-base leading-7 text-muted">
            Here&apos;s what&apos;s happening with your learning
            journey today.
          </p>
        </div>

        <div className="self-start sm:self-auto">
          <DashboardDate />
        </div>
      </header>

      <DashboardOverview userId={user.id} />

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <DashboardAssignments userId={user.id} />
        <DashboardEvents userId={user.id} />
      </div>
    </div>
  );
}