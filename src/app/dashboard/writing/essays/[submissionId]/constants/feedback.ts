import { english, type Translate } from "@/i18n/format";
import type { CriterionKey } from "@/app/dashboard/writing/_shared/types";

export const createFeedbackCopy = (t: Translate) => ({
    title: t("Writing feedback"),
    pill: t("Estimated score - not an official IELTS score"),
    bandLabel: t("Estimated band"),
    encouragement: t("Good effort! Review your results and see what to improve next."),
    caption: (title: string) => t("Task 2 - \"{0}\"", title),
    strength: t("Strength:"),
    improve: t("Improve:"),
    criteria: [
        { key: "tr", name: t("Task Response") },
        { key: "cc", name: t("Coherence & Cohesion") },
        { key: "lr", name: t("Lexical Resource") },
        { key: "gra", name: t("Grammatical Range") },
    ] as { key: CriterionKey; name: string }[],
    actions: { another: t("Write another essay"), essays: t("My Essays") },
    loading: t("Loading feedback"),
    error: {
        title: t("Couldn't load your feedback"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
} as const);

export const FEEDBACK_COPY = createFeedbackCopy(english);
