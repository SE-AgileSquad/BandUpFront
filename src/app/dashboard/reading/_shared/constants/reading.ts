import { english, type Translate } from "@/i18n/format";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import type { TfngValue } from "../types";

export const READING_API_PREFIX = "/api/reading";
export const SUBMIT_TIMEOUT_MS = 10_000;

const enc = encodeURIComponent;

export const READING_PATHS = {
    LIST: DASHBOARD_ROUTES.READING,
    test: (passageId: string) => `${DASHBOARD_ROUTES.READING}/${enc(passageId)}/test`,
    result: (passageId: string, attemptId: string) =>
        `${DASHBOARD_ROUTES.READING}/${enc(passageId)}/result/${enc(attemptId)}`,
    review: (passageId: string, attemptId: string) =>
        `${DASHBOARD_ROUTES.READING}/${enc(passageId)}/review/${enc(attemptId)}`,
};

export const TFNG_OPTIONS: { value: TfngValue; label: string }[] = [
    { value: "TRUE", label: "True" },
    { value: "FALSE", label: "False" },
    { value: "NOT GIVEN", label: "Not Given" },
];

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const createSharedCopy = (t: Translate) => ({
    chipSaved: t("Answers saved to your attempt"),
    submitting: {
        manualTitle: t("Submitting your test…"),
        manualText:
            t("Your answers are locked while we submit. Please wait; don’t submit again."),
        timeupTitle: t("Time’s up"),
        timeupText: (unanswered: number) =>
            t("The timer reached 00:00. Your saved answers are being scored automatically.{0}", unanswered > 0
                ? t(" {0} unanswered {1} will be marked wrong.", unanswered, plural(unanswered, "question", "questions"))
                : ""),
        saving: t("Getting your result…"),
        progressLabel: t("Submitting"),
        button: t("Submitting…"),
    },
    failed: {
        title: t("Your test couldn’t be submitted"),
        text: (answered: number) =>
            t("{0} Retry safely, or return to your test.", answered > 0
                ? t("Your {0} {1} saved to the attempt.", answered, plural(answered, t("answer is"), t("answers are")))
                : t("Your progress is saved to the attempt.")),
        retry: t("Retry submission"),
        backToTest: t("Back to test"),
        backToList: t("Back to reading tests"),
    },
} as const);

export const SHARED_COPY = createSharedCopy(english);
