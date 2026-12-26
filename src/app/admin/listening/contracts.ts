import type { Status } from "../_lib/contracts";

export const recordings = "listening/recordings";
export type Summary = {
  recordingVersionId: string; version: number; title: string; part: number; status: Status;
  questionCount: number; durationMs: number | null; updatedAt: string;
};
export type Segment = { id: string | null; order: number; text: string; startMs: number; endMs: number };
export type Question = {
  answerSlotId: string; number: number; type: "SingleChoice" | "SentenceCompletion";
  prompt: string; options: { id: string; text: string }[]; correctOptionId: string | null;
  wordLimit: { maxWords: number; maxNumbers: number } | null; acceptedAnswers: string[];
  explanation: string; evidence: { startMs: number; endMs: number }; isVerified: boolean;
};
export type Recording = Omit<Summary, "questionCount" | "durationMs"> & {
  context: string | null; sourceNote: string; usageBasis: string | null; coverImageId: string | null;
  audio: { audioAssetId: string; durationMs: number; status: string } | null;
  transcript: Segment[]; questions: Question[]; finalReviewConfirmed: boolean;
  readiness: { canPublish: boolean; issues: { field: string; message: string }[] };
};
