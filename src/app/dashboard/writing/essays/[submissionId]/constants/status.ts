const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const STATUS_COPY = {
    metadata: "My Essays · BandUp",
    title: "My Essays",
    loading: "Loading",
    stepsLabel: "Progress",
    steps: ["Submitted", "Queued", "Reviewing", "Feedback"] as const,
    doneLabel: "done",
    queued: {
        pill: "Queued",
        heading: "Your essay is in the queue",
        body: "Your essay has been received. We’ll begin reviewing it shortly.",
    },
    slow: {
        pill: (elapsed: string) => `Queued · ${elapsed} elapsed`,
        heading: "Taking longer than usual",
        body: "You’ve been in the queue for 3 minutes. It’s safe to leave and return via My Essays. You won’t be charged again.",
    },
    reviewing: {
        pill: "Reviewing",
        heading: "We’re reading your essay",
        body: "Reviewing usually takes under a minute. We’re checking Task Response, Coherence & Cohesion, Lexical Resource and Grammatical Range.",
    },
    creditsRemaining: (n: number) => `${n} ${plural(n, "credit", "credits")} remaining`,
    back: "Back to My Essays",
    creditReturned: {
        pill: "Credit returned",
        heading: "Your credit is back",
        body: "The review couldn’t be completed. 1 credit returned. Your draft is saved, and you can retry with the same text.",
        noticeTitle: "1 credit returned",
        noticeBody: (a: number) =>
            `Balance: ${a} before submission → ${Math.max(0, a - 1)} after submission → ${a} after return.`,
        draft: (title: string, words: number) =>
            `Saved draft: ${title} · ${words} ${plural(words, "word", "words")}`,
        retry: "Retry with the same text",
        edit: "Edit saved draft",
    },
    error: {
        title: "Couldn’t load this essay",
        text: "Check your connection and try again.",
        retry: "Try again",
    },
} as const;

export const SLOW_AFTER_SECONDS = 180;