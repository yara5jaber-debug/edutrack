"use client";

import { useQuery } from "@tanstack/react-query";

import { getUserAssignments } from "@/services/assignment-service";

export function useAssignments(userId: string) {
  return useQuery({
    queryKey: ["assignments", userId],
    queryFn: () => getUserAssignments(userId),
    enabled: Boolean(userId),
  });
}