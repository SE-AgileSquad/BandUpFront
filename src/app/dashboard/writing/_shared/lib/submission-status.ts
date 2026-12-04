export type ViewStatus = "ready" | "reviewing" | "failed";
export type SubmissionStage = "queued" | "reviewing" | "ready" | "failed";

const normalize = (status: string) => status.replace(/[\s_-]/g, "").toLowerCase();

const READY = new Set(["completed", "complete", "ready", "succeeded", "feedbackready"]);
const FAILED = new Set(["failed", "error"]);
const QUEUED = new Set(["queued", "pending", "submitted", "waiting"]);

export function toViewStatus(status: string): ViewStatus {
  const key = normalize(status);
  if (READY.has(key)) return "ready";
  if (FAILED.has(key)) return "failed";
  return "reviewing";
}

export function toStage(status: string): SubmissionStage {
  const key = normalize(status);
  if (READY.has(key)) return "ready";
  if (FAILED.has(key)) return "failed";
  if (QUEUED.has(key)) return "queued";
  return "reviewing";
}