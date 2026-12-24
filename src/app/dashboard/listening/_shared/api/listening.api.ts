import { api } from "@/lib/axios";
import { env } from "@/config/env";
import { LISTENING_API_PREFIX, LISTENING_MOCK_AUDIO_URL, LISTENING_PAGE_SIZE } from "../constants/listening";
import type {
    ListeningAttempt,
    ListeningHistoryItem,
    ListeningPage,
    ListeningRecording,
    ListeningRecordingSummary,
    ListeningResult,
    ListeningReview,
} from "../types";

const pendingAnswerWrites = new Map<string, Promise<void>>();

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
        const { data } = await api.post<{ attemptId: string }>(
            `${LISTENING_API_PREFIX}/attempts`,
            { recordingVersionId },
        );
        return data;
    },
    async getAttempt(attemptId: string) {
        const { data } = await api.get<ListeningAttempt>(
            `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}`,
        );
        return data;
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
        await api.post(`${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/start`, {});
    },
    async updateAnswer(
        attemptId: string,
        answerSlotId: string,
        answer: { selectedOptionId: string | null; text: string | null },
    ) {
        const key = `${attemptId}:${answerSlotId}`;
        const previous = pendingAnswerWrites.get(key) ?? Promise.resolve();
        const pending = previous.catch(() => undefined).then(async () => {
            await api.put(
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
        const { data } = await api.get<ListeningReview>(
            `${LISTENING_API_PREFIX}/attempts/${encodeURIComponent(attemptId)}/review`,
        );
        return data;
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
