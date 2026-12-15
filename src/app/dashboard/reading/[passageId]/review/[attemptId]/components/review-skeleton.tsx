"use client";

import { useCopy } from "@/i18n/language";
import { createReviewCopy } from "../constants/review";

export function ReviewSkeleton() {
    const REVIEW_COPY = useCopy(createReviewCopy);
    return (
        <div role="status" aria-busy="true" className="flex flex-col gap-7">
            <span className="sr-only">{REVIEW_COPY.loading}</span>
            <div aria-hidden className="flex flex-col gap-3">
                <div className="h-9 w-2/3 animate-pulse rounded-nav bg-muted" />
                <div className="h-5 w-1/2 animate-pulse rounded-nav bg-muted" />
            </div>
            <div aria-hidden className="flex gap-2">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="h-10 w-24 animate-pulse rounded-pill bg-muted" />
                ))}
            </div>
            <div aria-hidden className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="flex flex-col gap-4 lg:order-2">
                    {Array.from({ length: 3 }, (_, index) => (
                        <div key={index} className="h-44 animate-pulse rounded-card bg-muted" />
                    ))}
                </div>
                <div className="h-96 animate-pulse rounded-card bg-muted lg:order-1" />
            </div>
        </div>
    );
}