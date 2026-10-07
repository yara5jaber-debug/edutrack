import { apiRequest } from "@/lib/api";
import type { User, UserRecord } from "@/types/user";

type LoginCredentials = {
  email: string;
  password: string;
};

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Incorrect email or password.");
    this.name = "InvalidCredentialsError";
  }
}

export async function loginUser({
  email,
  password,
}: LoginCredentials): Promise<User> {
  const normalizedEmail = email.trim().toLowerCase();

  const query = new URLSearchParams({
    email: normalizedEmail,
  });

  const users = await apiRequest<UserRecord[]>(
    `/users?${query.toString()}`,
  );

  const user = users.find(
    (candidate) =>
      candidate.email.toLowerCase() === normalizedEmail &&
      candidate.password === password,
  );

  if (!user) {
    throw new InvalidCredentialsError();
  }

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