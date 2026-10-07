export type Lesson = {
  id: string;
  courseId: string;
  module: string;
  order: number;
  title: string;
  description: string;
  duration: number;
  completed: boolean;
  completedAt: string | null;
  videoUrl: string;
};