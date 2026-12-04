"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
    POLL_INTERVAL_MS,
    STATUS_POLL_MS,
    SUBMISSIONS_PAGE_SIZE,
} from "../constants/writing";
import { toStage, toViewStatus } from "../lib/submission-status";
import type { CreateSubmissionPayload } from "../types";
import { writingApi } from "./index";

export const queryKeys = {
    prompts: ["writing", "prompts"] as const,
    submissions: (page: number) => ["writing", "submissions", page] as const,
    submission: (id: string) => ["writing", "submission", id] as const,
    detail: (id: string) => ["writing", "detail", id] as const,
    result: (id: string) => ["writing", "result", id] as const,
};

export function usePromptsQuery() {
    return useQuery({
        queryKey: queryKeys.prompts,
        queryFn: () => writingApi.listPrompts(),
        select: (data) => data.items,
    });
}

export function useSubmissionsQuery() {
    return useQuery({
        queryKey: queryKeys.submissions(1),
        queryFn: () =>
            writingApi.listSubmissions({ page: 1, pageSize: SUBMISSIONS_PAGE_SIZE }),
        select: (data) => data.items,
        refetchOnMount: "always",
        refetchInterval: (query) =>
            query.state.data?.items.some((item) => toViewStatus(item.status) === "reviewing")
                ? POLL_INTERVAL_MS
                : false,
    });
}

export function useSubmitEssayMutation() {
    return useMutation({
        mutationKey: ["writing", "submit"],
        retry: 0,
        mutationFn: (payload: CreateSubmissionPayload) => writingApi.createSubmission(payload),
    });
}

export function useSubmissionQuery(id: string, enabled = true) {
    return useQuery({
        queryKey: queryKeys.submission(id),
        queryFn: () => writingApi.getSubmission(id),
        enabled,
        staleTime: 0,
        refetchInterval: (query) => {
            const data = query.state.data;
            if (!data) return STATUS_POLL_MS;
            const stage = toStage(data.status);
            return stage === "ready" || stage === "failed" ? false : STATUS_POLL_MS;
        },
    });
}

export function useSubmissionDetailQuery(id: string, enabled = true) {
    return useQuery({
        queryKey: queryKeys.detail(id),
        queryFn: () => writingApi.getSubmissionDetail(id),
        enabled,
        staleTime: Infinity,
    });
}

export function useResultQuery(id: string, enabled = true) {
    return useQuery({
        queryKey: queryKeys.result(id),
        queryFn: () => writingApi.getSubmissionResult(id),
        enabled,
        staleTime: Infinity,
    });
}