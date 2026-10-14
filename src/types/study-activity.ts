export type StudyActivity = {
  id: string;
  userId: string;
  courseId: string;
  lessonId: string;
  type: "study_session";
  message: string;
  durationSeconds: number;
  startedAt: string;
  createdAt: string;
};

export type SaveStudyActivityInput = {
  userId: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  durationSeconds: number;
  startedAt: string;
};