"use client";

import { useTranslate } from "@/i18n/language";

import { useCopy } from "@/i18n/language";

import Link from "next/link";
import { ArrowLeft, Award, BarChart3, BookOpen, ChevronDown, FileText, Lightbulb, MessageCircle, Puzzle, RotateCcw } from "lucide-react";
import { useResultQuery } from "@/app/dashboard/writing/_shared/api/writing.queries";
import { WRITING_PATHS } from "@/app/dashboard/writing/_shared/constants/writing";
import { ImageSlot } from "@/components/shared/image-slot";
import { Button } from "@/components/ui/button";
import { createFeedbackCopy } from "../constants/feedback";
import { CriterionCard } from "./criterion-card";

type FeedbackViewProps = {
    submissionId: string;
    promptTitle: string | undefined;
    essayText: string | undefined;
    essayLoading: boolean;
    essayError: boolean;
    onRetryEssay: () => void;
};

const CRITERION_ICONS = {
    tr: MessageCircle,
    cc: Puzzle,
    lr: BookOpen,
    gra: BarChart3,
};

function FeedbackSkeleton() {
    const FEEDBACK_COPY = useCopy(createFeedbackCopy);
    return (
        <div role="status" aria-busy="true" className="flex flex-col gap-4 lg:gap-5">
            <span className="sr-only">{FEEDBACK_COPY.loading}</span>
            <div aria-hidden className="h-[240px] animate-pulse rounded-[24px] bg-muted" />
            <div aria-hidden className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="h-36 animate-pulse rounded-[22px] bg-muted" />
                ))}
            </div>
        </div>
    );
}

