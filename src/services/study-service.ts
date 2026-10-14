import { apiRequest } from "@/lib/api";
import type {
  SaveStudyActivityInput,
  StudyActivity,
} from "@/types/study-activity";

function isStudyActivity(value: unknown): value is StudyActivity {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    record.type === "study_session" &&
    typeof record.id === "string" &&
    typeof record.userId === "string" &&
    typeof record.courseId === "string" &&
    typeof record.lessonId === "string" &&
    typeof record.message === "string" &&
    typeof record.startedAt === "string" &&
    Number.isFinite(Date.parse(record.startedAt)) &&
    typeof record.createdAt === "string" &&
    Number.isFinite(Date.parse(record.createdAt)) &&
    typeof record.durationSeconds === "number" &&
    Number.isFinite(record.durationSeconds) &&
    record.durationSeconds > 0
  );
}

export async function getUserStudyActivities(
  userId: string,
): Promise<StudyActivity[]> {
  if (!userId) {
    throw new Error("A user ID is required.");
  }

  const query = new URLSearchParams({
    userId,
    type: "study_session",
  });

  const activities = await apiRequest<unknown[]>(
    `/activities?${query.toString()}`,
  );

  return activities
    .filter(isStudyActivity)
    .filter((activity) => activity.userId === userId)
    .sort(
      (first, second) =>
        Date.parse(first.createdAt) -
        Date.parse(second.createdAt),
    );
}

export async function saveStudyActivity({
  userId,
  courseId,
  lessonId,
  lessonTitle,
  durationSeconds,
  startedAt,
}: SaveStudyActivityInput): Promise<StudyActivity> {
  if (!userId || !courseId || !lessonId) {
    throw new Error("User, course, and lesson IDs are required.");
  }

  if (
    !Number.isFinite(durationSeconds) ||
    durationSeconds <= 0
  ) {
    throw new Error("Study duration must be positive.");
  }

  const startTime = Date.parse(startedAt);

  if (!Number.isFinite(startTime)) {
    throw new Error("A valid study start time is required.");
  }

  const activity: StudyActivity = {
    id: crypto.randomUUID(),
    userId,
    courseId,
    lessonId,
    type: "study_session",
    message: `Studied: ${lessonTitle}`,
    durationSeconds,
    startedAt: new Date(startTime).toISOString(),
    createdAt: new Date().toISOString(),
  };

  return apiRequest<StudyActivity>("/activities", {
    method: "POST",
    body: JSON.stringify(activity),
  });
}