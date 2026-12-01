export const ESSAYS_COPY = {
    metadata: "My Essays · BandUp",
    title: "My Essays",
    subtitle: "Your submitted essays and their estimated feedback.",
    listLabel: "Submitted essays",
    noScore: "No score yet",
    scoreLabel: "Overall score",
    viewFeedback: "View feedback",
    feedbackPending: "Feedback in progress",
    feedbackUnavailable: "Feedback unavailable",
    loading: "Loading essays",
    status: {
        ready: "Feedback ready",
        reviewing: "Reviewing",
        failed: "Failed · 1 credit returned",
    },
    empty: {
        imageAlt: "BandUp mascot ready to write",
        title: "Your first essay starts here",
        description: (freeChecks: number | null) =>
            `Write an essay to get estimated feedback across four IELTS criteria.${freeChecks === null
                ? ""
                : ` You have ${freeChecks} free Writing ${freeChecks === 1 ? "check" : "checks"}.`
            }`,
        cta: "Write my first essay",
    },
    error: {
        title: "Couldn’t load your essays",
        text: "Check your connection and try again.",
        retry: "Try again",
    },
} as const;
