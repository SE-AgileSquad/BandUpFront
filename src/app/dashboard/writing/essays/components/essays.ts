import { english, type Translate } from "@/i18n/format";
export const createEssaysCopy = (t: Translate) => ({
    metadata: "My Essays · BandUp",
    title: t("My Essays"),
    subtitle: t("Your submitted essays and their estimated feedback."),
    listLabel: t("Submitted essays"),
    noScore: t("No score yet"),
    scoreLabel: t("Overall score"),
    viewFeedback: t("View feedback"),
    feedbackPending: t("Feedback in progress"),
    feedbackUnavailable: t("Feedback unavailable"),
    loading: t("Loading essays"),
    status: {
        ready: t("Feedback ready"),
        reviewing: t("Reviewing"),
        failed: t("Failed · 1 credit returned"),
    },
    empty: {
        imageAlt: t("BandUp mascot ready to write"),
        title: t("Your first essay starts here"),
        description: (freeChecks: number | null) =>
            t("Write an essay to get estimated feedback across four IELTS criteria.{0}", freeChecks === null
                ? ""
                : t(" You have {0} free Writing {1}.", freeChecks, freeChecks === 1 ? "check" : "checks")),
        cta: t("Write my first essay"),
    },
    error: {
        title: t("Couldn’t load your essays"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
} as const);

export const ESSAYS_COPY = createEssaysCopy(english);
