"use client";

import { useCopy } from "@/i18n/language";
import { useSearchParams } from "next/navigation";
import {
    useSubmissionDetailQuery,
    useSubmissionQuery,
} from "@/app/dashboard/writing/_shared/api/writing.queries";
import { toStage } from "@/app/dashboard/writing/_shared/lib/submission-status";
import { Button } from "@/components/ui/button";
import { SLOW_AFTER_SECONDS, createStatusCopy } from "../constants/status";
import { useElapsedSeconds } from "../hooks/use-elapsed-seconds";
import {
    PREVIEW_TITLE,
    parseStatusPreview,
    previewSubmission,
} from "../lib/preview";
import { CreditReturnedView } from "./credit-returned-view";
import { EssaySkeleton } from "./essay-skeleton";
import { FeedbackView } from "./feedback-view";
import { StatusView } from "./status-view";

export function EssayPage({ submissionId }: { submissionId: string }) {
    const STATUS_COPY = useCopy(createStatusCopy);
    const searchParams = useSearchParams();
    const preview = parseStatusPreview(searchParams.get("preview"));

    const submissionQuery = useSubmissionQuery(submissionId, !preview);
    const detailQuery = useSubmissionDetailQuery(submissionId, !preview);

    const submission = preview ? previewSubmission(preview) : submissionQuery.data;
    const detail = preview ? undefined : detailQuery.data;
    const promptTitle = preview ? PREVIEW_TITLE : detail?.promptSnapshot.title;

    const stage = submission ? toStage(submission.status) : null;
    const elapsedSeconds = useElapsedSeconds(submission?.submittedAt ?? null, stage === "queued");

    if (stage === "ready") {
        return (
            <FeedbackView
                submissionId={submissionId}
                promptTitle={promptTitle}
                essayText={detail?.essayText}
                essayLoading={detailQuery.isPending}
                essayError={detailQuery.isError}
                onRetryEssay={() => void detailQuery.refetch()}
            />
        );
    }

    return (
        <div className="flex flex-col gap-4 lg:gap-5">
            <h1 className="text-page-title text-foreground">{STATUS_COPY.title}</h1>
            {promptTitle && (
                <p className="text-[15px] leading-[18px] text-muted-foreground">{promptTitle}</p>
            )}

            {!submission ? (
                submissionQuery.isError ? (
                    <div className="flex flex-col items-start gap-3 rounded-card border border-border bg-card p-6">
                        <h2 className="text-[18px] leading-[22px] font-bold">{STATUS_COPY.error.title}</h2>
                        <p className="text-[14px] leading-[21px] text-muted-foreground">
                            {STATUS_COPY.error.text}
                        </p>
                        <Button
                            type="button"
                            variant="brand-outline"
                            onClick={() => void submissionQuery.refetch()}
                        >
                            {STATUS_COPY.error.retry}
                        </Button>
                    </div>
                ) : (
                    <EssaySkeleton />
                )
            ) : stage === "failed" ? (
                <CreditReturnedView detail={detail} />
            ) : (
                <StatusView
                    stage={
                        stage === "queued" && elapsedSeconds >= SLOW_AFTER_SECONDS
                            ? "slow"
                            : (stage as "queued" | "reviewing")
                    }
                    elapsedSeconds={elapsedSeconds}
                />
            )}
        </div>
    );
}
