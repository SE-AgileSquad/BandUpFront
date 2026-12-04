import { mockCredits } from "@/lib/api/credits.mock";
import { ApiError } from "@/types/api";
import type {
    CreateSubmissionResponse,
    CriterionFeedback,
    CriterionKey,
    PromptSummary,
    SubmissionDetail,
    SubmissionListItem,
    SubmissionResult,
    SubmissionStatusResponse,
    WritingApi,
} from "../types";

type MockStage = "Queued" | "Reviewing" | "Completed" | "Failed";

type MockRecord = {
    id: string;
    promptId: string;
    title: string;
    promptText: string;
    essayText: string;
    submittedAt: number;
    band: number;
    fixed?: MockStage;
    willFail?: boolean;
    refunded?: boolean;
};

type MockState = { records: Record<string, MockRecord>; keys: Record<string, string> };

const STORAGE_KEY = "bandup:mock:writing:v1";
const FLAGS = {
    empty: "bandup:mock:writingEmpty",
    fail: "bandup:mock:writingFail",
    network: "bandup:mock:writingNetworkFail",
    expired: "bandup:mock:writingExpired",
} as const;
const QUEUE_MS = 4000;
const REVIEW_MS = 4000;

const PROMPTS: PromptSummary[] = [
    {
        id: "7d6c1b0e-4f5a-4c1d-9a51-2f0f3a7b1001",
        title: "Remote work and productivity",
        promptText:
            "Some people say remote work makes employees more productive. To what extent do you agree or disagree?",
    },
    {
        id: "7d6c1b0e-4f5a-4c1d-9a51-2f0f3a7b1002",
        title: "Urban green spaces",
        promptText:
            "Some argue cities should use available land for parks. Discuss both views and give your opinion.",
    },
    {
        id: "7d6c1b0e-4f5a-4c1d-9a51-2f0f3a7b1003",
        title: "Technology in education",
        promptText:
            "Technology has changed how students learn. Is this a positive or negative development?",
    },
];

const WORDS = [
    "Remote", "work", "gives", "people", "more", "control", "over", "their", "day",
    "and", "removes", "the", "daily", "commute",
];
const SEED_ESSAY = Array.from({ length: 132 }, (_, i) => WORDS[i % WORDS.length]).join(" ");

const CRITERIA: Record<CriterionKey, { score: number; strength: string; improve: string }> = {
    tr: { score: 6.5, strength: "Clear position throughout", improve: "Develop the second body paragraph" },
    cc: { score: 6.0, strength: "Logical paragraphing", improve: "Vary linking words" },
    lr: { score: 7.0, strength: "Good topic vocabulary", improve: "Avoid repeating “productive”" },
    gra: { score: 6.5, strength: "Mix of complex sentences", improve: "Check article use" },
};

let memory: MockState | null = null;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const iso = (timestamp: number) => new Date(timestamp).toISOString();

function flag(name: string) {
    try {
        return window.localStorage.getItem(name) === "1";
    } catch {
        return false;
    }
}

function fail(status: number, code: string): never {
    throw new ApiError(code, status, code, { code });
}

function persist(state: MockState) {
    memory = state;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // memory copy is enough for this session
    }
}

function load(): MockState {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw) as MockState;
    } catch {
        // fall through
    }
    return memory ?? { records: {}, keys: {} };
}

function startOfToday() {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date.getTime() + 1000;
}

function seeded(): MockRecord[] {
    const [remote, urban, tech] = PROMPTS;
    const make = (
        n: number,
        prompt: PromptSummary,
        fixed: MockStage,
        submittedAt: number,
        band: number,
    ): MockRecord => ({
        id: `9b2e5c7a-1d3f-4a68-8c0e-5e4d3c2b10${n}0`,
        promptId: prompt.id,
        title: prompt.title,
        promptText: prompt.promptText,
        essayText: SEED_ESSAY,
        submittedAt,
        band,
        fixed,
    });

    return [
        make(1, remote, "Completed", startOfToday(), 6.0),
        make(2, urban, "Queued", Date.parse("2026-10-25T09:30:00.000Z"), 0),
        make(3, tech, "Failed", Date.parse("2026-10-20T14:10:00.000Z"), 0),
        make(4, remote, "Completed", Date.parse("2026-10-12T18:45:00.000Z"), 5.5),
    ];
}

function findRecord(state: MockState, id: string) {
    return state.records[id] ?? seeded().find((record) => record.id === id) ?? null;
}

function stageOf(record: MockRecord, now: number): MockStage {
    if (record.fixed) return record.fixed;
    const elapsed = now - record.submittedAt;
    if (elapsed < QUEUE_MS) return "Queued";
    if (elapsed < QUEUE_MS + REVIEW_MS) return "Reviewing";
    return record.willFail ? "Failed" : "Completed";
}

function settle(state: MockState, record: MockRecord, now: number): MockStage {
    const stage = stageOf(record, now);
    if (stage === "Failed" && !record.fixed && !record.refunded) {
        mockCredits.set(mockCredits.get().remaining + 1);
        record.refunded = true;
        persist(state);
    }
    return stage;
}

