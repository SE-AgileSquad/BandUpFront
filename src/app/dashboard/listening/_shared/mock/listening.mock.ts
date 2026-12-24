import { ApiError } from "@/types/api";
import { LISTENING_MOCK_AUDIO_URL } from "../constants/listening";
import type {
    ListeningApi,
    ListeningAttempt,
    ListeningHistoryItem,
    ListeningOption,
    ListeningQuestion,
    ListeningRecording,
    ListeningRecordingSummary,
    ListeningResult,
    ListeningReview,
    ListeningReviewQuestion,
    ListeningSavedAnswer,
    ListeningTranscriptSegment,
} from "../types";

const MOCK_DELAY_MS = 180;
const GRACE_PERIOD_MS = 30_000;
const RECORDING_ID = "mock-community-radio";
const RECORDING_VERSION_ID = "mock-community-radio-v1";
const AUDIO_ASSET_ID = "40000000-0000-4000-8000-000000000001";

const segments: ListeningTranscriptSegment[] = [
    { id: "30000000-0000-4000-8000-000000000001", order: 1, text: "Welcome to the Community Radio weekend guide. This week, the town festival opens its gates at nine in the morning.", startMs: 0, endMs: 24_000 },
    { id: "30000000-0000-4000-8000-000000000002", order: 2, text: "The first music performances begin at ten. They will take place in the central square, next to the library.", startMs: 25_000, endMs: 48_000 },
    { id: "30000000-0000-4000-8000-000000000003", order: 3, text: "Day-long parking is available behind the sports hall. The cost is three pounds for the whole day.", startMs: 52_000, endMs: 72_000 },
    { id: "30000000-0000-4000-8000-000000000004", order: 4, text: "Children under twelve can enter the festival without a ticket. Please bring proof of age to the entrance.", startMs: 76_000, endMs: 98_000 },
    { id: "30000000-0000-4000-8000-000000000005", order: 5, text: "To join the guided garden walk, register by Friday. The meeting point is the information desk.", startMs: 102_000, endMs: 122_000 },
    { id: "30000000-0000-4000-8000-000000000006", order: 6, text: "A confirmation will be sent by email. You do not need to print it; show the message on your phone.", startMs: 126_000, endMs: 148_000 },
    { id: "30000000-0000-4000-8000-000000000007", order: 7, text: "The evening concert starts at six thirty. The main stage is beside the river, and doors open fifteen minutes earlier.", startMs: 152_000, endMs: 178_000 },
    { id: "30000000-0000-4000-8000-000000000008", order: 8, text: "For updates during the day, tune in to Community Radio on the local frequency. We hope to see you there.", startMs: 182_000, endMs: 205_000 },
];

const option = (id: number, text: string): ListeningOption => ({
    id: `20000000-0000-4000-8000-${String(id).padStart(12, "0")}`,
    text,
});

const questions: ListeningQuestion[] = [
    { answerSlotId: "10000000-0000-4000-8000-000000000001", number: 1, type: "SingleChoice", prompt: "What time do the festival gates open?", options: [option(1, "9 AM"), option(2, "10 AM"), option(3, "10:30 AM")], wordLimit: null, instruction: "Choose one answer." },
    { answerSlotId: "10000000-0000-4000-8000-000000000002", number: 2, type: "SentenceCompletion", prompt: "The first music performances begin at ___.", options: [], wordLimit: { maxWords: 0, maxNumbers: 1 }, instruction: "Write one number only." },
    { answerSlotId: "10000000-0000-4000-8000-000000000003", number: 3, type: "SingleChoice", prompt: "Where will the first performances take place?", options: [option(4, "At the sports hall"), option(5, "In the central square"), option(6, "Beside the river")], wordLimit: null, instruction: "Choose one answer." },
    { answerSlotId: "10000000-0000-4000-8000-000000000004", number: 4, type: "SentenceCompletion", prompt: "Children under ___ can enter without a ticket.", options: [], wordLimit: { maxWords: 0, maxNumbers: 1 }, instruction: "Write one number only." },
    { answerSlotId: "10000000-0000-4000-8000-000000000005", number: 5, type: "SingleChoice", prompt: "Where is day-long parking available?", options: [option(7, "Behind the sports hall"), option(8, "Near the library"), option(9, "At the information desk")], wordLimit: null, instruction: "Choose one answer." },
    { answerSlotId: "10000000-0000-4000-8000-000000000006", number: 6, type: "SentenceCompletion", prompt: "Visitors should register for the garden walk by ___.", options: [], wordLimit: { maxWords: 1, maxNumbers: 0 }, instruction: "Write one word only." },
    { answerSlotId: "10000000-0000-4000-8000-000000000007", number: 7, type: "SingleChoice", prompt: "What should visitors show at the entrance for a child under twelve?", options: [option(10, "A printed ticket"), option(11, "Proof of age"), option(12, "A confirmation email")], wordLimit: null, instruction: "Choose one answer." },
    { answerSlotId: "10000000-0000-4000-8000-000000000008", number: 8, type: "SentenceCompletion", prompt: "The garden walk confirmation will be sent by ___.", options: [], wordLimit: { maxWords: 1, maxNumbers: 0 }, instruction: "Write one word only." },
    { answerSlotId: "10000000-0000-4000-8000-000000000009", number: 9, type: "SingleChoice", prompt: "When does the evening concert start?", options: [option(13, "6:15 PM"), option(14, "6:30 PM"), option(15, "7 PM")], wordLimit: null, instruction: "Choose one answer." },
    { answerSlotId: "10000000-0000-4000-8000-000000000010", number: 10, type: "SentenceCompletion", prompt: "The concert's main stage is beside the ___.", options: [], wordLimit: { maxWords: 1, maxNumbers: 0 }, instruction: "Write one word only." },
];

