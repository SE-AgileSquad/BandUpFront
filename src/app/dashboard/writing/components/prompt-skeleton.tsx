"use client";

import { useCopy } from "@/i18n/language";
import { createWritingCopy } from "../constants/writing";

export function PromptSkeleton() {
    const WRITING_COPY = useCopy(createWritingCopy);
    return (
        <div
            role="status"
            aria-busy="true"
            className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
            <span className="sr-only">{WRITING_COPY.loading}</span>
            {Array.from({ length: 3 }, (_, index) => (
                <div
                    key={index}
                    aria-hidden
                    className="flex min-h-[270px] flex-col gap-[14px] rounded-card border border-border bg-card p-6 shadow-sm"
                >
                    <div className="mb-1 size-16 animate-pulse rounded-2xl bg-muted" />
                    <div className="h-[22px] w-3/4 animate-pulse rounded-pill bg-muted" />
                    <div className="h-16 animate-pulse rounded-nav bg-muted" />
                    <div className="h-12 w-36 animate-pulse rounded-btn bg-muted" />
                </div>
            ))}
        </div>
    );
}
