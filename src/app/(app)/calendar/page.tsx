import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import CalendarAgenda from "@/components/calendar/calendar-agenda";
import { getCalendarMonth } from "@/lib/calendar-date";
import { getCurrentUser } from "@/lib/current-user";
import PageHeader from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Calendar",
};

export default async function CalendarPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const initialMonth = getCalendarMonth(new Date());

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Your schedule"
         title="Learning calendar"
         description="Keep track of your classes, deadlines, and upcoming learning activities."
      />
      <Suspense
        fallback={
          <p role="status" className="text-sm text-muted">
            Loading calendar...
          </p>
        }
      >
        <CalendarAgenda
          userId={user.id}
          initialMonth={initialMonth}
        />
      </Suspense>
    </div>
  );
}