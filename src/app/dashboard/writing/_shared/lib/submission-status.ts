export type ViewStatus = "ready" | "reviewing" | "failed";

const READY = new Set(["completed", "complete", "ready", "succeeded", "feedbackready"]);
const FAILED = new Set(["failed", "error"]);

export function toViewStatus(status: string): ViewStatus {
    const key = status.replace(/[\s_-]/g, "").toLowerCase();
    if (READY.has(key)) return "ready";
    if (FAILED.has(key)) return "failed";
    return "reviewing";
}