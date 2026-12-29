import { english, type Translate } from "@/i18n/format";
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const createStatusCopy = (t: Translate) => ({
    metadata: "My Essays · BandUp",
    title: t("My Essays"),
    loading: t("Loading"),
    stepsLabel: t("Progress"),
    steps: [t("Submitted"), t("Queued"), t("Reviewing"), t("Feedback")] as const,
    doneLabel: "done",
    queued: {
        pill: t("Queued"),
        heading: t("Your essay is in the queue"),
        body: t("Your essay has been received. We’ll begin reviewing it shortly."),
    },
    slow: {
        pill: (elapsed: string) => t("Queued · {0} elapsed", elapsed),
        heading: t("Taking longer than usual"),
        body: t("You’ve been in the queue for 3 minutes. It’s safe to leave and return via My Essays. You won’t be charged again."),
    },
    reviewing: {
        pill: t("Reviewing"),
        heading: t("We’re reading your essay"),
        body: t("Reviewing usually takes under a minute. We’re checking Task Response, Coherence & Cohesion, Lexical Resource and Grammatical Range."),
    },
    creditsRemaining: (n: number) => t("{0} {1} remaining", n, plural(n, t("credit"), t("credits"))),
    back: t("Back to My Essays"),
    creditReturned: {
        pill: t("Credit returned"),
        heading: t("Your credit is back"),
        body: t("The review couldn’t be completed. 1 credit returned. Your draft is saved, and you can retry with the same text."),
        noticeTitle: t("1 credit returned"),
        noticeBody: (a: number) =>
            t("Balance: {0} before submission → {1} after submission → {2} after return.", a, Math.max(0, a - 1), a),
        draft: (title: string, words: number) =>
            t("Saved draft: {0} · {1} {2}", title, words, plural(words, t("word"), t("words"))),
        retry: t("Retry with the same text"),
        edit: t("Edit saved draft"),
    },
    error: {
        title: t("Couldn’t load this essay"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
} as const);

export const STATUS_COPY = createStatusCopy(english);

export const SLOW_AFTER_SECONDS = 180;