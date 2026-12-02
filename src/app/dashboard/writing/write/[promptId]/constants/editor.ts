export type EditorPhase =
    | "editing"
    | "confirming"
    | "submitting"
    | "sessionExpired"
    | "uncertain";

export const EDITOR_LIMITS = { minWords: 100, maxWords: 350, autosaveMs: 600 } as const;

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
const words = (n: number) => `${n} ${plural(n, "word", "words")}`;

export const EDITOR_COPY = {
    metadata: "Write essay · BandUp",
    title: "Writing · Task 2",
    pill: "Task 2 · Opinion essay",
    textareaLabel: "Your essay",
    placeholder: "Start writing your essay…",
    counter: {
        ok: (n: number) =>
            `${words(n)} · Minimum ${EDITOR_LIMITS.minWords} · Maximum ${EDITOR_LIMITS.maxWords}`,
        under: (n: number) => {
            const missing = EDITOR_LIMITS.minWords - n;
            return `${words(n)} · Minimum ${EDITOR_LIMITS.minWords}. Add at least ${missing} more ${plural(missing, "word", "words")}.`;
        },
        over: (n: number) => {
            const extra = n - EDITOR_LIMITS.maxWords;
            return `${words(n)} · Maximum ${EDITOR_LIMITS.maxWords}. Remove at least ${extra} ${plural(extra, "word", "words")}.`;
        },
    },
    submit: "Submit for feedback · 1 credit",
    submitting: "Submitting… · 1 credit",
    progressLabel: "Submitting",
    submittingHelper:
        "Sending once. Your text is locked to prevent duplicate submissions or a second charge.",
    aside: {
        imageAlt: "BandUp mascot ready to help",
        title: "Before you submit",
        body: "Feedback is estimated across 4 criteria, not an official IELTS score. Each review uses 1 credit. Your credit is returned if the review fails.",
        credits: (n: number) => `${n} ${plural(n, "credit", "credits")}`,
        unavailable: "Credits unavailable",
        caption: "Draft saved on this device",
    },
    noCredits: {
        title: "You’re out of Writing credits",
        body: "Submission is disabled. An admin can add more credits to your account. Your draft is saved.",
    },
    confirm: {
        title: "Submit for Writing feedback?",
        body: (from: number) =>
            `This uses 1 credit: your balance changes from ${from} to ${Math.max(0, from - 1)}. Feedback is an estimate, not an official IELTS result. If the review fails, 1 credit will be returned.`,
        pill: (n: number) => `${words(n)} · Ready to review`,
        submit: "Submit · use 1 credit",
        back: "Keep editing",
    },
    expired: {
        title: "Your draft is safe",
        body: "Your session expired. Your essay is kept locally on this device. Sign in again and return to this same Writing draft without losing your text.",
        emphasis: "No credit has been used.",
        action: "Sign in and return to draft",
    },
    uncertain: {
        title: "My Essays",
        pill: "Needs checking",
        heading: "Let’s check your submission",
        body: "We couldn't confirm your submission. Check My Essays first.",
        noticeTitle: "Check My Essays first",
        noticeBody:
            "Don’t submit again until you’ve checked for an existing essay. If it’s listed, open its status instead.",
    },
    promptError: {
        title: "Couldn’t load this prompt",
        text: "Check your connection and try again.",
        retry: "Try again",
    },
} as const;