export function FeedbackView({
    submissionId,
    promptTitle,
    essayText,
    essayLoading,
    essayError,
    onRetryEssay,
}: FeedbackViewProps) {
    const t = useTranslate();
    const FEEDBACK_COPY = useCopy(createFeedbackCopy);
    const result = useResultQuery(submissionId);
    const feedback = result.data?.feedback;

    return (
        <div className="relative flex flex-1 flex-col lg:-mx-10 lg:-my-9 lg:px-10 lg:py-9">
            <div className="relative z-10 flex flex-col gap-4 lg:gap-5">
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <Link
                            href={WRITING_PATHS.ESSAYS}
                            aria-label={t("Back to My Essays")}
                            className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        >
                            <ArrowLeft aria-hidden className="size-5" />
                        </Link>
                        <h1 className="text-page-title text-foreground">{FEEDBACK_COPY.title}</h1>
                    </div>
                    <span className="inline-flex h-[30px] items-center gap-2 self-start whitespace-nowrap rounded-pill bg-warning-soft px-3 text-[12px] leading-[16px] font-semibold text-warning-soft-foreground">
                        <Award className="size-4" aria-hidden="true" />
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
                        <section className="relative isolate grid grid-cols-1 items-center gap-4 rounded-[24px] border border-primary/10 bg-linear-to-br from-card via-primary-soft/65 to-primary/10 p-6 shadow-sm sm:p-8 lg:min-h-[240px] lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)] lg:gap-8">
                            <svg
                                aria-hidden="true"
                                focusable="false"
                                viewBox="0 0 1600 300"
                                preserveAspectRatio="none"
                                className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[78%] w-full overflow-hidden rounded-[inherit]"
                            >
                                <defs>
                                    <linearGradient id="feedback-wave-back" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="0%" stopColor="#b69aff" stopOpacity="0.04" />
                                        <stop offset="100%" stopColor="#8b6cf6" stopOpacity="0.18" />
                                    </linearGradient>
                                    <linearGradient id="feedback-wave-front" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#8b6cf6" stopOpacity="0.04" />
                                        <stop offset="55%" stopColor="#a98cff" stopOpacity="0.14" />
                                        <stop offset="100%" stopColor="#8b6cf6" stopOpacity="0.08" />
                                    </linearGradient>
                                </defs>
                                <path
                                    d="M0 176 C170 135 285 68 462 129 C633 188 706 244 889 166 C1058 94 1160 101 1307 146 C1421 181 1517 142 1600 118 L1600 300 L0 300 Z"
                                    fill="url(#feedback-wave-back)"
                                />
                                <path
                                    d="M0 227 C163 175 306 140 448 178 C620 224 735 276 906 209 C1076 143 1193 160 1327 204 C1447 243 1535 216 1600 187 L1600 300 L0 300 Z"
                                    fill="url(#feedback-wave-front)"
                                />
                            </svg>

                            <div className="relative z-10 flex min-w-0 flex-col gap-4">
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                    <h2 className="text-[26px] leading-[34px] font-bold tracking-tight text-foreground sm:text-[32px] sm:leading-[40px]">
                                        {FEEDBACK_COPY.bandLabel}
                                    </h2>
                                    <span className="text-[56px] leading-[0.95] font-extrabold tracking-tight text-primary tabular-nums sm:text-[68px]">
                                        {feedback.estimatedOverallBand.toFixed(1)}
                                    </span>
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label={FEEDBACK_COPY.bandLabel}
                                    aria-valuemin={0}
                                    aria-valuemax={9}
                                    aria-valuenow={feedback.estimatedOverallBand}
                                    className="h-2.5 max-w-[430px] overflow-hidden rounded-pill bg-primary/10"
                                >
                                    <div
                                        className="h-full rounded-pill bg-primary"
                                        style={{ width: `${Math.min(100, Math.max(0, (feedback.estimatedOverallBand / 9) * 100))}%` }}
                                    />
                                </div>
                                <div className="flex max-w-[470px] items-start gap-3 text-[15px] leading-[23px] text-foreground sm:text-[16px]">
                                    <Lightbulb className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden="true" />
                                    <p>{FEEDBACK_COPY.encouragement}</p>
                                </div>
                                {promptTitle && (
                                    <p className="text-[13px] leading-[20px] text-muted-foreground">
                                        {FEEDBACK_COPY.caption(promptTitle)}
                                    </p>
                                )}
                            </div>

                            <div aria-hidden="true" className="relative z-10 -mb-2 hidden min-h-[200px] lg:block">
                                <ImageSlot
                                    src="/images/Writing/img_essay_result.png"
                                    alt={t("Writing feedback mascot")}
                                    sizes="(min-width: 1024px) 40vw, 0px"
                                    className="scale-125 rounded-[20px]"
                                />
                            </div>
                        </section>

                        <details className="group rounded-card border border-border bg-card">
                            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-card p-5 outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset sm:px-6 [&::-webkit-details-marker]:hidden">
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                                    <FileText className="size-5" aria-hidden="true" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-[16px] font-semibold text-foreground">{t("Your submitted essay")}</span>
                                    <span className="mt-0.5 block text-[13px] text-muted-foreground">{t("View the essay that was reviewed")}</span>
                                </span>
                                <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                            </summary>
                            <div className="border-t border-border px-5 py-5 sm:px-6">
                                {essayLoading ? (
                                    <p role="status" className="text-[14px] text-muted-foreground">{t("Loading your essay…")}</p>
                                ) : essayError || essayText === undefined ? (
                                    <div className="flex flex-wrap items-center gap-3">
                                        <p className="text-[14px] text-muted-foreground">{t("Couldn’t load your submitted essay.")}</p>
                                        <Button type="button" variant="brand-outline" onClick={onRetryEssay}>
                                            {t("Try again")}
                                        </Button>
                                    </div>
                                ) : (
                                    <p dir="ltr" lang="en" className="max-h-[min(60vh,640px)] overflow-y-auto whitespace-pre-wrap break-words text-[14px] leading-7 text-foreground sm:text-[15px]">
                                        {essayText}
                                    </p>
                                )}
                            </div>
                        </details>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
                            {FEEDBACK_COPY.criteria.map(({ key, name }) => (
                                <CriterionCard
                                    key={key}
                                    name={name}
                                    icon={CRITERION_ICONS[key]}
                                    feedback={feedback.criteria[key]}
                                />
                            ))}
                        </div>

                        <div className="flex flex-wrap gap-3 pt-1">
                            <Button asChild variant="gradient" className="h-[52px] rounded-full px-7">
                                <Link href={WRITING_PATHS.HOME}>
                                    <RotateCcw className="size-[18px]" aria-hidden="true" />
                                    {FEEDBACK_COPY.actions.another}
                                </Link>
                            </Button>
                            <Button asChild variant="brand-outline" className="h-[52px] rounded-full px-7">
                                <Link href={WRITING_PATHS.ESSAYS}>
                                    <FileText className="size-[18px]" aria-hidden="true" />
                                    {FEEDBACK_COPY.actions.essays}
                                </Link>
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
