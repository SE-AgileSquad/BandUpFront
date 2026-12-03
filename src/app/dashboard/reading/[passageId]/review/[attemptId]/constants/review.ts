import type { FilterKey } from "../types";

export const REVIEW_COPY = {
    metadata: "Review · BandUp",
    title: (testTitle: string) => `Review: ${testTitle}`,
    summary: (correct: number, total: number) =>
        `${correct} / ${total} correct · Turn your mistakes into progress.`,
    filtersLabel: "Filter answers",
    filters: [
        { key: "all", label: "All" },
        { key: "incorrect", label: "Incorrect" },
        { key: "unanswered", label: "Unanswered" },
        { key: "correct", label: "Correct" },
    ] as { key: FilterKey; label: string }[],
    empty: {
        incorrect: "No incorrect answers.",
        unanswered: "You answered every question.",
        correct: "No correct answers in this attempt.",
    } as Record<Exclude<FilterKey, "all">, string>,
    questionsLabel: "Question review",
    question: (number: number) => `Question ${number}`,
    typeLabels: { tfng: "TFNG", completion: "Completion" } as Record<string, string>,
    status: { correct: "Correct", incorrect: "Incorrect", unanswered: "Unanswered" },
    yourAnswer: "Your answer:",
    notAnswered: "Not answered",
    correctAnswer: "Correct answer:",
    acceptedAnswers: "Accepted answers:",
    explanation: "Explanation",
    unspecifiedPart: "Information not stated",
    showEvidence: "Show evidence",
    noEvidence: "There is no evidence sentence to highlight for this answer.",
    retry: "Try this question again",
    retryUnavailable: "Retrying a single question isn’t available yet.",
    lesson: (title: string) => `Suggested lesson: ${title} ›`,
    wordCards: "+ Add to Word Cards",
    wordCardsUnavailable: "Word Cards are not available yet.",
    paraphrases: (number: number) => `Question ${number} · paraphrases`,
    locked: {
        title: "Submit your test first",
        description:
            "Your test is still in progress. Finish and submit it to unlock your score, answer keys and explanations.",
        summary: (title: string, saved: number, total: number) =>
            `${title} · ${saved} / ${total} saved`,
        action: "Return to my test",
    },
    loading: "Loading review",
    error: {
        title: "Couldn’t load your review",
        text: "Check your connection and try again.",
        retry: "Try again",
    },
    unavailable: "Review details aren’t available for this attempt.",
    incomplete: "Some questions couldn’t be loaded for review.",
} as const;
