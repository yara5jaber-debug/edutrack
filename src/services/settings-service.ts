import { z } from "zod";

import { apiRequest } from "@/lib/api";
import type {
  UserSettings,
  UpdateUserSettingsInput,
} from "@/types/user-settings";

export const DEFAULT_USER_SETTINGS: Omit<
  UserSettings,
  "id" | "userId"
> = {
  theme: "system",
  language: "en",
  emailNotifications: true,
  assignmentReminders: true,
  courseUpdates: false,
  weeklyGoalMinutes: 180,
};

const settingsUpdateSchema = z
  .object({
    theme: z.enum(["light", "dark", "system"]),
    language: z.literal("en"),
    emailNotifications: z.boolean(),
    assignmentReminders: z.boolean(),
    courseUpdates: z.boolean(),
    weeklyGoalMinutes: z
      .number()
      .refine(
        (value) => [60, 120, 180, 300, 420].includes(value),
        "Choose a supported weekly study goal.",
      ),
  })
  .partial()
  .strict();

export async function getUserSettings(
  userId: string,
): Promise<UserSettings | null> {
  if (!userId) {
    throw new Error("A user ID is required.");
  }

  const query = new URLSearchParams({ userId });

  const settings = await apiRequest<UserSettings[]>(
    `/settings?${query.toString()}`,
  );

  return (
    settings.find((item) => item.userId === userId) ?? null
  );
}

export async function saveUserSettings(
  userId: string,
  input: UpdateUserSettingsInput,
): Promise<UserSettings> {
  if (!userId) {
    throw new Error("A user ID is required.");
  }

  const updates = settingsUpdateSchema.parse(input);
  const currentSettings = await getUserSettings(userId);

  if (currentSettings) {
    return apiRequest<UserSettings>(
      `/settings/${encodeURIComponent(currentSettings.id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(updates),
      },
    );
  }

  const newSettings: UserSettings = {
    ...DEFAULT_USER_SETTINGS,
    ...updates,
    id: crypto.randomUUID(),
    userId,
  };

  return apiRequest<UserSettings>("/settings", {
    method: "POST",
    body: JSON.stringify(newSettings),
  });
}