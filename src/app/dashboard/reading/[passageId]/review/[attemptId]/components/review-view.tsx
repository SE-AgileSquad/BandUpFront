"use client";

import { useMemo, useState } from "react";
import { notFound } from "next/navigation";
import { useReviewQuery } from "@/app/dashboard/reading/_shared/api/reading.queries";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/types/api";
import { REVIEW_COPY } from "../constants/review";
import { useEvidenceFocus } from "../hooks/use-evidence-focus";
import { adaptReview } from "../lib/adapt-review";
import { filterQuestions } from "../lib/filter-questions";
import type { FilterKey } from "../types";
import { LockedView } from "./locked-view";
import { PassageColumn } from "./passage-column";
import { QuestionCard } from "./question-card";
import { ReviewFilters } from "./review-filters";
import { ReviewHeader } from "./review-header";
import { ReviewSkeleton } from "./review-skeleton";

function Panel({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-card border border-border bg-card px-6 py-12 text-center">
            <p className="text-[20px] leading-[28px] font-bold">{title}</p>
            {text && <p className="text-[14px] leading-[21px] text-muted-foreground">{text}</p>}
            {action}
        </div>
    );
}

export function ReviewView({ attemptId }: { attemptId: string }) {
    const query = useReviewQuery(attemptId);
    const [filter, setFilter] = useState<FilterKey>("all");
    const { activeId, focusTick, show } = useEvidenceFocus();

    const model = useMemo(() => (query.data ? adaptReview(query.data) : null), [query.data]);

    if (query.isError && query.error instanceof ApiError && [403, 404].includes(query.error.status)) {
        notFound();
    }

    if (query.isPending) return <ReviewSkeleton />;

    if (query.isError || !model) {
        return (
            <Panel
                title={REVIEW_COPY.error.title}
                text={REVIEW_COPY.error.text}
                action={
                    <Button type="button" variant="gradient" size="default" onClick={() => void query.refetch()}>
                        {REVIEW_COPY.error.retry}
                    </Button>
                }
            />
        );
    }

    if (model.kind === "locked") return <LockedView {...model} />;

    const visible = filterQuestions(model.questions, filter);
    const active = visible.find((question) => question.id === activeId) ?? null;
    const visiblePassageIds = new Set(visible.map((question) => question.passageId));
    const passages = model.passages.filter((passage) => visiblePassageIds.has(passage.id));

    return (
        <div className="flex flex-col gap-7">
            <ReviewHeader title={model.title} correct={model.correct} total={model.total} />

            {model.questions.length === 0 ? (
                <Panel title={REVIEW_COPY.unavailable} />
            ) : (
                <>
                    <ReviewFilters value={filter} onChange={setFilter} />

                    {model.incomplete && (
                        <p role="status" className="text-[13px] leading-[20px] text-muted-foreground">
                            {REVIEW_COPY.incomplete}
                        </p>
                    )}

                    {visible.length === 0 ? (
                        <Panel title={REVIEW_COPY.empty[filter as Exclude<FilterKey, "all">]} />
                    ) : (
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
                            <section aria-label={REVIEW_COPY.questionsLabel} className="min-w-0 lg:order-2">
                                <ol className="flex flex-col gap-4">
                                    {visible.map((question) => (
                                        <QuestionCard
                                            key={question.id}
                                            question={question}
                                            active={question.id === active?.id}
                                            onShowEvidence={show}
                                        />
                                    ))}
                                </ol>
                            </section>
                            <PassageColumn
                                passages={passages}
                                active={active}
                                focusTick={focusTick}
                                className="lg:order-1"
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
