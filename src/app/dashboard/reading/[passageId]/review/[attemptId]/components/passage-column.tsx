"use client";

import { useCopy, useTranslate } from "@/i18n/language";
import { Fragment, useId, useState } from "react";
import type { ReadingVocabulary, ReviewPassage } from "@/app/dashboard/reading/_shared/types";
import { cn } from "@/lib/utils";
import { LoaderCircle, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAddVocabularyCardMutation, useDeleteVocabularyCardMutation } from "@/app/dashboard/vocabulary/api/vocabulary.queries";
import { createReviewCopy } from "../constants/review";
import { buildSegments } from "../lib/segments";
import { splitVocabularyText } from "../lib/vocabulary-text";
import type { ReviewQuestionModel } from "../types";

const MOCK_PASSAGE_IMAGES: Record<string, string> = {
    "cooling-cities": "/images/Reading/img_cooling_cities.jpg",
    "history-of-tea": "/images/Reading/img_history_of_tea.jpg",
    "history-of-timekeeping": "/images/Reading/img_timekeeping.jpg",
    "urban-beekeeping": "/images/Reading/img_urban_beekeeping.jpg",
};

function PassagePanel({
    passage,
    active,
    focusTick,
}: {
    passage: ReviewPassage;
    active: ReviewQuestionModel | null;
    focusTick: number;
}) {
    const t = useTranslate();
    const titleId = useId();
    const highlight = active && active.passageId === passage.id ? active : null;
    const [selectedWord, setSelectedWord] = useState<ReadingVocabulary | null>(null);
    const [saveOverride, setSaveOverride] = useState<{ vocabularyId: string; cardId: string | null; saved: boolean } | null>(null);
    const addCard = useAddVocabularyCardMutation();
    const deleteCard = useDeleteVocabularyCardMutation();
    const saved = selectedWord && saveOverride?.vocabularyId === selectedWord.id
        ? saveOverride.saved
        : Boolean(selectedWord?.isSaved || selectedWord?.cardId);
    const savedCardId = selectedWord && saveOverride?.vocabularyId === selectedWord.id
        ? saveOverride.cardId
        : selectedWord?.cardId ?? null;

    async function saveSelectedWord() {
        if (!selectedWord || !highlight) return;
        const result = await addCard.mutateAsync({
            vocabularyId: selectedWord.id,
            sourceQuestionId: highlight.id,
            mockSource: {
                passageId: passage.id,
                title: passage.title,
                imageUrl: MOCK_PASSAGE_IMAGES[passage.id] ?? null,
            },
        });
        setSaveOverride({ vocabularyId: selectedWord.id, cardId: result.id, saved: true });
    }

    async function removeSelectedWord() {
        if (!savedCardId || !selectedWord) return;
        await deleteCard.mutateAsync(savedCardId);
        setSaveOverride({ vocabularyId: selectedWord.id, cardId: null, saved: false });
    }

    return (
        <section dir="ltr" lang="en"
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
                    <h2 dir="ltr" lang="en" id={titleId} className="text-[22px] leading-[30px] font-bold text-foreground">
                        {passage.title}
                    </h2>
                </div>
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
                                    className="scroll-mt-24 bg-yellow-300 text-amber-950 motion-safe:animate-evidence-flash"
                                >
                                    {splitVocabularyText(segment.text, highlight?.vocabulary ?? []).map((part, partIndex) => part.word ? (
                                        <button
                                            key={`${partIndex}-${part.text}`}
                                            type="button"
                                            onClick={() => setSelectedWord(part.word ?? null)}
                                            aria-haspopup="dialog"
                                            className="mx-0.5 rounded-sm underline decoration-dotted underline-offset-2 outline-none transition-colors hover:bg-amber-200/80 focus-visible:ring-2 focus-visible:ring-amber-800"
                                        >
                                            {part.text}
                                        </button>
                                    ) : <span key={`${partIndex}-${part.text}`}>{part.text}</span>)}
                                </mark>
                            ) : (
                                <Fragment key={index}>{segment.text}</Fragment>
                            ),
                        )}
                    </p>
                );
            })}
            <Dialog open={selectedWord !== null} onOpenChange={(open) => { if (!open) setSelectedWord(null); }}>
                <DialogContent className="max-h-[85vh] overflow-y-auto rounded-[24px] sm:max-w-lg">
                    {selectedWord && <>
                        <DialogHeader className="pr-6 text-start">
                            <DialogTitle className="text-2xl font-bold">{selectedWord.word}</DialogTitle>
                            <DialogDescription>{selectedWord.paraphrase || t("Word from this reading question")}</DialogDescription>
                        </DialogHeader>
                        <div className="rounded-2xl bg-muted/60 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{t("In context")}</p>
                            <p className="mt-1.5 text-sm leading-6 text-foreground" dir="ltr" lang="en">{selectedWord.contextSentence}</p>
                        </div>
                        {(addCard.isError || deleteCard.isError) && <p className="text-sm text-destructive" role="alert">{t("Couldn’t update this word card. Please try again.")}</p>}
                        <DialogFooter>
                            {saved ? (
                                <Button type="button" variant="outline" disabled={!savedCardId || deleteCard.isPending} className="text-destructive hover:text-destructive" onClick={() => void removeSelectedWord().catch(() => undefined)}>
                                    {deleteCard.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
                                    {t("Remove from Word Cards")}
                                </Button>
                            ) : (
                                <Button type="button" variant="gradient" disabled={!selectedWord.isActive || addCard.isPending} onClick={() => void saveSelectedWord().catch(() => undefined)}>
                                    {addCard.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
                                    {t("Save to Word Cards")}
                                </Button>
                            )}
                        </DialogFooter>
                    </>}
                </DialogContent>
            </Dialog>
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
    const REVIEW_COPY = useCopy(createReviewCopy);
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
                    <ul dir="ltr" lang="en" className="flex flex-col gap-2">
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
