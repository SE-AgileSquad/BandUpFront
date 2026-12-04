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

export type CreateSubmissionPayload = {
  promptId: string;
  essayText: string;
  idempotencyKey: string;
};

export type CreateSubmissionResponse = {
  submissionId: string;
  submittedAt: string;
  status: string;
};

export type SubmissionStatusResponse = {
  submissionId: string;
  status: string;
  submittedAt: string;
  completedAt: string | null;
  resultUrl: string | null;
  failure: { code: string; creditRefunded: boolean } | null;
};

export type SubmissionDetail = {
  submissionId: string;
  essayText: string;
  promptSnapshot: PromptSummary;
};

export type CriterionKey = "tr" | "cc" | "lr" | "gra";

export type CriterionFeedback = {
  score: number;
  explanation: string;
  strengths: string[];
  areasForImprovement: string[];
  recommendations: string[];
  evidence: { excerpt: string; observation: string }[];
};

export type SubmissionResult = {
  submissionId: string;
  completedAt: string;
  feedback: {
    summary: string;
    criteria: Record<CriterionKey, CriterionFeedback>;
    schemaVersion: string;
    scoreLabel: string;
    estimatedOverallBand: number;
  };
};

export type WritingApi = {
  listPrompts: () => Promise<{ items: PromptSummary[] }>;
  listSubmissions: (params: { page: number; pageSize: number }) => Promise<SubmissionsPage>;
  createSubmission: (payload: CreateSubmissionPayload) => Promise<CreateSubmissionResponse>;
  getSubmission: (id: string) => Promise<SubmissionStatusResponse>;
  getSubmissionDetail: (id: string) => Promise<SubmissionDetail>;
  getSubmissionResult: (id: string) => Promise<SubmissionResult>;
};