export type CompletedLesson = {
  lessonId: string;
  completedAt: string;
};

export type Enrollment = {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  completedLessons?: CompletedLesson[];
};