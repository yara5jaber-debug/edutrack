export type Assignment = {
  id: string;
  userId: string;
  courseId: string;
  title: string;
  description: string;
  requirements: string[];
  dueDate: string;
  status: "pending" | "completed";
  completedAt: string | null;
  points: number;
  acceptedFileTypes: string[];
  maxFiles: number;
  maxFileSizeMb: number;
};