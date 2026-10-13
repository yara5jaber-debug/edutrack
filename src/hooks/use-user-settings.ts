"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getUserSettings,
  saveUserSettings,
} from "@/services/settings-service";
import type { UpdateUserSettingsInput } from "@/types/user-settings";

export function useUserSettings(userId: string) {
  return useQuery({
    queryKey: ["user-settings", userId],
    queryFn: () => getUserSettings(userId),
    enabled: Boolean(userId),
  });
}

export function useSaveUserSettings(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["save-user-settings", userId],

    scope: {
      id: `save-user-settings:${userId}`,
    },

    mutationFn: (input: UpdateUserSettingsInput) =>
      saveUserSettings(userId, input),

    retry: false,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["user-settings", userId],
        exact: true,
      });
    },

    onSuccess: (settings) => {
      queryClient.setQueryData(
        ["user-settings", userId],
        settings,
      );
    },

    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["user-settings", userId],
        exact: true,
      }),
  });
}