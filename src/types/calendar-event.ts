export type CalendarEventType =
  | "class"
  | "assignment"
  | "exam"
  | "meeting"
  | "workshop";

export type CalendarEvent = {
  id: string;
  userId: string;
  title: string;
  type: CalendarEventType;
  start: string;
  end: string;
  courseId: string;
  location: string;
  description: string;
};