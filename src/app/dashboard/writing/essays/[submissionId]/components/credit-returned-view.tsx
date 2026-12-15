"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WRITING_PATHS } from "@/app/dashboard/writing/_shared/constants/writing";
import { countWords } from "@/app/dashboard/writing/_shared/lib/word-count";
import { writingDraftStore } from "@/app/dashboard/writing/_shared/storage/draft-store";
import type { SubmissionDetail } from "@/app/dashboard/writing/_shared/types";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useWritingCredits } from "@/hooks/use-writing-credits";
import { cn } from "@/lib/utils";
import { createStatusCopy } from "../constants/status";
import { StatusCard } from "./status-card";

export function CreditReturnedView({ detail }: { detail: SubmissionDetail | undefined }) {
    const STATUS_COPY = useCopy(createStatusCopy);
    const router = useRouter();
    const { user } = useAuth();
    const { data: credits } = useWritingCredits();
    const copy = STATUS_COPY.creditReturned;
    const ready = Boolean(detail && user);

    function restore(confirm: boolean) {
        if (!detail || !user) return;
        const promptId = detail.promptSnapshot.id;
        writingDraftStore.save(user.id, promptId, detail.essayText);
        const path = WRITING_PATHS.editor(promptId);
        router.push(confirm ? `${path}?confirm=1` : path);
    }

    return (
        <StatusCard tone="success" pill={copy.pill} heading={copy.heading} body={copy.body}>
            {credits ? (
                <div
                    role="status"
                    className="flex w-full flex-col gap-1 rounded-[20px] border border-success/30 bg-success-bg px-5 py-4 text-start text-success"
                >
                    <p className="text-[15px] leading-[22px] font-semibold">{copy.noticeTitle}</p>
                    <p className="text-[14px] leading-[21px] text-foreground">
                        {copy.noticeBody(credits)}
                    </p>
                </div>
            ) : (
                <div aria-hidden className="h-[78px] w-full animate-pulse rounded-[20px] bg-muted" />
            )}

            {detail ? (
                <p className="w-full rounded-[20px] border border-border p-4 text-start text-[14px] leading-[21px] text-foreground">
                    {copy.draft(detail.promptSnapshot.title, countWords(detail.essayText))}
                </p>
            ) : (
                <div aria-hidden className="h-[53px] w-full animate-pulse rounded-[20px] bg-muted" />
            )}

            <div className="flex w-full flex-col gap-3 md:w-auto md:flex-row md:justify-center">
                <Button
                    type="button"
                    variant="gradient"
                    className="w-full md:w-auto"
                    disabled={!ready}
                    onClick={() => restore(true)}
                >
                    {copy.retry}
                </Button>
                <Button
                    type="button"
                    variant="brand-outline"
                    className={cn("w-full md:w-auto")}
                    disabled={!ready}
                    onClick={() => restore(false)}
                >
                    {copy.edit}
                </Button>
            </div>
            <Link
                href={WRITING_PATHS.ESSAYS}
                className="sr-only focus:not-sr-only focus:rounded-sm focus:text-[14px] focus:font-semibold focus:text-primary focus-visible:ring-2 focus-visible:ring-primary"
            >
                {STATUS_COPY.back}
            </Link>
        </StatusCard>
    );
}
