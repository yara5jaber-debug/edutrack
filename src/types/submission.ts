export type SubmissionFile = {
  name: string;
  size: number;
  type: string;
};

export type Submission = {
  id: string;
  userId: string;
  assignmentId: string;
  comment: string;
  submittedAt: string;
  files: SubmissionFile[];
};