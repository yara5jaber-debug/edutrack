"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getUserNotifications,
  markNotificationAsRead,
} from "@/services/notification-service";
import type { AppNotification } from "@/types/notification";

export function useNotifications(userId: string) {
  return useQuery({
    queryKey: ["notifications", userId],
    queryFn: () => getUserNotifications(userId),
    enabled: Boolean(userId),
  });
}

export function useMarkNotificationRead(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) =>
      markNotificationAsRead(notificationId, userId),

    retry: false,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["notifications", userId],
        exact: true,
      });
    },

    onSuccess: (updatedNotification) => {
      queryClient.setQueryData<AppNotification[]>(
        ["notifications", userId],
        (current) =>
          current?.map((notification) =>
            notification.id === updatedNotification.id
              ? updatedNotification
              : notification,
          ),
      );
    },

    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["notifications", userId],
        exact: true,
      }),
  });
}

export function useMarkAllNotificationsRead(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const notifications = await getUserNotifications(userId);

      const unreadNotifications = notifications.filter(
        (notification) => !notification.read,
      );

      await Promise.all(
        unreadNotifications.map((notification) =>
          markNotificationAsRead(notification.id, userId),
        ),
      );
    },

    retry: false,

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: ["notifications", userId],
        exact: true,
      });
    },

    onSettled: () =>
      queryClient.invalidateQueries({
        queryKey: ["notifications", userId],
        exact: true,
      }),
  });
}