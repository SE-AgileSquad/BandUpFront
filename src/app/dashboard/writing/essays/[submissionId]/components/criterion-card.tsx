"use client";

import { useCopy } from "@/i18n/language";
import type { LucideIcon } from "lucide-react";
import { TrendingUp } from "lucide-react";
import type { CriterionFeedback } from "@/app/dashboard/writing/_shared/types";
import { createFeedbackCopy } from "../constants/feedback";

type CriterionCardProps = { name: string; icon: LucideIcon; feedback: CriterionFeedback };

export function CriterionCard({ name, icon: Icon, feedback }: CriterionCardProps) {
    const FEEDBACK_COPY = useCopy(createFeedbackCopy);
    const strength = feedback.strengths[0];
    const improve = feedback.areasForImprovement[0];
    const width = Math.min(100, Math.max(0, (feedback.score / 9) * 100));

    return (
        <article className="flex min-w-0 items-start gap-4 rounded-[22px] border border-border bg-card/90 p-5 shadow-sm sm:p-6">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary sm:size-16">
                <Icon aria-hidden="true" className="size-7 sm:size-8" strokeWidth={2.2} />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                    <h2 className="text-[15px] leading-[22px] font-bold text-foreground sm:text-[17px]">{name}</h2>
                    <p className="shrink-0 text-[15px] leading-[22px] font-bold text-primary tabular-nums sm:text-[17px]">
                        <span className="text-[20px] sm:text-[22px]">{feedback.score.toFixed(1)}</span>
                        <span className="ml-1 text-[13px] font-medium text-muted-foreground">/ 9.0</span>
                    </p>
                </div>

                <div
                    role="progressbar"
                    aria-label={name}
                    aria-valuemin={0}
                    aria-valuemax={9}
                    aria-valuenow={feedback.score}
                    className="h-2 overflow-hidden rounded-pill bg-primary-soft"
                >
                    <div className="h-full rounded-pill bg-primary" style={{ width: `${width}%` }} />
                </div>

                <div className="flex flex-col gap-0.5 pt-1">
                    {strength && (
                        <p className="flex items-start gap-1.5 text-[12px] leading-[19px] text-foreground sm:text-[13px]">
                            <TrendingUp aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                            <span><span className="font-semibold text-emerald-700">{FEEDBACK_COPY.strength}</span> {strength}</span>
                        </p>
                    )}
                    {improve && (
                        <p className="flex items-start gap-1.5 text-[12px] leading-[19px] text-muted-foreground sm:text-[13px]">
                            <TrendingUp aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                            <span><span className="font-semibold">{FEEDBACK_COPY.improve}</span> {improve}</span>
                        </p>
                    )}
                </div>
            </div>
        </article>
    );
}
