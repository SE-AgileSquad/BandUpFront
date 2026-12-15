import { english, type Translate } from "@/i18n/format";
export type FilterKey = "all" | "new" | "in_progress" | "completed";

export const createListCopy = (t: Translate) => ({
    metadata: "Reading tests · BandUp",
    title: t("Reading tests"),
    subtitle: t("Pick a passage. Each test has 10 questions and 20 minutes."),
    filtersLabel: t("Filter passages"),
    filters: [
        { key: "all", label: t("All") },
        { key: "new", label: t("New") },
        { key: "in_progress", label: t("In progress") },
        { key: "completed", label: t("Completed") },
    ] as { key: FilterKey; label: string }[],
    meta: {
        fresh: (questions: number, minutes: number) => t("{0} questions · {1} minutes", questions, minutes),
        inProgress: (clock: string, questions: number) => t("{0} left · {1} questions", clock, questions),
        completed: (correct: number, total: number) => t("{0} / {1} correct", correct, total),
    },
    badges: {
        new: t("New"),
        in_progress: t("In progress"),
        completed: t("Completed"),
    },
    actions: {
        new: t("Start"),
        in_progress: t("Continue"),
        completed: t("View options"),
    },
    completedDialog: {
        title: t("Test completed"),
        description: (title: string) => t("What would you like to do with {0}?", title),
        retake: t("Retake test"),
        review: t("Review last attempt"),
    },
    empty: {
        title: t("No tests here yet"),
        text: t("No Reading tests match your current filters. Clear them to see available passages."),
        clear: t("Clear filters"),
        imageAlt: t("Stack of books"),
    },
    error: {
        title: t("Couldn’t load reading tests"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
    start: {
        title: t("Before you start"),
        text: t("10 questions · 20 minutes. The timer starts when you begin. Unanswered questions are marked wrong. Your answers are saved to your attempt as you go."),
        hint: t("Choose True, False or Not Given for each question. You can review your answers before submitting."),
        imageAlt: t("Hourglass"),
        confirm: t("Start test"),
        cancel: t("Cancel"),
    },
    resume: {
        title: t("Your test is in progress"),
        text: (clock: string, answered: number | null, total: number) =>
            t("{0} remaining{1}. Continue the same test from where you left off.", clock, answered !== null ? t(" · {0} / {1} answers saved", answered, total) : ""),
        line: (title: string, questionNumber: number | null) =>
            questionNumber ? t("{0} · Question {1}", title, questionNumber) : title,
        confirm: t("Continue"),
        cancel: t("Cancel"),
    },
} as const);

export const LIST_COPY = createListCopy(english);
