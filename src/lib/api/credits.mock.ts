import type { CreditsResponse, WritingCredits } from "@/types/credits";

const KEY = "bandup:mock:credits";
const DEFAULT: WritingCredits = { remaining: 3, total: 3 };

let memory: WritingCredits | null = null;

function read(): WritingCredits {
    if (typeof window === "undefined") return DEFAULT;
    try {
        const raw = window.localStorage.getItem(KEY);
        if (raw) {
            const data = JSON.parse(raw) as Partial<WritingCredits>;
            if (typeof data.remaining === "number" && typeof data.total === "number") {
                return { remaining: data.remaining, total: data.total };
            }
        }
    } catch {
        // fall through
    }
    return memory ?? DEFAULT;
}

export const mockCredits = {
    get: read,
    set(remaining: number) {
        const current = read();
        memory = { total: current.total, remaining: Math.min(current.total, Math.max(0, remaining)) };
        try {
            window.localStorage.setItem(KEY, JSON.stringify(memory));
        } catch {
            // memory copy is enough
        }
    },
};

export async function mockFetchCredits(): Promise<CreditsResponse> {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return { writing: mockCredits.get() };
}