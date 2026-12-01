"use client";

import { useQuery } from "@tanstack/react-query";
import { POLL_INTERVAL_MS, SUBMISSIONS_PAGE_SIZE } from "../constants/writing";
import { toViewStatus } from "../lib/submission-status";
import { writingApi } from "./index";

export const queryKeys = {
    prompts: ["writing", "prompts"] as const,
    submissions: (page: number) => ["writing", "submissions", page] as const,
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