const correctOptionIds: Record<string, string> = {
    [questions[0].answerSlotId]: questions[0].type === "SingleChoice" ? questions[0].options[0].id : "",
    [questions[2].answerSlotId]: questions[2].type === "SingleChoice" ? questions[2].options[1].id : "",
    [questions[4].answerSlotId]: questions[4].type === "SingleChoice" ? questions[4].options[0].id : "",
    [questions[6].answerSlotId]: questions[6].type === "SingleChoice" ? questions[6].options[1].id : "",
    [questions[8].answerSlotId]: questions[8].type === "SingleChoice" ? questions[8].options[1].id : "",
};

const acceptedAnswers: Record<string, string[]> = {
    [questions[1].answerSlotId]: ["10 AM"],
    [questions[3].answerSlotId]: ["12"],
    [questions[5].answerSlotId]: ["Friday"],
    [questions[7].answerSlotId]: ["email"],
    [questions[9].answerSlotId]: ["river"],
};

const explanations: Record<string, string> = {
    [questions[0].answerSlotId]: "The gates open at nine. The performances begin later, at ten.",
    [questions[1].answerSlotId]: "The first music performances begin at ten.",
    [questions[2].answerSlotId]: "The performances take place in the central square.",
    [questions[3].answerSlotId]: "Children under twelve can enter without a ticket.",
    [questions[4].answerSlotId]: "Day-long parking is behind the sports hall.",
    [questions[5].answerSlotId]: "Registration closes on Friday.",
    [questions[6].answerSlotId]: "Visitors should bring proof of age to the entrance.",
    [questions[7].answerSlotId]: "The confirmation is sent by email.",
    [questions[8].answerSlotId]: "The evening concert starts at six thirty.",
    [questions[9].answerSlotId]: "The main stage is beside the river.",
};

const evidenceSegments: Record<string, string[]> = {
    [questions[0].answerSlotId]: [segments[0].id],
    [questions[1].answerSlotId]: [segments[1].id],
    [questions[2].answerSlotId]: [segments[1].id],
    [questions[3].answerSlotId]: [segments[3].id],
    [questions[4].answerSlotId]: [segments[2].id],
    [questions[5].answerSlotId]: [segments[4].id],
    [questions[6].answerSlotId]: [segments[3].id],
    [questions[7].answerSlotId]: [segments[5].id],
    [questions[8].answerSlotId]: [segments[6].id],
    [questions[9].answerSlotId]: [segments[6].id],
};

