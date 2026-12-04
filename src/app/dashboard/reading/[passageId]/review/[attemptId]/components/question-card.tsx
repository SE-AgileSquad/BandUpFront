"use client";

import { useId } from "react";
import Link from "next/link";
import { Check, Minus, X, type LucideIcon } from "lucide-react";
import type { ReviewStatus } from "@/app/dashboard/reading/_shared/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { REVIEW_COPY } from "../constants/review";
import type { ReviewQuestionModel } from "../types";

const STATUS: Record<ReviewStatus, { style: string; Icon: LucideIcon }> = {
    correct: { style: "bg-success-bg text-success", Icon: Check },
    incorrect: { style: "bg-destructive-bg text-destructive", Icon: X },
    unanswered: { style: "bg-warning-soft text-warning-soft-foreground", Icon: Minus },
};

const STATUS_GLOW: Record<ReviewStatus, string> = {
    correct: "from-emerald-400/45 via-emerald-300/20",
    incorrect: "from-rose-400/45 via-rose-300/20",
    unanswered: "from-amber-400/50 via-amber-300/20",
};

type QuestionCardProps = {
    question: ReviewQuestionModel;
    active: boolean;
    onShowEvidence: (id: string) => void;
};

export function QuestionCard({ question, active, onShowEvidence }: QuestionCardProps) {
    const retryNoteId = useId();
    const { Icon, style } = { ...STATUS[question.status] };
    const missed = question.status !== "correct";
    const hasEvidence = question.evidence.length > 0;
    const multiple = question.correctLabels.length > 1;

    return (
        <li
            className={cn(
                "relative isolate flex flex-col gap-3 overflow-hidden rounded-card border bg-card p-5",
                active ? "border-primary" : "border-border",
            )}
        >
            <span
                aria-hidden
                className={cn(
                    "pointer-events-none absolute -right-7 -top-7 z-0 size-40 rounded-full bg-linear-to-bl to-transparent blur-2xl",
                    STATUS_GLOW[question.status],
                )}
            />
            <div className="relative z-10 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-[13px] leading-[1.4] font-semibold text-muted-foreground">
                    {REVIEW_COPY.question(question.number)}
                </span>
                <span className="rounded-pill bg-primary-soft px-[10px] py-1 text-[12px] leading-[1.4] font-semibold text-primary">
                    {question.typeLabel}
                </span>
                <span
                    className={cn(
                        "ml-auto inline-flex items-center gap-1 rounded-pill px-[10px] py-1 text-[12px] leading-[1.4] font-semibold",
                        style,
                    )}
                >
                    <Icon aria-hidden className="size-3.5" />
                    {REVIEW_COPY.status[question.status]}
                </span>
            </div>

            <h3 className="text-[19px] leading-[27px] font-semibold text-foreground">{question.prompt}</h3>

            <dl className="flex flex-col gap-1.5 text-[14px] leading-[21px]">
                <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">{REVIEW_COPY.yourAnswer}</dt>
                    <dd className="min-w-0 font-semibold break-words text-foreground">
                        {question.yourAnswer ?? REVIEW_COPY.notAnswered}
                    </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">
                        {multiple ? REVIEW_COPY.acceptedAnswers : REVIEW_COPY.correctAnswer}
                    </dt>
                    <dd className="min-w-0 font-semibold break-words text-foreground">
                        {question.correctLabels.join(" / ")}
                    </dd>
                </div>
            </dl>

            {question.explanation && (
                <div className="flex flex-col gap-1 rounded-frame bg-primary-soft p-4">
                    <p className="text-[13px] leading-[1.4] font-semibold text-primary">
                        {REVIEW_COPY.explanation}
                    </p>
                    <p className="text-[14px] leading-[22px] whitespace-pre-line text-foreground">
                        {question.explanation}
                    </p>
                </div>
            )}

            {question.unspecifiedPart && (
                <div className="flex flex-col gap-1 rounded-frame bg-warning-soft p-4">
                    <p className="text-[13px] leading-[1.4] font-semibold text-warning-soft-foreground">
                        {REVIEW_COPY.unspecifiedPart}
                    </p>
                    <p className="text-[14px] leading-[22px] whitespace-pre-line text-foreground">
                        {question.unspecifiedPart}
                    </p>
                </div>
            )}

            {hasEvidence ? (
                <Button
                    type="button"
                    variant="brand-outline"
                    aria-pressed={active}
                    className="h-10 self-start px-4 text-[14px]"
                    onClick={() => onShowEvidence(question.id)}
                >
                    {REVIEW_COPY.showEvidence}
                </Button>
            ) : (
                question.notGivenCorrect && (
                    <p className="text-[13px] leading-[20px] text-muted-foreground">
                        {REVIEW_COPY.noEvidence}
                    </p>
                )
            )}

            {(missed || question.lesson) && (
                <div className="flex flex-wrap items-center gap-2">
                    {missed && (
                        <>
                            <Button
                                type="button"
                                variant="brand-outline"
                                disabled
                                aria-describedby={retryNoteId}
                                className="h-10 px-4 text-[14px]"
                            >
                                {REVIEW_COPY.retry}
                            </Button>
                            <span id={retryNoteId} className="sr-only">
                                {REVIEW_COPY.retryUnavailable}
                            </span>
                        </>
                    )}
                    {question.lesson && (
                        <Link
                            href={question.lesson.href}
                            className="rounded-card bg-warning-soft px-4 py-2.5 text-[13px] leading-[1.4] font-semibold text-warning-soft-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {REVIEW_COPY.lesson(question.lesson.title)}
                        </Link>
                    )}
                </div>
            )}
            </div>
        </li>
    );
}
