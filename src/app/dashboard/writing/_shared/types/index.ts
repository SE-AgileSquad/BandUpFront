export type PromptSummary = { id: string; title: string; promptText: string };

export type SubmissionListItem = {
  submissionId: string;
  promptId: string;
  title: string;
  status: string;
  submittedAt: string;
  completedAt: string | null;
  estimatedOverallBand: number | null;
  scoreLabel: string | null;
};

export type SubmissionsPage = {
  items: SubmissionListItem[];
  page: number;
  pageSize: number;
  totalCount: number;
};

export type WritingApi = {
  listPrompts: () => Promise<{ items: PromptSummary[] }>;
  listSubmissions: (params: { page: number; pageSize: number }) => Promise<SubmissionsPage>;
};