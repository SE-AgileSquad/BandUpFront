import type { CriterionKey } from "@/app/dashboard/writing/_shared/types";

export const FEEDBACK_COPY = {
    title: "Writing feedback",
    pill: "Estimated score - not an official IELTS score",
    bandLabel: "Estimated band",
    encouragement: "Good effort! Review your results and see what to improve next.",
    caption: (title: string) => `Task 2 - "${title}"`,
    strength: "Strength:",
    improve: "Improve:",
    criteria: [
        { key: "tr", name: "Task Response" },
        { key: "cc", name: "Coherence & Cohesion" },
        { key: "lr", name: "Lexical Resource" },
        { key: "gra", name: "Grammatical Range" },
    ] as { key: CriterionKey; name: string }[],
    actions: { another: "Write another essay", essays: "My Essays" },
    loading: "Loading feedback",
    error: {
        title: "Couldn't load your feedback",
        text: "Check your connection and try again.",
        retry: "Try again",
    },
} as const;
