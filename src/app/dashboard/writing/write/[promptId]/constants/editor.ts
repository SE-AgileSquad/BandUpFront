import { english, type Translate } from "@/i18n/format";
export type EditorPhase =
    | "editing"
    | "confirming"
    | "submitting"
    | "sessionExpired"
    | "uncertain";

export const EDITOR_LIMITS = { minWords: 100, maxWords: 350, autosaveMs: 600 } as const;

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const words = (n: number, t: Translate) => `${n} ${t(plural(n, "word", "words"))}`;

export const createEditorCopy = (t: Translate) => ({
    metadata: "Write essay · BandUp",
    title: t("Writing · Task 2"),
    pill: t("Task 2 · Opinion essay"),
    textareaLabel: t("Your essay"),
    placeholder: t("Start writing your essay…"),
    counter: {
        ok: (n: number) =>
            t("{0} · Minimum {1} · Maximum {2}", words(n, t), EDITOR_LIMITS.minWords, EDITOR_LIMITS.maxWords),
        under: (n: number) => {
            const missing = EDITOR_LIMITS.minWords - n;
            return t("{0} · Minimum {1}. Add at least {2} more {3}.", words(n, t), EDITOR_LIMITS.minWords, missing, plural(missing, t("word"), t("words")));
        },
        over: (n: number) => {
            const extra = n - EDITOR_LIMITS.maxWords;
            return t("{0} · Maximum {1}. Remove at least {2} {3}.", words(n, t), EDITOR_LIMITS.maxWords, extra, plural(extra, t("word"), t("words")));
        },
    },
    submit: t("Submit for feedback"),
    submitting: t("Submitting…"),
    progressLabel: t("Submitting"),
    submittingHelper:
        t("Sending once. Your text is locked to prevent duplicate submissions or a second charge."),
    aside: {
        imageAlt: t("BandUp mascot ready to help"),
        title: t("Before you submit"),
        body: t("Feedback is estimated across 4 criteria, not an official IELTS score. Each review uses 1 credit. Your credit is returned if the review fails."),
        credits: (n: number) => t("{0} {1}", n, plural(n, t("credit"), t("credits"))),
        unavailable: t("Credits unavailable"),
        caption: t("Draft saved on this device"),
    },
    noCredits: {
        title: t("You’re out of Writing credits"),
        body: t("Your draft is saved. You need one credit to submit it."),
    },
    confirm: {
        title: t("Submit for Writing feedback?"),
        body: (from: number) =>
            t("This uses 1 credit: your balance changes from {0} to {1}. Feedback is an estimate, not an official IELTS result. If the review fails, 1 credit will be returned.", from, Math.max(0, from - 1)),
        pill: (n: number) => t("{0} · Ready to review", words(n, t)),
        submit: t("Submit · use 1 credit"),
        back: t("Keep editing"),
    },
    expired: {
        title: t("Your draft is safe"),
        body: t("Your session expired. Your essay is kept locally on this device. Sign in again and return to this same Writing draft without losing your text."),
        emphasis: t("No credit has been used."),
        action: t("Sign in and return to draft"),
    },
    uncertain: {
        title: t("My Essays"),
        pill: t("Needs checking"),
        heading: t("Let’s check your submission"),
        body: t("We couldn't confirm your submission. Check My Essays first."),
        noticeTitle: t("Check My Essays first"),
        noticeBody:
            t("Don’t submit again until you’ve checked for an existing essay. If it’s listed, open its status instead."),
    },
    promptError: {
        title: t("Couldn’t load this prompt"),
        text: t("Check your connection and try again."),
        retry: t("Try again"),
    },
} as const);

export const EDITOR_COPY = createEditorCopy(english);
