import { apiRequest } from "@/lib/api";
import { signupSchema } from "@/lib/validations/auth";
import type { SignupFormValues } from "@/lib/validations/auth";
import type { User, UserRecord } from "@/types/user";

type LoginCredentials = {
  email: string;
  password: string;
};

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

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Incorrect email or password.");
    this.name = "InvalidCredentialsError";
  }
}

export class EmailAlreadyExistsError extends Error {
  constructor() {
    super("An account with this email already exists.");
    this.name = "EmailAlreadyExistsError";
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

  return toPublicUser(user);
}

export async function signupUser(
  input: SignupFormValues,
): Promise<User> {
  const values = signupSchema.parse(input);
  const normalizedEmail = values.email.toLowerCase();

  const query = new URLSearchParams({
    email: normalizedEmail,
  });

  const existingUsers = await apiRequest<UserRecord[]>(
    `/users?${query.toString()}`,
  );

  const emailExists = existingUsers.some(
    (user) =>
      user.email.trim().toLowerCase() === normalizedEmail,
  );

  if (emailExists) {
    throw new EmailAlreadyExistsError();
  }

  const newUser: UserRecord = {
    id: crypto.randomUUID(),
    fullName: values.fullName,
    email: normalizedEmail,
    password: values.password,
    avatar: "",
    role: "student",
    bio: "",
    joinedAt: new Date().toISOString(),
  };

  const createdUser = await apiRequest<UserRecord>("/users", {
    method: "POST",
    body: JSON.stringify(newUser),
  });

  return toPublicUser(createdUser);
}