import { apiRequest } from "@/lib/api";
import type { UserRecord } from "@/types/user";

type ChangePasswordInput = {
  userId: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export class PasswordValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PasswordValidationError";
  }
}

export class IncorrectCurrentPasswordError extends Error {
  constructor() {
    super("Your current password is incorrect.");
    this.name = "IncorrectCurrentPasswordError";
  }
}

export async function changePassword({
  userId,
  currentPassword,
  newPassword,
  confirmPassword,
}: ChangePasswordInput): Promise<void> {
  if (!userId) {
    throw new PasswordValidationError(
      "Please sign in before changing your password.",
    );
  }

  if (!currentPassword) {
    throw new PasswordValidationError(
      "Enter your current password.",
    );
  }

  if (newPassword.length < 8) {
    throw new PasswordValidationError(
      "Your new password must contain at least 8 characters.",
    );
  }

  if (newPassword !== confirmPassword) {
    throw new PasswordValidationError(
      "The new passwords do not match.",
    );
  }

  if (newPassword === currentPassword) {
    throw new PasswordValidationError(
      "Choose a password different from your current password.",
    );
  }

  const userPath = `/users/${encodeURIComponent(userId)}`;

  const user = await apiRequest<UserRecord>(userPath);

  if (user.password !== currentPassword) {
    throw new IncorrectCurrentPasswordError();
  }

  await apiRequest<UserRecord>(userPath, {
    method: "PATCH",
    body: JSON.stringify({
      password: newPassword,
    }),
  });
}