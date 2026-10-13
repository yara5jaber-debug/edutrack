import { apiRequest } from "@/lib/api";
import type { AppNotification } from "@/types/notification";

export async function getUserNotifications(
  userId: string,
): Promise<AppNotification[]> {
  if (!userId) {
    return [];
  }

  const query = new URLSearchParams({ userId });

  const notifications = await apiRequest<AppNotification[]>(
    `/notifications?${query.toString()}`,
  );

  return notifications
    .filter((notification) => notification.userId === userId)
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime(),
    );
}

export async function markNotificationAsRead(
  notificationId: string,
  userId: string,
): Promise<AppNotification> {
  if (!notificationId || !userId) {
    throw new Error("Notification and user IDs are required.");
  }

  const path =
    `/notifications/${encodeURIComponent(notificationId)}`;

  const notification = await apiRequest<AppNotification>(path);

  if (notification.userId !== userId) {
    throw new Error(
      "This notification does not belong to the current user.",
    );
  }

  if (notification.read) {
    return notification;
  }

  return apiRequest<AppNotification>(path, {
    method: "PATCH",
    body: JSON.stringify({
      read: true,
    }),
  });
}