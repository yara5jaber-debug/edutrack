import { apiRequest, ApiError } from "@/lib/api";
import {
  profileSchema,
  type ProfileFormValues,
} from "@/lib/validations/profile";
import type { User, UserRecord } from "@/types/user";

function toPublicUser(user: UserRecord): User {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    avatar: user.avatar,
    role: user.role,
    bio: user.bio,
    joinedAt: user.joinedAt,
  };
}

export class ProfileEmailExistsError extends Error {
  constructor() {
    super("This email is already used by another account.");
    this.name = "ProfileEmailExistsError";
  }
}

export async function getUserById(
  userId: string,
): Promise<User | null> {
  try {
    const user = await apiRequest<UserRecord>(
      `/users/${encodeURIComponent(userId)}`,
    );

    return toPublicUser(user);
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

export async function updateUserProfile(
  userId: string,
  input: ProfileFormValues,
): Promise<User> {
  if (!userId) {
    throw new Error("A user ID is required.");
  }

  const values = profileSchema.parse(input);

  const query = new URLSearchParams({
    email: values.email,
  });

  const existingUsers = await apiRequest<UserRecord[]>(
    `/users?${query.toString()}`,
  );

  const emailExists = existingUsers.some(
    (user) =>
      user.id !== userId &&
      user.email.trim().toLowerCase() === values.email,
  );

  if (emailExists) {
    throw new ProfileEmailExistsError();
  }

  const updatedUser = await apiRequest<UserRecord>(
    `/users/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      body: JSON.stringify({
        fullName: values.fullName,
        email: values.email,
        bio: values.bio,
      }),
    },
  );

  return toPublicUser(updatedUser);
}