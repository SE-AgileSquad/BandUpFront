import type { PromptSummary, SubmissionListItem, WritingApi } from "../types";

const EMPTY_FLAG = "bandup:mock:writingEmpty";

const PROMPTS: PromptSummary[] = [
    {
        id: "7d6c1b0e-4f5a-4c1d-9a51-2f0f3a7b1001",
        title: "Remote work and productivity",
        promptText:
            "Some people say remote work makes employees more productive. To what extent do you agree?",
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

const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

function emptyFlag() {
    try {
        return window.localStorage.getItem(EMPTY_FLAG) === "1";
    } catch {
        return false;
    }
}

function buildSubmissions(): SubmissionListItem[] {
    const [remote, urban, tech] = PROMPTS;
    const row = (
        n: number,
        prompt: PromptSummary,
        status: string,
        submittedAt: string,
        band: number | null,
    ): SubmissionListItem => ({
        submissionId: `9b2e5c7a-1d3f-4a68-8c0e-5e4d3c2b10${n}0`,
        promptId: prompt.id,
        title: prompt.title,
        status,
        submittedAt,
        completedAt: band === null ? null : submittedAt,
        estimatedOverallBand: band,
        scoreLabel: band === null ? null : band.toFixed(1),
    });

    return [
        row(1, remote, "Completed", new Date().toISOString(), 6.0),
        row(2, urban, "Queued", "2026-10-25T09:30:00.000Z", null),
        row(3, tech, "Failed", "2026-10-20T14:10:00.000Z", null),
        row(4, remote, "Completed", "2026-10-12T18:45:00.000Z", 5.5),
    ];
}

export const writingMockApi: WritingApi = {
    async listPrompts() {
        await delay();
        return { items: PROMPTS };
    },
    async listSubmissions({ page, pageSize }) {
        await delay();
        const items = emptyFlag() ? [] : buildSubmissions();
        return { items, page, pageSize, totalCount: items.length };
    },
};