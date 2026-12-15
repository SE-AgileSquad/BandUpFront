"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { ArrowRight, NotebookPen } from "lucide-react";
import { WRITING_PATHS } from "../../_shared/constants/writing";
import { formatSubmittedDate } from "../../_shared/lib/format-date";
import { toViewStatus, type ViewStatus } from "../../_shared/lib/submission-status";
import type { SubmissionListItem } from "../../_shared/types";
import { cn } from "@/lib/utils";
import { createEssaysCopy } from "./essays";

const PILL_STYLES: Record<ViewStatus, string> = {
    ready: "bg-success-bg text-success",
    reviewing: "bg-warning-soft text-warning-soft-foreground",
    failed: "bg-destructive-bg text-destructive",
};

const STATUS_GLOW: Record<ViewStatus, string> = {
    ready: "from-emerald-400/45 via-emerald-300/20",
    reviewing: "from-amber-400/50 via-amber-300/20",
    failed: "from-rose-400/45 via-rose-300/20",
};

function scoreOf(item: SubmissionListItem) {
    if (item.estimatedOverallBand !== null && item.estimatedOverallBand !== undefined) {
        return item.estimatedOverallBand.toFixed(1);
    }
    return item.scoreLabel || null;
}

function EssayCardContent({ item, status, score }: {
    item: SubmissionListItem;
    status: ViewStatus;
    score: string | null;
}) {
    const ESSAYS_COPY = useCopy(createEssaysCopy);
    return (
        <>
            <span
                aria-hidden
                className={cn(
                    "pointer-events-none absolute -right-7 -top-7 z-0 size-40 rounded-full bg-linear-to-bl to-transparent blur-2xl",
                    STATUS_GLOW[status],
                )}
            />
            <span aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] motion-reduce:hidden">
                <span className="absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-violet-500/45 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:animate-shine group-focus-within:opacity-100 group-focus-within:animate-shine dark:via-white/15" />
            </span>
            <div className="relative z-10 flex w-full items-start justify-between gap-3">
                <div className="grid size-16 shrink-0 place-items-center rounded-2xl border border-primary/10 bg-linear-to-br from-primary-soft to-primary/5 text-primary transition-transform duration-200 group-hover:scale-105">
                    <NotebookPen aria-hidden className="size-8" strokeWidth={1.7} />
                </div>
                <span className={cn(
                    "inline-flex min-h-[26px] max-w-[65%] items-center rounded-pill px-3 py-1 text-[12px] leading-[16px] font-semibold",
                    PILL_STYLES[status],
                )}>
                    {ESSAYS_COPY.status[status]}
                </span>
            </div>
            <h2 className="relative z-10 line-clamp-2 text-[18px] leading-[25px] font-bold text-foreground">
                {item.title}
            </h2>
            <p className="relative z-10 text-[13px] leading-5 text-muted-foreground">
                {formatSubmittedDate(item.submittedAt)}
            </p>
            <div className="relative z-10 mt-auto flex w-full items-end justify-between gap-3 border-t border-border/70 pt-4">
                <div className="flex flex-col gap-1">
                    <span className="text-[12px] font-medium text-muted-foreground">{ESSAYS_COPY.scoreLabel}</span>
                    <span className="text-[24px] leading-7 font-bold tabular-nums text-primary">
                        {score ?? <span className="text-muted-foreground">—</span>}
                    </span>
                </div>
                {status === "ready" ? (
                    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary">
                        {ESSAYS_COPY.viewFeedback}
                        <ArrowRight aria-hidden className="size-4" />
                    </span>
                ) : (
                    <span className="text-end text-[12px] leading-4 text-muted-foreground">
                        {status === "reviewing" ? ESSAYS_COPY.feedbackPending : ESSAYS_COPY.feedbackUnavailable}
                    </span>
                )}
            </div>
        </>
    );
}

const cardClass = "group relative isolate flex min-h-[245px] flex-col items-start gap-[14px] overflow-hidden rounded-card border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0";

export function EssayCard({ item }: { item: SubmissionListItem }) {
    const status = toViewStatus(item.status);
    const score = scoreOf(item);

    return (
        <li className="h-full list-none">
            {status === "ready" ? (
                <Link
                    href={WRITING_PATHS.feedback(item.submissionId)}
                    className={cn(cardClass, "h-full outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2")}
                >
                    <EssayCardContent item={item} status={status} score={score} />
                </Link>
            ) : (
                <article className={cn(cardClass, "h-full")}>
                    <EssayCardContent item={item} status={status} score={score} />
                </article>
            )}
        </li>
    );
}
