import { api } from "@/lib/axios";
import { env } from "@/config/env";
import { LISTENING_API_PREFIX, LISTENING_MOCK_AUDIO_URL, LISTENING_PAGE_SIZE } from "../constants/listening";
import type {
    ListeningAttempt,
    ListeningHistoryItem,
    ListeningPage,
    ListeningQuestion,
    ListeningRecording,
    ListeningRecordingSummary,
    ListeningResult,
    ListeningReview,
    ListeningReviewQuestion,
    ListeningTranscriptSegment,
} from "../types";

const pendingAnswerWrites = new Map<string, Promise<void>>();

type ListeningAttemptStateResponse = {
    attemptId: string;
    recordingVersionId: string;
    status: ListeningAttempt["status"];
    preparedAt: string;
    startedAt: string | null;
    deadlineAt: string | null;
    serverNow: string;
    remainingMs: number | null;
    playbackPositionMs: number;
    isExpired: boolean;
    recording: ListeningRecording;
    answers: ListeningAttempt["answers"];
};

type ListeningReviewResponse = {
    result: Pick<ListeningResult, "attemptId" | "rawScore" | "totalQuestions" | "correctCount" | "incorrectCount" | "unansweredCount">;
    recordingId: string;
    recordingVersionId?: string;
    version: number;
    title: string;
    part: number;
    context: string | null;
    durationMs: number;
    transcript: ListeningTranscriptSegment[];
    questions: Array<{
        question: ListeningQuestion;
        outcome: ListeningReviewQuestion["outcome"];
        selectedOptionId: string | null;
        text: string | null;
        correctOptionId: string | null;
        acceptedAnswers: string[];
        canonicalAnswer: string | null;
        explanation: string;
        evidence: { startMs: number; endMs: number };
        transcriptSegmentIds: string[];
    }>;
};

function normalizeAttempt(response: ListeningAttemptStateResponse): ListeningAttempt {
    const { recording } = response;
    return {
        attemptId: response.attemptId,
        recordingId: recording.recordingId,
        recordingVersionId: response.recordingVersionId,
        coverImageId: recording.coverImageId,
        coverImageUrl: recording.coverImageUrl,
        title: recording.title,
        part: recording.part,
        context: recording.context,
        durationMs: recording.durationMs,
        status: response.status,
        preparedAt: response.preparedAt,
        startedAt: response.startedAt,
        deadlineAt: response.deadlineAt,
        serverNow: response.serverNow,
        remainingMs: response.remainingMs,
        playbackPositionMs: response.playbackPositionMs,
        isExpired: response.isExpired,
        questions: recording.questions,
        answers: response.answers,
    };
}

function normalizeReview(response: ListeningReviewResponse): ListeningReview {
    return {
        attemptId: response.result.attemptId,
        recordingVersionId: response.recordingVersionId,
        recordingId: response.recordingId,
        version: response.version,
        recordingTitle: response.title,
        part: response.part,
        context: response.context,
        durationMs: response.durationMs,
        rawScore: response.result.rawScore,
        totalQuestions: response.result.totalQuestions,
        correctCount: response.result.correctCount,
        incorrectCount: response.result.incorrectCount,
        unansweredCount: response.result.unansweredCount,
        transcript: response.transcript,
        questions: response.questions.map(({ question, evidence, transcriptSegmentIds, text, ...review }) => ({
            ...question,
            ...review,
            submittedText: text,
            evidence: { ...evidence, transcriptSegmentIds },
        })),
    };
}

export const realListeningApi = {
    async listRecordings(page: number, part?: number) {
        const { data } = await api.get<ListeningPage<ListeningRecordingSummary>>(
            `${LISTENING_API_PREFIX}/recordings`,
            { params: { page, pageSize: LISTENING_PAGE_SIZE, part } },
        );
        return data;
    },
    async getRecording(versionId: string) {
        const { data } = await api.get<ListeningRecording>(
            `${LISTENING_API_PREFIX}/recordings/${encodeURIComponent(versionId)}`,
        );
        return data;
    },
    async prepareAttempt(recordingVersionId: string) {
        const { data } = await api.post<ListeningAttemptStateResponse>(
            `${LISTENING_API_PREFIX}/attempts`,
            { recordingVersionId },
        );
        return { attemptId: data.attemptId };
    },
    async getAttempt(attemptId: string) {
        const { data } = await api.get<ListeningAttemptStateResponse>(
            `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}`,
        );
        return normalizeAttempt(data);
    },
    async checkAudio(attemptId: string) {
        const response = await api.head(
            `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/audio`,
        );
        return {
            contentType: response.headers["content-type"] as string | undefined,
            contentLength: Number(response.headers["content-length"] ?? 0),
        };
    },
    async startAttempt(attemptId: string) {
        await api.post<ListeningAttemptStateResponse>(`${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/start`, {});
    },
    async updateAnswer(
        attemptId: string,
        answerSlotId: string,
        answer: { selectedOptionId: string | null; text: string | null },
    ) {
        const key = `${attemptId}:${answerSlotId}`;
        const previous = pendingAnswerWrites.get(key) ?? Promise.resolve();
        const pending = previous.catch(() => undefined).then(async () => {
            await api.put<ListeningAttemptStateResponse>(
                `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/answers/${encodeURIComponent(answerSlotId)}`,
                answer,
            );
        });
        pendingAnswerWrites.set(key, pending);
        try {
            await pending;
        } finally {
            if (pendingAnswerWrites.get(key) === pending) pendingAnswerWrites.delete(key);
        }
    },
    async waitForAnswerWrites(attemptId: string) {
        const prefix = `${attemptId}:`;
        await Promise.all([...pendingAnswerWrites.entries()]
            .filter(([key]) => key.startsWith(prefix))
            .map(([, pending]) => pending));
    },
    async submitAttempt(attemptId: string) {
        const { data } = await api.post<ListeningResult>(
            `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/submit`,
            {},
        );
        return data;
    },
    async getResult(attemptId: string) {
        const { data } = await api.get<ListeningResult>(
            `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/result`,
        );
        return data;
    },
    async getReview(attemptId: string) {
        const { data } = await api.get<ListeningReviewResponse>(
            `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/review`,
        );
        return normalizeReview(data);
    },
    async listAttempts(page: number, pageSize: number) {
        const { data } = await api.get<ListeningPage<ListeningHistoryItem>>(
            `${LISTENING_API_PREFIX}/attempts`,
            { params: { page, pageSize } },
        );
        return data;
    },
};

export function listeningAudioUrl(attemptId: string) {
    if (env.useMockApi) return LISTENING_MOCK_AUDIO_URL;
    const path = `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/audio`;
    if (!env.apiUrl) return path;
    try {
        return new URL(path, env.apiUrl).toString();
    } catch {
        return path;
    }
}

export function listeningPhotoUrl(versionId: string) {
    const path = `${LISTENING_API_PREFIX}/recordings/${encodeURIComponent(versionId)}/photo`;
    if (!env.apiUrl) return path;
    try {
        return new URL(path, env.apiUrl).toString();
    } catch {
        return path;
    }
}
