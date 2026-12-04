import { api } from "@/lib/axios";
import { SUBMIT_TIMEOUT_MS, WRITING_API_PREFIX } from "../constants/writing";
import type {
    CreateSubmissionResponse,
    PromptSummary,
    SubmissionDetail,
    SubmissionResult,
    SubmissionStatusResponse,
    SubmissionsPage,
    WritingApi,
} from "../types";

const P = WRITING_API_PREFIX;
const enc = encodeURIComponent;

export const writingApi: WritingApi = {
    async listPrompts() {
        const { data } = await api.get<{ items: PromptSummary[] }>(`${P}/prompts`);
        return data;
    },
    async listSubmissions(params) {
        const { data } = await api.get<SubmissionsPage>(`${P}/submissions`, { params });
        return data;
    },
    async createSubmission({ promptId, essayText, idempotencyKey }) {
        const { data } = await api.post<CreateSubmissionResponse>(
            `${P}/submissions`,
            { promptId, essayText },
            {
                timeout: SUBMIT_TIMEOUT_MS,
                headers: { "Idempotency-Key": idempotencyKey, "X-Requested-With": "bandup" },
            },
        );
        return data;
    },
    async getSubmission(id) {
        const { data } = await api.get<SubmissionStatusResponse>(`${P}/submissions/${enc(id)}`);
        return data;
    },
    async getSubmissionDetail(id) {
        const { data } = await api.get<SubmissionDetail>(`${P}/submissions/${enc(id)}/detail`);
        return data;
    },
    async getSubmissionResult(id) {
        const { data } = await api.get<SubmissionResult>(`${P}/submissions/${enc(id)}/result`);
        return data;
    },
};