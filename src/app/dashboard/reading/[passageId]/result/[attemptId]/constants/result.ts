import { english, type Translate } from "@/i18n/format";
export const createResultCopy = (t: Translate) => ({
    metadata: "Test completed · BandUp",
    title: t("Test completed"),
    subtitle: t("Here’s how you did in this reading session."),
    defaultHeadline: t("Good effort!"),
    mascotAlt: t("BandUp mascot celebrating your reading result"),
    band: (band: number | null) => band === null ? t("Band estimate unavailable") : t("Estimated band {0}", band.toFixed(1)),
    disclaimer: t("Approximate IELTS estimate"),
    breakdownTitle: t("Your score breakdown"),
    review: t("Review answers"),
    suggestedLesson: t("Suggested lesson"),
    lesson: (title: string) => title,
    paraphrase: t("Practice paraphrases"),
    another: t("Take another test"),
    accuracy: t("Accuracy"),
    answered: t("Answered"),
    skillsAssessed: t("Skills assessed"),
    loading: t("Loading your result"),
    error: {
        title: t("Couldn’t load your result"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
} as const);

export const RESULT_COPY = createResultCopy(english);
