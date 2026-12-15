"use client";

import { useCopy } from "@/i18n/language";
import { createReviewCopy } from "../constants/review";

type ReviewHeaderProps = { title: string; correct: number; total: number };

export function ReviewHeader({ title, correct, total }: ReviewHeaderProps) {
    const REVIEW_COPY = useCopy(createReviewCopy);
    return (
        <header className="flex flex-col gap-2">
            <h1 className="text-[26px] leading-[32px] font-semibold text-foreground lg:text-[32px] lg:leading-[38px]">
                {REVIEW_COPY.title(title)}
            </h1>
            <p className="text-[15px] leading-[22px] text-muted-foreground">
                {REVIEW_COPY.summary(correct, total)}
            </p>
        </header>
    );
}