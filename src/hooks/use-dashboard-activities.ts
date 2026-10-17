"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";

export type DashboardActivity = {
  id: string;
  userId: string;
  type: string;
  message: string;
  createdAt: string;
  courseId?: string;
  lessonId?: string;
  durationSeconds?: number;
  startedAt?: string;
};

export function useDashboardActivities(userId: string) {
  return useQuery({
    queryKey: ["dashboard-activities", userId],

    queryFn: async () => {
      const params = new URLSearchParams({ userId });

      const activities = await apiRequest<DashboardActivity[]>(
        `/activities?${params.toString()}`,
      );

      return activities
        .filter(
          (activity) =>
            activity.userId === userId &&
            Number.isFinite(Date.parse(activity.createdAt)),
        )
        .sort(
          (first, second) =>
            Date.parse(second.createdAt) -
            Date.parse(first.createdAt),
        );
    },

    enabled: Boolean(userId),
  });
}