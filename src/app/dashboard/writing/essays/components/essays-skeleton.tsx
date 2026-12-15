"use client";

import { useCopy } from "@/i18n/language";
import { createEssaysCopy } from "./essays";

export function EssaysSkeleton() {
    const ESSAYS_COPY = useCopy(createEssaysCopy);
    return (
        <div
            role="status"
            aria-busy="true"
            className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
            <span className="sr-only">{ESSAYS_COPY.loading}</span>
            {Array.from({ length: 4 }, (_, index) => (
                <div
                    key={index}
                    aria-hidden
                    className="flex min-h-[245px] flex-col gap-[14px] rounded-card border border-border bg-card p-6 shadow-sm"
                >
                    <div className="size-16 animate-pulse rounded-2xl bg-muted" />
                    <div className="h-[24px] w-3/4 animate-pulse rounded-pill bg-muted" />
                    <div className="h-[16px] w-24 animate-pulse rounded-pill bg-muted" />
                    <div className="mt-auto h-12 w-full animate-pulse rounded-nav bg-muted" />
                </div>
            ))}
        </div>
    );
}
