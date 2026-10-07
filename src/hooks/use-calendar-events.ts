"use client";

import { useQuery } from "@tanstack/react-query";

import { getUserCalendarEvents } from "@/services/calendar-service";

export function useCalendarEvents(userId: string) {
  return useQuery({
    queryKey: ["calendar-events", userId],
    queryFn: () => getUserCalendarEvents(userId),
    enabled: Boolean(userId),
  });
}