import { api } from "@/lib/axios";
import { WRITING_API_PREFIX } from "../constants/writing";
import type { PromptSummary, SubmissionsPage, WritingApi } from "../types";

const P = WRITING_API_PREFIX;

export const writingApi: WritingApi = {
    async listPrompts() {
        const { data } = await api.get<{ items: PromptSummary[] }>(`${P}/prompts`);
        return data;
    },
    async listSubmissions(params) {
        const { data } = await api.get<SubmissionsPage>(`${P}/submissions`, { params });
        return data;
    },
};