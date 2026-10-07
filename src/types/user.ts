export type User = {
  id: string;
  fullName: string;
  email: string;
  avatar: string;
  role: string;
  bio: string;
  joinedAt: string;
};

export type UserRecord = User & {
  password: string;
};