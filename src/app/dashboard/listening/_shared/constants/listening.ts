import { DASHBOARD_ROUTES } from "@/constants/routes";

export const LISTENING_API_PREFIX = "/api/listening";
export const LISTENING_PAGE_SIZE = 12;
export const LISTENING_HISTORY_PAGE_SIZE = 10;
export const ANSWER_SAVE_DEBOUNCE_MS = 350;
export const TIMER_TICK_MS = 500;
export const LISTENING_MOCK_AUDIO_URL = process.env.NEXT_PUBLIC_LISTENING_MOCK_AUDIO_URL ?? "/listening/mock-audio.mp3";

const enc = encodeURIComponent;

export const LISTENING_PATHS = {
    list: DASHBOARD_ROUTES.LISTENING,
    history: `${DASHBOARD_ROUTES.LISTENING}/history`,
    recording: (versionId: string) => `${DASHBOARD_ROUTES.LISTENING}/${enc(versionId)}`,
    attempt: (attemptId: string) => `${DASHBOARD_ROUTES.LISTENING}/attempts/${enc(attemptId)}`,
    result: (attemptId: string) => `${DASHBOARD_ROUTES.LISTENING}/attempts/${enc(attemptId)}/result`,
    review: (attemptId: string) => `${DASHBOARD_ROUTES.LISTENING}/attempts/${enc(attemptId)}/review`,
    audio: (attemptId: string) => `${LISTENING_API_PREFIX}/attempts/${enc(attemptId)}/audio`,
} as const;
