"use client";

import Link from "next/link";
import { useResultQuery } from "@/app/dashboard/writing/_shared/api/writing.queries";
import { Decorations } from "@/app/dashboard/writing/_shared/components/decorations";
import { WRITING_PATHS } from "@/app/dashboard/writing/_shared/constants/writing";
import { ImageSlot } from "@/components/shared/image-slot";
import { Button } from "@/components/ui/button";
import { FEEDBACK_COPY } from "../constants/feedback";
import { CriterionCard } from "./criterion-card";

type FeedbackViewProps = { submissionId: string; promptTitle: string | undefined };

function FeedbackSkeleton() {
    return (
        <div role="status" aria-busy="true" className="flex flex-col gap-4 lg:gap-5">
            <span className="sr-only">{FEEDBACK_COPY.loading}</span>
            <div aria-hidden className="h-[197px] animate-pulse rounded-[28px] bg-muted" />
            <div aria-hidden className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-y-5">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="h-36 animate-pulse rounded-card bg-muted" />
                ))}
            </div>
        </div>
    );
}

export function FeedbackView({ submissionId, promptTitle }: FeedbackViewProps) {
    const result = useResultQuery(submissionId);
    const feedback = result.data?.feedback;

    return (
        <div className="relative flex flex-1 flex-col lg:-mx-10 lg:-my-9 lg:px-10 lg:py-9">
            <Decorations variant="pencil" showStar={false} />

            <div className="relative z-10 flex flex-col gap-4 lg:gap-5">
                <div className="flex flex-col gap-3">
                    <h1 className="text-page-title text-foreground">{FEEDBACK_COPY.title}</h1>
                    <span className="inline-flex h-[23px] items-center self-start whitespace-nowrap rounded-pill bg-warning-soft px-[10px] py-1 text-[12px] leading-[15px] font-semibold text-warning-soft-foreground">
                        {FEEDBACK_COPY.pill}
                    </span>
                </div>

                {result.isPending ? (
                    <FeedbackSkeleton />
                ) : result.isError || !feedback ? (
                    <div className="flex flex-col items-start gap-3 rounded-card border border-border bg-card p-6">
                        <h2 className="text-[18px] leading-[22px] font-bold">{FEEDBACK_COPY.error.title}</h2>
                        <p className="text-[14px] leading-[21px] text-muted-foreground">
                            {FEEDBACK_COPY.error.text}
                        </p>
                        <Button type="button" variant="brand-outline" onClick={() => void result.refetch()}>
                            {FEEDBACK_COPY.error.retry}
                        </Button>
                    </div>
                ) : (
                    <>
                        <section className="flex flex-col gap-[14px] rounded-[28px] border border-border bg-card p-[25px]">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
                                <p className="text-[28px] leading-[34px] font-bold text-primary lg:text-[40px] lg:leading-[48px]">
                                    {FEEDBACK_COPY.band(feedback.estimatedOverallBand.toFixed(1))}
                                </p>
                                <div className="relative size-[120px] shrink-0 self-center lg:self-auto">
                                    <ImageSlot
                                        src={undefined}
                                        alt=""
                                        sizes="120px"
                                        className="rounded-frame"
                                    />
                                </div>
                            </div>
                            {promptTitle && (
                                <p className="text-[13px] leading-[20px] text-muted-foreground">
                                    {FEEDBACK_COPY.caption(promptTitle)}
                                </p>
                            )}
                        </section>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-y-5">
                            {FEEDBACK_COPY.criteria.map(({ key, name }) => (
                                <CriterionCard key={key} name={name} feedback={feedback.criteria[key]} />
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-[10px]">
                            <Button asChild variant="gradient">
                                <Link href={WRITING_PATHS.HOME}>{FEEDBACK_COPY.actions.another}</Link>
                            </Button>
                            <Button asChild variant="brand-outline">
                                <Link href={WRITING_PATHS.ESSAYS}>{FEEDBACK_COPY.actions.essays}</Link>
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}