"use client";

import { useTranslate } from "@/i18n/language";

import { useCopy } from "@/i18n/language";
import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { Check, LoaderCircle, Minus, Plus, Trash2, X, type LucideIcon } from "lucide-react";
import type { ReadingVocabulary, ReviewPassage, ReviewStatus } from "@/app/dashboard/reading/_shared/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useAddVocabularyCardMutation, useDeleteVocabularyCardMutation } from "@/app/dashboard/vocabulary/api/vocabulary.queries";
import { createReviewCopy } from "../constants/review";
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
    passage?: ReviewPassage;
};

const MOCK_PASSAGE_IMAGES: Record<string, string> = {
    "cooling-cities": "/images/Reading/img_cooling_cities.jpg",
    "history-of-tea": "/images/Reading/img_history_of_tea.jpg",
    "history-of-timekeeping": "/images/Reading/img_timekeeping.jpg",
    "urban-beekeeping": "/images/Reading/img_urban_beekeeping.jpg",
};

function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function QuestionCard({ question, active, onShowEvidence, passage }: QuestionCardProps) {
    const t = useTranslate();
    const REVIEW_COPY = useCopy(createReviewCopy);
    const retryNoteId = useId();
    const [selectedWord, setSelectedWord] = useState<ReadingVocabulary | null>(null);
    const [saveOverride, setSaveOverride] = useState<{ vocabularyId: string; cardId: string | null; saved: boolean } | null>(null);
    const addCard = useAddVocabularyCardMutation();
    const deleteCard = useDeleteVocabularyCardMutation();
    const { Icon, style } = { ...STATUS[question.status] };
    const missed = question.status !== "correct";
    const hasEvidence = question.evidence.length > 0;
    const multiple = question.correctLabels.length > 1;

    const saved = selectedWord && saveOverride?.vocabularyId === selectedWord.id
        ? saveOverride.saved
        : Boolean(selectedWord?.isSaved || selectedWord?.cardId);
    const savedCardId = selectedWord && saveOverride?.vocabularyId === selectedWord.id
        ? saveOverride.cardId
        : selectedWord?.cardId ?? null;

    const promptParts = useMemo(() => {
        const words = question.vocabulary ?? [];
        if (!words.length) return [{ key: "prompt", text: question.prompt, word: undefined }];
        const wordMap = new Map(words.map((word) => [word.word.toLocaleLowerCase(), word]));
        const pattern = new RegExp(`\\b(${words.map((word) => escapeRegExp(word.word)).join("|")})\\b`, "gi");
        return question.prompt.split(pattern).map((part, index) => ({
            key: `${index}-${part}`,
            text: part,
            word: wordMap.get(part.toLocaleLowerCase()),
        }));
    }, [question.prompt, question.vocabulary]);

    async function saveSelectedWord() {
        if (!selectedWord) return;
        const result = await addCard.mutateAsync({
            vocabularyId: selectedWord.id,
            sourceQuestionId: question.id,
            mockSource: passage ? {
                passageId: passage.id,
                title: passage.title,
                imageUrl: MOCK_PASSAGE_IMAGES[passage.id] ?? null,
            } : undefined,
        });
        setSaveOverride({ vocabularyId: selectedWord.id, cardId: result.id, saved: true });
    }

    async function removeSelectedWord() {
        if (!savedCardId) return;
        await deleteCard.mutateAsync(savedCardId);
        setSaveOverride({ vocabularyId: selectedWord?.id ?? "", cardId: null, saved: false });
    }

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

            <h3 dir="ltr" lang="en" className="text-[19px] leading-[27px] font-semibold text-foreground">
                {promptParts.map((part) => part.word ? (
                    <button key={part.key} type="button" className="mx-0.5 rounded-md bg-primary/10 px-1 text-primary underline decoration-primary/35 decoration-dotted underline-offset-4 outline-none transition hover:bg-primary/15 focus-visible:ring-2 focus-visible:ring-primary" onClick={() => setSelectedWord(part.word ?? null)} aria-haspopup="dialog">
                        {part.text}
                    </button>
                ) : <span key={part.key}>{part.text}</span>)}
            </h3>

            <Dialog open={selectedWord !== null} onOpenChange={(open) => { if (!open) setSelectedWord(null); }}>
                <DialogContent className="max-h-[85vh] overflow-y-auto rounded-[24px] sm:max-w-lg">
                    {selectedWord && <>
                        <DialogHeader className="pr-6 text-start">
                            <span className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-primary">{t("Question")} {question.number} {t("· vocabulary")}</span>
                            <DialogTitle className="text-2xl font-bold">{selectedWord.word}</DialogTitle>
                            <DialogDescription>{selectedWord.paraphrase || t("Word from this reading question")}</DialogDescription>
                        </DialogHeader>
                        <div className="rounded-2xl bg-muted/60 p-4">
                            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{t("In context")}</p>
                            <p className="mt-1.5 text-sm leading-6 text-foreground" dir="ltr" lang="en">{selectedWord.contextSentence}</p>
                        </div>
                        <DialogFooter className="flex-row justify-between sm:justify-between">
                            {saved ? (
                                <Button type="button" variant="outline" disabled={!savedCardId || deleteCard.isPending} className="text-destructive hover:text-destructive" onClick={() => void removeSelectedWord().catch(() => undefined)}>
                                    {deleteCard.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />} {t("Remove from Word Cards")}
                                </Button>
                            ) : (
                                <Button type="button" variant="gradient" disabled={!selectedWord.isActive || addCard.isPending} onClick={() => void saveSelectedWord().catch(() => undefined)}>
                                    {addCard.isPending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} {t("Save to Word Cards")}
                                </Button>
                            )}
                        </DialogFooter>
                        {(addCard.isError || deleteCard.isError) && <p className="text-sm text-destructive" role="alert">{t("Couldn’t update this word card. Please try again.")}</p>}
                        {!selectedWord.isActive && !saved && <p className="text-sm text-muted-foreground">{t("This word is no longer available to save.")}</p>}
                    </>}
                </DialogContent>
            </Dialog>

            <dl className="flex flex-col gap-1.5 text-[14px] leading-[21px]">
                <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">{REVIEW_COPY.yourAnswer}</dt>
                    <dd dir="auto" className="min-w-0 font-semibold break-words text-foreground">
                        {question.yourAnswer ?? REVIEW_COPY.notAnswered}
                    </dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">
                        {multiple ? REVIEW_COPY.acceptedAnswers : REVIEW_COPY.correctAnswer}
                    </dt>
                    <dd dir="auto" className="min-w-0 font-semibold break-words text-foreground">
                        {question.correctLabels.join(" / ")}
                    </dd>
                </div>
            </dl>

            {question.explanation && (
                <div className="flex flex-col gap-1 rounded-frame bg-primary-soft p-4">
                    <p className="text-[13px] leading-[1.4] font-semibold text-primary">
                        {REVIEW_COPY.explanation}
                    </p>
                    <p dir="ltr" lang="en" className="text-[14px] leading-[22px] whitespace-pre-line text-foreground">
                        {question.explanation}
                    </p>
                </div>
            )}

            {question.unspecifiedPart && (
                <div className="flex flex-col gap-1 rounded-frame bg-warning-soft p-4">
                    <p className="text-[13px] leading-[1.4] font-semibold text-warning-soft-foreground">
                        {REVIEW_COPY.unspecifiedPart}
                    </p>
                    <p dir="ltr" lang="en" className="text-[14px] leading-[22px] whitespace-pre-line text-foreground">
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