const evidenceTimes: Record<string, { startMs: number; endMs: number }> = {
    [questions[0].answerSlotId]: { startMs: 0, endMs: 24_000 },
    [questions[1].answerSlotId]: { startMs: 25_000, endMs: 48_000 },
    [questions[2].answerSlotId]: { startMs: 25_000, endMs: 48_000 },
    [questions[3].answerSlotId]: { startMs: 76_000, endMs: 98_000 },
    [questions[4].answerSlotId]: { startMs: 52_000, endMs: 72_000 },
    [questions[5].answerSlotId]: { startMs: 102_000, endMs: 122_000 },
    [questions[6].answerSlotId]: { startMs: 76_000, endMs: 98_000 },
    [questions[7].answerSlotId]: { startMs: 126_000, endMs: 148_000 },
    [questions[8].answerSlotId]: { startMs: 152_000, endMs: 178_000 },
    [questions[9].answerSlotId]: { startMs: 152_000, endMs: 178_000 },
};

const recording: ListeningRecording = {
    recordingId: RECORDING_ID,
    recordingVersionId: RECORDING_VERSION_ID,
    version: 1,
    title: "Community radio announcement",
    part: 1,
    context: "You will hear a community radio presenter giving information about a local weekend festival.",
    coverImageId: null,
    coverImageUrl: "/images/listening/community-radio-cover.svg",
    status: "Published",
    publishedAt: "2026-01-01T12:00:00Z",
    durationMs: 240_000,
    questionCount: 10,
    audio: {
        audioAssetId: AUDIO_ASSET_ID,
        contentType: "audio/mpeg",
        sizeBytes: 4_200_000,
        durationMs: 240_000,
        status: "Ready",
    },
    questions,
};

type MockAttempt = {
    attemptId: string;
    status: ListeningAttempt["status"];
    startedAt: string | null;
    deadlineAt: string | null;
    createdAt: number;
    answers: Record<string, ListeningSavedAnswer>;
    result: ListeningResult | null;
};

const attempts = new Map<string, MockAttempt>();
let attemptSequence = 0;
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, MOCK_DELAY_MS));

function newAttemptId() {
    attemptSequence += 1;
    return `mock-listening-${Date.now().toString(36)}-${attemptSequence}`;
}

function summary(): ListeningRecordingSummary {
    const { recordingId, recordingVersionId, title, part, coverImageId, coverImageUrl, durationMs, questionCount } = {
        ...recording,
        questionCount: recording.questions.length,
    };
    return { recordingId, recordingVersionId, title, part, coverImageId, coverImageUrl, durationMs, questionCount };
}

function page<T>(items: T[], currentPage: number, pageSize: number) {
    const start = (currentPage - 1) * pageSize;
    return {
        items: items.slice(start, start + pageSize),
        page: currentPage,
        pageSize,
        totalCount: items.length,
    };
}

function requireAttempt(attemptId: string) {
    const attempt = attempts.get(attemptId);
    if (!attempt) throw new ApiError("Listening attempt not found", 404);
    return attempt;
}

function normalized(value: string) {
    return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");
}

function isWithinWordLimit(value: string, limit: { maxWords: number; maxNumbers: number }) {
    const words = value.trim().split(/\s+/).filter(Boolean);
    const numeric = /^\d+(?:[.,:/-]\d+)*$/;
    const numbers = words.filter((token) => numeric.test(token)).length;
    const otherWords = words.length - numbers;
    return otherWords <= limit.maxWords && numbers <= limit.maxNumbers;
}

function questionOutcome(question: ListeningQuestion, answer: ListeningSavedAnswer | undefined) {
    if (!answer || (!answer.selectedOptionId && !answer.text?.trim())) return "Unanswered" as const;
    if (question.type === "SingleChoice") {
        return answer.selectedOptionId === correctOptionIds[question.answerSlotId] ? "Correct" as const : "Incorrect" as const;
    }
    const accepted = acceptedAnswers[question.answerSlotId] ?? [];
    const matches = accepted.some((value) => normalized(value) === normalized(answer.text ?? ""));
    return matches && isWithinWordLimit(answer.text ?? "", question.wordLimit) ? "Correct" as const : "Incorrect" as const;
}

