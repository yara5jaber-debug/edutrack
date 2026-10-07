export type CourseResource = {
  id: string;
  title: string;
  type: string;
  url: string;
};

export type Course = {
  id: string;
  title: string;
  slug: string;
  category: string;
  level: string;
  instructorId: string;
  description: string;
  longDescription: string;
  thumbnail: string;
  totalLessons: number;
  durationHours: number;
  createdAt: string;
  whatYouWillLearn: string[];
  resources: CourseResource[];
};