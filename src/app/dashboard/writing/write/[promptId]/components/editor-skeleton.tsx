"use client";

import { useTranslate } from "@/i18n/language";

export function EditorSkeleton() {
    const t = useTranslate();
    return (
        <div role="status" aria-busy="true" className="flex flex-col gap-4 lg:gap-5">
            <span className="sr-only">{t("Loading")}</span>
            <div aria-hidden className="h-8 w-56 animate-pulse rounded-nav bg-muted" />
            <div aria-hidden className="h-5 w-64 animate-pulse rounded-nav bg-muted" />
            <div aria-hidden className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6">
                <div className="h-96 animate-pulse rounded-[28px] bg-muted" />
                <div className="h-64 animate-pulse rounded-card bg-muted" />
            </div>
        </div>
    );
}