function finalize(attempt: MockAttempt, reason: "Manual" | "Deadline") {
    if (attempt.result) return attempt.result;
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let choiceCorrect = 0;
    let completionCorrect = 0;
    let choiceTotal = 0;
    let completionTotal = 0;
    for (const question of questions) {
        const outcome = questionOutcome(question, attempt.answers[question.answerSlotId]);
        if (outcome === "Correct") correctCount += 1;
        if (outcome === "Incorrect") incorrectCount += 1;
        if (outcome === "Unanswered") unansweredCount += 1;
        if (question.type === "SingleChoice") {
            choiceTotal += 1;
            if (outcome === "Correct") choiceCorrect += 1;
        } else {
            completionTotal += 1;
            if (outcome === "Correct") completionCorrect += 1;
        }
    }
    attempt.status = "Submitted";
    attempt.result = {
        attemptId: attempt.attemptId,
        recordingVersionId: RECORDING_VERSION_ID,
        status: "Submitted",
        rawScore: correctCount,
        totalQuestions: questions.length,
        correctCount,
        incorrectCount,
        unansweredCount,
        submittedAt: new Date().toISOString(),
        submissionReason: reason,
        questionTypeBreakdown: {
            singleChoice: { correctCount: choiceCorrect, totalQuestions: choiceTotal },
            sentenceCompletion: { correctCount: completionCorrect, totalQuestions: completionTotal },
        },
    };
    return attempt.result;
}

function toAttempt(attempt: MockAttempt): ListeningAttempt {
    return {
        attemptId: attempt.attemptId,
        recordingId: RECORDING_ID,
        recordingVersionId: RECORDING_VERSION_ID,
        coverImageId: recording.coverImageId,
        coverImageUrl: recording.coverImageUrl,
        title: recording.title,
        part: recording.part,
        context: recording.context,
        durationMs: recording.durationMs,
        status: attempt.status,
        startedAt: attempt.startedAt,
        deadlineAt: attempt.deadlineAt,
        serverNow: new Date().toISOString(),
        questions: recording.questions,
        answers: Object.values(attempt.answers),
    };
}

function toHistory(attempt: MockAttempt): ListeningHistoryItem {
    const isExpired = attempt.status === "InProgress" && attempt.deadlineAt !== null && Date.parse(attempt.deadlineAt) <= Date.now();
    return {
        attemptId: attempt.attemptId,
        recordingId: RECORDING_ID,
        recordingVersionId: RECORDING_VERSION_ID,
        title: recording.title,
        part: recording.part,
        status: attempt.status,
        isExpired,
        answeredCount: Object.values(attempt.answers).filter((answer) => Boolean(answer.selectedOptionId || answer.text?.trim())).length,
        rawScore: attempt.result?.rawScore ?? null,
        totalQuestions: questions.length,
        startedAt: attempt.startedAt,
        submittedAt: attempt.result?.submittedAt ?? null,
    };
}

function toReview(attempt: MockAttempt): ListeningReview {
    const result = finalize(attempt, "Manual");
    const reviewQuestions = questions.map((question): ListeningReviewQuestion => {
        const answer = attempt.answers[question.answerSlotId];
        const common = {
            selectedOptionId: answer?.selectedOptionId ?? null,
            submittedText: answer?.text ?? null,
            correctOptionId: correctOptionIds[question.answerSlotId] ?? null,
            acceptedAnswers: acceptedAnswers[question.answerSlotId] ?? [],
            outcome: questionOutcome(question, answer),
            explanation: explanations[question.answerSlotId],
            evidence: { ...evidenceTimes[question.answerSlotId], transcriptSegmentIds: evidenceSegments[question.answerSlotId] },
        };
        return { ...question, ...common } as ListeningReviewQuestion;
    });
    return {
        attemptId: attempt.attemptId,
        recordingVersionId: RECORDING_VERSION_ID,
        recordingTitle: recording.title,
        part: recording.part,
        durationMs: recording.durationMs,
        rawScore: result.rawScore,
        totalQuestions: result.totalQuestions,
        correctCount: result.correctCount,
        incorrectCount: result.incorrectCount,
        unansweredCount: result.unansweredCount,
        transcript: segments,
        questions: reviewQuestions,
    };
}

