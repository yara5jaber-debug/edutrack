"use client";

import { useQuery } from "@tanstack/react-query";
import { getUserEnrollments } from "@/services/enrollment-service";

export function useEnrollments(userId: string) {
  return useQuery({
    queryKey: ["enrollments", userId],
    queryFn: () => getUserEnrollments(userId),
    enabled: Boolean(userId),
  });
}