import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import AssignmentsList from "@/components/assignments/assignments-list";
import { getCurrentUser } from "@/lib/current-user";

export const metadata: Metadata = {
  title: "Assignments",
};

export default async function AssignmentsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Assignments
        </h1>

        <p className="mt-2 text-sm sm:text-base text-muted">
          Track and manage your assignments.
        </p>
      </header>

      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted">
            Loading assignments...
          </p>
        }
      >
        <AssignmentsList userId={user.id} />
      </Suspense>
    </div>
  );
}