export const listeningMockApi: ListeningApi = {
    async listRecordings(currentPage, part) {
        await wait();
        const items = part === undefined || part === recording.part ? [summary()] : [];
        return page(items, currentPage, 12);
    },
    async getRecording(versionId) {
        await wait();
        if (versionId !== RECORDING_VERSION_ID) throw new ApiError("Listening recording not found", 404);
        return recording;
    },
    async prepareAttempt(recordingVersionId) {
        await wait();
        if (recordingVersionId !== RECORDING_VERSION_ID) throw new ApiError("Listening recording not found", 404);
        const existing = [...attempts.values()].find((item) => item.status === "Ready" || item.status === "InProgress");
        if (existing?.status === "InProgress" && existing.deadlineAt && Date.parse(existing.deadlineAt) <= Date.now()) {
            finalize(existing, "Deadline");
        } else if (existing) {
            return { attemptId: existing.attemptId };
        }
        const attempt: MockAttempt = {
            attemptId: newAttemptId(),
            status: "Ready",
            startedAt: null,
            deadlineAt: null,
            createdAt: Date.now(),
            answers: {},
            result: null,
        };
        attempts.set(attempt.attemptId, attempt);
        return { attemptId: attempt.attemptId };
    },
    async getAttempt(attemptId) {
        await wait();
        const attempt = requireAttempt(attemptId);
        if (attempt.status === "InProgress" && attempt.deadlineAt && Date.parse(attempt.deadlineAt) <= Date.now()) finalize(attempt, "Deadline");
        return toAttempt(attempt);
    },
    async checkAudio(attemptId) {
        await wait();
        requireAttempt(attemptId);
        const response = await fetch(LISTENING_MOCK_AUDIO_URL, { method: "HEAD", cache: "no-store" });
        if (!response.ok) throw new ApiError("Mock Listening audio not found", response.status);
        return {
            contentType: response.headers.get("content-type") ?? undefined,
            contentLength: Number(response.headers.get("content-length") ?? 0),
        };
    },
    async startAttempt(attemptId) {
        await wait();
        const attempt = requireAttempt(attemptId);
        if (attempt.status === "InProgress") return;
        if (attempt.status !== "Ready") throw new ApiError("Attempt is closed", 409);
        const now = Date.now();
        attempt.status = "InProgress";
        attempt.startedAt = new Date(now).toISOString();
        attempt.deadlineAt = new Date(now + recording.durationMs + GRACE_PERIOD_MS).toISOString();
    },
    async updateAnswer(attemptId, answerSlotId, answer) {
        await wait();
        const attempt = requireAttempt(attemptId);
        if (attempt.status !== "InProgress") throw new ApiError("Attempt is not open", 409);
        if (attempt.deadlineAt && Date.parse(attempt.deadlineAt) <= Date.now()) throw new ApiError("Attempt has expired", 409);
        const question = questions.find((item) => item.answerSlotId === answerSlotId);
        if (!question) throw new ApiError("Answer slot not found", 400);
        if (answer.selectedOptionId === null && answer.text === null) {
            delete attempt.answers[answerSlotId];
            return;
        }
        if (question.type === "SingleChoice") {
            if (!answer.selectedOptionId || answer.text !== null || !question.options.some((item) => item.id === answer.selectedOptionId)) {
                throw new ApiError("Invalid answer for this question", 400);
            }
        } else if (answer.selectedOptionId !== null || typeof answer.text !== "string") {
            throw new ApiError("Invalid answer for this question", 400);
        }
        attempt.answers[answerSlotId] = { answerSlotId, ...answer };
    },
    async waitForAnswerWrites() {},
    async submitAttempt(attemptId) {
        await wait();
        const attempt = requireAttempt(attemptId);
        if (attempt.result) return attempt.result;
        const expired = attempt.deadlineAt !== null && Date.parse(attempt.deadlineAt) <= Date.now();
        return finalize(attempt, expired ? "Deadline" : "Manual");
    },
    async getResult(attemptId) {
        await wait();
        const attempt = requireAttempt(attemptId);
        if (attempt.status === "InProgress" && attempt.deadlineAt && Date.parse(attempt.deadlineAt) <= Date.now()) finalize(attempt, "Deadline");
        if (!attempt.result) throw new ApiError("Listening result not found", 404);
        return attempt.result;
    },
    async getReview(attemptId) {
        await wait();
        const attempt = requireAttempt(attemptId);
        if (attempt.status === "InProgress" && attempt.deadlineAt && Date.parse(attempt.deadlineAt) <= Date.now()) finalize(attempt, "Deadline");
        if (!attempt.result) throw new ApiError("Listening review is available after submission", 409);
        return toReview(attempt);
    },
    async listAttempts(currentPage, pageSize) {
        await wait();
        const items = [...attempts.values()]
            .sort((first, second) => second.createdAt - first.createdAt)
            .map(toHistory);
        return page(items, currentPage, pageSize);
    },
};
