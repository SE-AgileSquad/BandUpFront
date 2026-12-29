"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { createReviewCopy } from "../constants/review";

type LockedViewProps = { title: string; savedCount: number; total: number; returnHref: string };

export function LockedView({ title, savedCount, total, returnHref }: LockedViewProps) {
    const REVIEW_COPY = useCopy(createReviewCopy);
    const copy = REVIEW_COPY.locked;

    return (
        <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-card px-6 py-12 text-center">
            <h1 className="text-[26px] leading-[32px] font-semibold text-foreground">{copy.title}</h1>
            <p className="max-w-md text-[15px] leading-[22px] text-muted-foreground">
                {copy.description}
            </p>
            <p className="rounded-pill bg-warning-soft px-4 py-1.5 text-[13px] leading-[1.4] font-semibold text-warning-soft-foreground">
                {copy.summary(title, savedCount, total)}
            </p>
            <Button asChild variant="gradient" size="default">
                <Link href={returnHref}>{copy.action}</Link>
            </Button>
        </div>
    );
}