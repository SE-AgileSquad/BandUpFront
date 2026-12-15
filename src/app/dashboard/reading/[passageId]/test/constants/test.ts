import { english, type Translate } from "@/i18n/format";
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const NOTICE_WARNING_SECONDS = 300;
export const NOTICE_CRITICAL_SECONDS = 60;

export const PANEL_IDS = {
    passage: "reading-panel-passage",
    questions: "reading-panel-questions",
} as const;

export const createTestCopy = (t: Translate) => ({
    metadata: "Reading test · BandUp",
    answered: (n: number, total: number) => t("{0} of {1} answered", n, total),
    leave: t("Leave test"),
    submit: t("Submit"),
    submitting: t("Submitting…"),
    tabs: { label: t("Test sections"), passage: t("Passage"), questions: t("Questions") },
    timer: { label: t("Time remaining") },
    notice: {
        warning: {
            title: t("5 minutes left"),
            text: t("Keep going. Check unanswered questions before the timer ends."),
        },
        critical: {
            title: t("1 minute left"),
        text: t("Your answers will be scored automatically at 00:00. Review any unanswered questions now."),
        },
    },
    passage: {
        footer: (total: number) => `Read the passage and answer questions 1–${total}.`,
    },
    palette: {
        label: t("Questions"),
        item: (n: number, answered: boolean) =>
            t("Question {0}, {1}", n, answered ? t("answered") : t("unanswered")),
    },
    completion: { label: t("Your answer") },
    actions: { clear: t("Clear answer"), previous: t("Previous"), next: t("Next") },
    saved: (n: number) => t("{0} {1} saved to your attempt", n, plural(n, "answer", "answers")),
    locked: t("Answers locked while submitting"),
    loading: t("Loading your test"),
    loadError: {
        title: t("Couldn’t load your test"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
        back: t("Back to reading tests"),
    },
    confirm: {
        title: t("Submit your test?"),
        text: (answered: number, unanswered: number, total: number) =>
            unanswered === 0
                ? t("All {0} questions answered. You can’t change your answers after submission.", total)
                : t("{0} answered · {1} unanswered. Unanswered questions will be marked wrong. You can’t change your answers after submission.", answered, unanswered),
        chip: (answered: number, unanswered: number) =>
            t("{0} answered · {1} unanswered", answered, unanswered),
        submit: t("Submit test"),
        back: t("Back to test"),
    },
    leaveDialog: {
        title: t("Leave this test?"),
        text: (answered: number) =>
            t("{0} You can return to this test later; the timer will not reset.", answered > 0
                ? t("Your {0} {1} saved to your attempt.", answered, plural(answered, t("answer is"), t("answers are")))
                : t("Your progress is saved to your attempt.")),
        leave: t("Leave test"),
        stay: t("Keep practising"),
    },
    sessionExpired: {
        title: t("Sign in again to continue"),
        text: (title: string, questionNumber: number) =>
            t("Your session expired. Sign in again and return to this test — {0}, question {1}. Answers already synced to your attempt are preserved.", title, questionNumber),
        chip: t("Answers protected"),
        destination: t("Return destination: this test, not the dashboard."),
        action: t("Sign in again"),
    },
} as const);

export const TEST_COPY = createTestCopy(english);
