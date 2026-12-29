"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listeningApi } from "./index";
import { LISTENING_HISTORY_PAGE_SIZE, LISTENING_PAGE_SIZE } from "../constants/listening";

export const listeningQueryKeys = {
    recordings: (page: number, part?: number) => ["listening", "recordings", page, part ?? null] as const,
    recording: (versionId: string) => ["listening", "recording", versionId] as const,
    attempt: (attemptId: string) => ["listening", "attempt", attemptId] as const,
    result: (attemptId: string) => ["listening", "result", attemptId] as const,
    review: (attemptId: string) => ["listening", "review", attemptId] as const,
    history: (page: number) => ["listening", "history", page] as const,
};

export function useListeningRecordingsQuery(page: number, part?: number) {
    return useQuery({
        queryKey: listeningQueryKeys.recordings(page, part),
        queryFn: () => listeningApi.listRecordings(page, part),
    });
}

export function useListeningRecordingQuery(versionId: string) {
    return useQuery({
        queryKey: listeningQueryKeys.recording(versionId),
        queryFn: () => listeningApi.getRecording(versionId),
        enabled: Boolean(versionId),
    });
}

export function useListeningAttemptQuery(attemptId: string) {
    return useQuery({
        queryKey: listeningQueryKeys.attempt(attemptId),
        queryFn: () => listeningApi.getAttempt(attemptId),
        enabled: Boolean(attemptId),
        refetchOnWindowFocus: true,
    });
}

export function useListeningAudioReadinessQuery(attemptId: string) {
    return useQuery({
        queryKey: ["listening", "audio-readiness", attemptId] as const,
        queryFn: () => listeningApi.checkAudio(attemptId),
        enabled: Boolean(attemptId),
        retry: false,
    });
}

export function useListeningResultQuery(attemptId: string) {
    return useQuery({
        queryKey: listeningQueryKeys.result(attemptId),
        queryFn: () => listeningApi.getResult(attemptId),
        enabled: Boolean(attemptId),
        staleTime: Infinity,
    });
}

export function useListeningReviewQuery(attemptId: string) {
    return useQuery({
        queryKey: listeningQueryKeys.review(attemptId),
        queryFn: () => listeningApi.getReview(attemptId),
        enabled: Boolean(attemptId),
        staleTime: Infinity,
    });
}

export function useListeningHistoryQuery(page: number) {
    return useQuery({
        queryKey: listeningQueryKeys.history(page),
        queryFn: () => listeningApi.listAttempts(page, LISTENING_HISTORY_PAGE_SIZE),
    });
}

export function usePrepareListeningAttemptMutation() {
    const client = useQueryClient();
    return useMutation({
        mutationFn: (recordingVersionId: string) => listeningApi.prepareAttempt(recordingVersionId),
        onSuccess: () => client.invalidateQueries({ queryKey: ["listening", "history"] }),
    });
}

export function useStartListeningAttemptMutation(attemptId: string) {
    const client = useQueryClient();
    return useMutation({
        mutationFn: () => listeningApi.startAttempt(attemptId),
        onSuccess: () => client.invalidateQueries({ queryKey: listeningQueryKeys.attempt(attemptId) }),
    });
}

export function useSubmitListeningAttemptMutation(attemptId: string) {
    const client = useQueryClient();
    return useMutation({
        mutationFn: () => listeningApi.submitAttempt(attemptId),
        onSuccess: (result) => {
            client.setQueryData(listeningQueryKeys.result(attemptId), result);
            void client.invalidateQueries({ queryKey: ["listening", "history"] });
        },
    });
}

export { LISTENING_PAGE_SIZE };
