export type UserSettings = {
  id: string;
  userId: string;
  theme: "light" | "dark" | "system";
  language: "en";
  emailNotifications: boolean;
  assignmentReminders: boolean;
  courseUpdates: boolean;
  weeklyGoalMinutes: number;
};

export type UpdateUserSettingsInput = Partial<
  Pick<
    UserSettings,
    | "theme"
    | "language"
    | "emailNotifications"
    | "assignmentReminders"
    | "courseUpdates"
    | "weeklyGoalMinutes"
  >
>