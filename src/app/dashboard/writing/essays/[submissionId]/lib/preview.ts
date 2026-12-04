import type { SubmissionStatusResponse } from "@/app/dashboard/writing/_shared/types";

export type StatusPreview = "queued" | "slow" | "reviewing";

const VALUES: StatusPreview[] = ["queued", "slow", "reviewing"];
const START = Date.now();

export function parseStatusPreview(value: string | null): StatusPreview | null {
    if (process.env.NODE_ENV === "production") return null;
    return VALUES.includes(value as StatusPreview) ? (value as StatusPreview) : null;
}

export function previewSubmission(preview: StatusPreview): SubmissionStatusResponse {
    const ageMs = preview === "slow" ? 200_000 : 5_000;
    return {
        submissionId: "preview",
        status: preview === "reviewing" ? "Reviewing" : "Queued",
        submittedAt: new Date(START - ageMs).toISOString(),
        completedAt: null,
        resultUrl: null,
        failure: null,
    };
}

export const PREVIEW_TITLE = "Remote work and productivity";