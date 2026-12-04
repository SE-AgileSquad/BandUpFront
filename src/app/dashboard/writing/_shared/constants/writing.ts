import type { ImageSlotProps } from "@/components/shared/image-slot";
import { DASHBOARD_ROUTES } from "@/constants/routes";

export const WRITING_API_PREFIX = "/api/writing";
export const SUBMISSIONS_PAGE_SIZE = 100;
export const POLL_INTERVAL_MS = 5000;

const enc = encodeURIComponent;

export const WRITING_PATHS = {
    HOME: DASHBOARD_ROUTES.WRITING,
    TOPICS: `${DASHBOARD_ROUTES.WRITING}/topics`,
    ESSAYS: `${DASHBOARD_ROUTES.WRITING}/essays`,
    editor: (promptId: string) => `${DASHBOARD_ROUTES.WRITING}/write/${enc(promptId)}`,
    feedback: (submissionId: string) =>
        `${DASHBOARD_ROUTES.WRITING}/essays/${enc(submissionId)}`,
};

export const WRITING_DECOR: Record<
    "pencil" | "books" | "star",
    { src: ImageSlotProps["src"] }
> = {
    pencil: { src: undefined },
    books: { src: undefined },
    star: { src: undefined },
};

export const STATUS_POLL_MS = 2500;
export const SUBMIT_TIMEOUT_MS = 15_000;