function criterion(key: CriterionKey): CriterionFeedback {
    const item = CRITERIA[key];
    return {
        score: item.score,
        explanation: "Mock feedback for development.",
        strengths: [item.strength],
        areasForImprovement: [item.improve],
        recommendations: [],
        evidence: [],
    };
}

function statusOf(record: MockRecord, stage: MockStage): SubmissionStatusResponse {
    const done = stage === "Completed" || stage === "Failed";
    return {
        submissionId: record.id,
        status: stage,
        submittedAt: iso(record.submittedAt),
        completedAt: done ? iso(record.submittedAt + QUEUE_MS + REVIEW_MS) : null,
        resultUrl: stage === "Completed" ? `/api/writing/submissions/${record.id}/result` : null,
        failure: stage === "Failed" ? { code: "REVIEW_FAILED", creditRefunded: true } : null,
    };
}

function toListItem(record: MockRecord, stage: MockStage): SubmissionListItem {
    const done = stage === "Completed";
    return {
        submissionId: record.id,
        promptId: record.promptId,
        title: record.title,
        status: stage,
        submittedAt: iso(record.submittedAt),
        completedAt: done || stage === "Failed" ? iso(record.submittedAt) : null,
        estimatedOverallBand: done ? record.band : null,
        scoreLabel: done ? record.band.toFixed(1) : null,
    };
}

function newId() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
    return `mock-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const writingMockApi: WritingApi = {
    async listPrompts() {
        await sleep(500);
        return { items: PROMPTS };
    },

    async listSubmissions({ page, pageSize }) {
        await sleep(500);
        const state = load();
        const now = Date.now();
        const records = [
            ...Object.values(state.records),
            ...(flag(FLAGS.empty) ? [] : seeded()),
        ].sort((a, b) => b.submittedAt - a.submittedAt);

        const items = records.map((record) => toListItem(record, settle(state, record, now)));
        const start = (page - 1) * pageSize;
        return {
            items: items.slice(start, start + pageSize),
            page,
            pageSize,
            totalCount: items.length,
        };
    },

    async createSubmission({ promptId, essayText, idempotencyKey }): Promise<CreateSubmissionResponse> {
        await sleep(600);
        if (flag(FLAGS.network)) throw new ApiError("Network Error", 0, "ERR_NETWORK");
        if (flag(FLAGS.expired)) fail(401, "UNAUTHORIZED");

        const state = load();
        const existingId = state.keys[idempotencyKey];
        const existing = existingId ? state.records[existingId] : null;
        if (existing) {
            return {
                submissionId: existing.id,
                submittedAt: iso(existing.submittedAt),
                status: "Queued",
            };
        }

        const prompt = PROMPTS.find((item) => item.id === promptId);
        if (!prompt) fail(404, "PROMPT_NOT_FOUND");

        const credits = mockCredits.get();
        if (credits.remaining <= 0) fail(402, "INSUFFICIENT_CREDITS");
        mockCredits.set(credits.remaining - 1);

        const record: MockRecord = {
            id: newId(),
            promptId: prompt.id,
            title: prompt.title,
            promptText: prompt.promptText,
            essayText,
            submittedAt: Date.now(),
            band: 6.0,
            willFail: flag(FLAGS.fail),
        };
        state.records[record.id] = record;
        state.keys[idempotencyKey] = record.id;
        persist(state);

        return { submissionId: record.id, submittedAt: iso(record.submittedAt), status: "Queued" };
    },

    async getSubmission(id) {
        await sleep(250);
        const state = load();
        const record = findRecord(state, id);
        if (!record) fail(404, "NOT_FOUND");
        return statusOf(record, settle(state, record, Date.now()));
    },

    async getSubmissionDetail(id): Promise<SubmissionDetail> {
        await sleep(250);
        const record = findRecord(load(), id);
        if (!record) fail(404, "NOT_FOUND");
        return {
            submissionId: record.id,
            essayText: record.essayText,
            promptSnapshot: { id: record.promptId, title: record.title, promptText: record.promptText },
        };
    },

    async getSubmissionResult(id): Promise<SubmissionResult> {
        await sleep(400);
        const state = load();
        const record = findRecord(state, id);
        if (!record) fail(404, "NOT_FOUND");
        if (settle(state, record, Date.now()) !== "Completed") fail(409, "RESULT_NOT_READY");

        return {
            submissionId: record.id,
            completedAt: iso(record.submittedAt + QUEUE_MS + REVIEW_MS),
            feedback: {
                summary: "Mock feedback for development.",
                criteria: {
                    tr: criterion("tr"),
                    cc: criterion("cc"),
                    lr: criterion("lr"),
                    gra: criterion("gra"),
                },
                schemaVersion: "1",
                scoreLabel: record.band.toFixed(1),
                estimatedOverallBand: record.band,
            },
        };
    },
};