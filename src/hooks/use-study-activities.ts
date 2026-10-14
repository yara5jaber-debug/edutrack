"use client";

import { useQuery } from "@tanstack/react-query";

import { getUserStudyActivities } from "@/services/study-service";

export function useStudyActivities(userId: string) {
  return useQuery({
    queryKey: ["study-activities", userId],
    queryFn: () => getUserStudyActivities(userId),
    enabled: Boolean(userId),
  });
}