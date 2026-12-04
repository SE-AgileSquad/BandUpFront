import { Fragment, useId } from "react";
import type { ReviewPassage } from "@/app/dashboard/reading/_shared/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { REVIEW_COPY } from "../constants/review";
import { buildSegments } from "../lib/segments";
import type { ReviewQuestionModel } from "../types";

function WordCardsButton() {
    const noteId = useId();
    return (
        <>
            <Button
                type="button"
                variant="brand-outline"
                disabled
                aria-describedby={noteId}
                className="h-10 px-4 text-[14px]"
            >
                {REVIEW_COPY.wordCards}
            </Button>
            <span id={noteId} className="sr-only">
                {REVIEW_COPY.wordCardsUnavailable}
            </span>
        </>
    );
}

function PassagePanel({
    passage,
    active,
    focusTick,
}: {
    passage: ReviewPassage;
    active: ReviewQuestionModel | null;
    focusTick: number;
}) {
    const titleId = useId();
    const highlight = active && active.passageId === passage.id ? active : null;

    return (
        <section
            aria-labelledby={titleId}
            className="flex flex-col gap-[14px] rounded-card bg-passage p-5 lg:p-7"
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-2">
                    {passage.eyebrow && (
                        <span className="inline-flex self-start rounded-pill bg-primary-soft px-[10px] py-1 text-[11px] leading-[1.4] font-bold text-primary uppercase">
                            {passage.eyebrow}
                        </span>
                    )}
                    <h2 id={titleId} className="text-[22px] leading-[30px] font-bold text-foreground">
                        {passage.title}
                    </h2>
                </div>
                <WordCardsButton />
            </div>

            {passage.paragraphs.map((paragraph) => {
                const ranges = highlight
                    ? highlight.evidence.filter((item) => item.paragraph === paragraph.label)
                    : [];
                return (
                    <p
                        key={paragraph.label}
                        className="font-serif text-[18px] leading-[30px] text-foreground lg:text-[20px] lg:leading-[32px]"
                    >
                        <span className="font-semibold">{paragraph.label}. </span>
                        {buildSegments(paragraph.text, ranges).map((segment, index) =>
                            segment.mark ? (
                                <mark
                                    key={`${paragraph.label}-${index}-${focusTick}`}
                                    data-evidence-target
                                    className="scroll-mt-24 bg-yellow-300 text-foreground motion-safe:animate-evidence-flash"
                                >
                                    {segment.text}
                                </mark>
                            ) : (
                                <Fragment key={index}>{segment.text}</Fragment>
                            ),
                        )}
                    </p>
                );
            })}
        </section>
    );
}

type PassageColumnProps = {
    passages: ReviewPassage[];
    active: ReviewQuestionModel | null;
    focusTick: number;
    className?: string;
};

export function PassageColumn({ passages, active, focusTick, className }: PassageColumnProps) {
    return (
        <div className={cn("flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto", className)}>
            {active && active.paraphrases.length > 0 && (
                <section
                    aria-label={REVIEW_COPY.paraphrases(active.number)}
                    className="flex flex-col gap-3 rounded-card border border-border bg-card p-5"
                >
                    <h2 className="text-[13px] leading-[1.4] font-semibold text-muted-foreground">
                        {REVIEW_COPY.paraphrases(active.number)}
                    </h2>
                    <ul className="flex flex-col gap-2">
                        {active.paraphrases.map((pair) => (
                            <li
                                key={`${pair.passage}|${pair.question}`}
                                className="flex flex-wrap items-center gap-2 text-[13px] leading-[20px] font-medium"
                            >
                                <span className="rounded-chip bg-warning-soft px-3 py-1 text-warning-soft-foreground">
                                    {pair.passage}
                                </span>
                                <span aria-hidden className="text-muted-foreground">
                                    ↔
                                </span>
                                <span className="rounded-chip bg-primary-soft px-3 py-1 text-primary">
                                    {pair.question}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {passages.map((passage) => (
                <PassagePanel key={passage.id} passage={passage} active={active} focusTick={focusTick} />
            ))}
        </div>
    );
}
