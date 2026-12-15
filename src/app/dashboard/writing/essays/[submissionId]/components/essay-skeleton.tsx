"use client";

import { useCopy } from "@/i18n/language";
import { createStatusCopy } from "../constants/status";

export function EssaySkeleton() {
    const STATUS_COPY = useCopy(createStatusCopy);
    return (
        <div
            role="status"
            aria-busy="true"
            className="rounded-card border border-border bg-card p-6 md:p-8"
        >
            <span className="sr-only">{STATUS_COPY.loading}</span>
            <div aria-hidden className="mx-auto flex max-w-[560px] flex-col items-center gap-4">
                <div className="h-[23px] w-20 animate-pulse rounded-pill bg-muted" />
                <div className="h-8 w-3/4 animate-pulse rounded-nav bg-muted" />
                <div className="h-16 w-full animate-pulse rounded-nav bg-muted" />
            </div>
        </div>
    );
}