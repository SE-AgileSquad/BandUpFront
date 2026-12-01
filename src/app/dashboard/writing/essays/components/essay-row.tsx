import Link from "next/link";
import { WRITING_PATHS } from "../../_shared/constants/writing";
import { formatSubmittedDate } from "../../_shared/lib/format-date";
import { toViewStatus, type ViewStatus } from "../../_shared/lib/submission-status";
import type { SubmissionListItem } from "../../_shared/types";
import { cn } from "@/lib/utils";
import { ESSAYS_COPY } from "./essays";

const PILL_STYLES: Record<ViewStatus, string> = {
    ready: "bg-success-bg text-success",
    reviewing: "bg-warning-soft text-warning-soft-foreground",
    failed: "bg-destructive-bg text-destructive",
};

function scoreOf(item: SubmissionListItem) {
    if (item.estimatedOverallBand !== null && item.estimatedOverallBand !== undefined) {
        return item.estimatedOverallBand.toFixed(1);
    }
    return item.scoreLabel || null;
}

const rowClass = "flex items-center gap-3 p-4";

export function EssayRow({ item }: { item: SubmissionListItem }) {
    const status = toViewStatus(item.status);
    const score = scoreOf(item);

    const body = (
        <>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="truncate text-[15px] leading-[18px] font-semibold text-foreground">
                    {item.title}
                </p>
                <p className="text-[12px] leading-[15px] text-muted-foreground">
                    {formatSubmittedDate(item.submittedAt)}
                </p>
            </div>
            <span
                className={cn(
                    "inline-flex h-[23px] shrink-0 items-center whitespace-nowrap rounded-pill px-[10px] py-1 text-[12px] leading-[15px] font-semibold",
                    PILL_STYLES[status],
                )}
            >
                {ESSAYS_COPY.status[status]}
            </span>
            <span className="hidden min-w-10 text-right text-[16px] leading-[20px] font-bold text-primary tabular-nums md:block">
                {score ?? (
                    <>
                        <span aria-hidden>–</span>
                        <span className="sr-only">{ESSAYS_COPY.noScore}</span>
                    </>
                )}
            </span>
        </>
    );

    return (
        <li>
            {status === "ready" ? (
                <Link
                    href={WRITING_PATHS.feedback(item.submissionId)}
                    className={cn(
                        rowClass,
                        "rounded-btn outline-none transition-colors hover:bg-primary-soft focus-visible:ring-2 focus-visible:ring-primary",
                    )}
                >
                    {body}
                </Link>
            ) : (
                <div className={rowClass}>{body}</div>
            )}
        </li>
    );
}