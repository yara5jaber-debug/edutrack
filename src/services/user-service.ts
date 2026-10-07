import { apiRequest, ApiError } from "@/lib/api";
import type { User, UserRecord } from "@/types/user";

export async function getUserById(
  userId: string,
): Promise<User | null> {
  try {
    const user = await apiRequest<UserRecord>(
      `/users/${encodeURIComponent(userId)}`,
    );

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      bio: user.bio,
      joinedAt: user.joinedAt,
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}
export async function updateUserFullName(
  userId: string,
  fullName: string,
): Promise<void> {
  await apiRequest<unknown>(
    `/users/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ fullName }),
    },
  );
}