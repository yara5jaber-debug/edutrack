import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import CalendarAgenda from "@/components/calendar/calendar-agenda";
import { getCalendarMonth } from "@/lib/calendar-date";
import { getCurrentUser } from "@/lib/current-user";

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
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Calendar
        </h1>

        <p className="mt-2 text-base text-muted">
          Classes, deadlines, workshops and exams in one place.
        </p>
      </header>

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