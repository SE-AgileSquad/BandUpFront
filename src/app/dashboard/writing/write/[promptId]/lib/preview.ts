import type { EditorPhase } from "../constants/editor";

export type EditorPreview =
    | "short"
    | "long"
    | "no-credits"
    | "expired"
    | "submitting"
    | "uncertain";

const VALUES: EditorPreview[] = ["short", "long", "no-credits", "expired", "submitting", "uncertain"];

const SENTENCE =
    "Remote work lets people organise their day around their most productive hours and removes the daily commute.";

function sampleEssay(words: number) {
    const unit = SENTENCE.split(/\s+/);
    const out: string[] = [];
    while (out.length < words) out.push(...unit);
    return out.slice(0, words).join(" ");
}

export function parsePreview(value: string | null): EditorPreview | null {
    if (process.env.NODE_ENV === "production") return null;
    return VALUES.includes(value as EditorPreview) ? (value as EditorPreview) : null;
}

export function previewText(preview: EditorPreview) {
    if (preview === "short") return sampleEssay(40);
    if (preview === "long") return sampleEssay(400);
    return sampleEssay(150);
}

export function previewPhase(preview: EditorPreview): EditorPhase {
    if (preview === "expired") return "sessionExpired";
    if (preview === "submitting") return "submitting";
    if (preview === "uncertain") return "uncertain";
    return "editing";
}