import { english, type Translate } from "@/i18n/format";
import type { FilterKey } from "../types";

export const createReviewCopy = (t: Translate) => ({
    metadata: "Review · BandUp",
    title: (testTitle: string) => t("Review: {0}", testTitle),
    summary: (correct: number, total: number) =>
        t("{0} / {1} correct · Turn your mistakes into progress.", correct, total),
    filtersLabel: t("Filter answers"),
    filters: [
        { key: "all", label: t("All") },
        { key: "incorrect", label: t("Incorrect") },
        { key: "unanswered", label: t("Unanswered") },
        { key: "correct", label: t("Correct") },
    ] as { key: FilterKey; label: string }[],
    empty: {
        incorrect: t("No incorrect answers."),
        unanswered: t("You answered every question."),
        correct: t("No correct answers in this attempt."),
    } as Record<Exclude<FilterKey, "all">, string>,
    questionsLabel: t("Question review"),
    question: (number: number) => t("Question {0}", number),
    typeLabels: { tfng: "TFNG", completion: t("Completion") } as Record<string, string>,
    status: { correct: t("Correct"), incorrect: t("Incorrect"), unanswered: t("Unanswered") },
    yourAnswer: t("Your answer:"),
    notAnswered: t("Not answered"),
    correctAnswer: t("Correct answer:"),
    acceptedAnswers: t("Accepted answers:"),
    explanation: t("Explanation"),
    unspecifiedPart: t("Information not stated"),
    showEvidence: t("Show evidence"),
    noEvidence: t("There is no evidence sentence to highlight for this answer."),
    retry: t("Try this question again"),
    retryUnavailable: t("Retrying a single question isn’t available yet."),
    lesson: (title: string) => t("Suggested lesson: {0} ›", title),
    paraphrases: (number: number) => t("Question {0} · paraphrases", number),
    locked: {
        title: t("Submit your test first"),
        description:
            t("Your test is still in progress. Finish and submit it to unlock your score, answer keys and explanations."),
        summary: (title: string, saved: number, total: number) =>
            t("{0} · {1} / {2} saved", title, saved, total),
        action: t("Return to my test"),
    },
    loading: t("Loading review"),
    error: {
        title: t("Couldn’t load your review"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
    unavailable: t("Review details aren’t available for this attempt."),
    incomplete: t("Some questions couldn’t be loaded for review."),
} as const);

export const REVIEW_COPY = createReviewCopy(english);
