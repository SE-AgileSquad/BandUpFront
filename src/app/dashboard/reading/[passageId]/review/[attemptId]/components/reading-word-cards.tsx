"use client";

import { useTranslate } from "@/i18n/language";

import { useMemo, useState } from "react";
import type { ReadingVocabulary, ReviewPassage } from "@/app/dashboard/reading/_shared/types";
import { BookOpen, Check, CircleHelp, LoaderCircle, Plus, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReviewQuestionModel } from "../types";
import { useAddVocabularyCardMutation, useDeleteVocabularyCardMutation, useVocabularyCardsQuery } from "@/app/dashboard/vocabulary/api/vocabulary.queries";

type Props = { questions: ReviewQuestionModel[]; passages: ReviewPassage[] };

const MOCK_PASSAGE_IMAGES: Record<string, string> = {
    "cooling-cities": "/images/Reading/img_cooling_cities.jpg",
    "history-of-tea": "/images/Reading/img_history_of_tea.jpg",
    "history-of-timekeeping": "/images/Reading/img_timekeeping.jpg",
    "urban-beekeeping": "/images/Reading/img_urban_beekeeping.jpg",
};

export function ReadingWordCards({ questions, passages }: Props) {
    const t = useTranslate();
    const cardsQuery = useVocabularyCardsQuery();
    const addCard = useAddVocabularyCardMutation();
    const deleteCard = useDeleteVocabularyCardMutation();
    const [addedIds, setAddedIds] = useState<string[]>([]);
    const [removedIds, setRemovedIds] = useState<string[]>([]);
    const [addingIds, setAddingIds] = useState<Set<string>>(() => new Set());
    const words = useMemo(() => {
        const byId = new Map<string, ReadingVocabulary & { questionId: string; questionNumber: number; passageId: string | null }>();
        for (const question of questions) {
            for (const word of question.vocabulary ?? []) {
                const current = byId.get(word.id);
                if (!current) byId.set(word.id, {
                    ...word,
                    questionId: question.id,
                    questionNumber: question.number,
                    passageId: question.passageId,
                });
            }
        }
        return [...byId.values()];
    }, [questions]);
    const savedIds = new Set([
        ...(cardsQuery.data ?? []).map((card) => card.vocabularyId).filter((id): id is string => Boolean(id)),
        ...addedIds,
    ]);

    async function save(word: (typeof words)[number]) {
        setAddingIds((current) => new Set(current).add(word.id));
        const passage = passages.find((entry) => entry.id === word.passageId);
        try {
            await addCard.mutateAsync({
                vocabularyId: word.id,
                sourceQuestionId: word.questionId,
                mockSource: passage ? {
                    passageId: passage.id,
                    title: passage.title,
                    imageUrl: MOCK_PASSAGE_IMAGES[passage.id] ?? null,
                } : undefined,
            });
            setRemovedIds((current) => current.filter((id) => id !== word.id));
            setAddedIds((current) => current.includes(word.id) ? current : [...current, word.id]);
        } finally {
            setAddingIds((current) => {
                const next = new Set(current);
                next.delete(word.id);
                return next;
            });
        }
    }

    async function remove(word: (typeof words)[number], cardId: string) {
        await deleteCard.mutateAsync(cardId);
        setAddedIds((current) => current.filter((id) => id !== word.id));
        setRemovedIds((current) => current.includes(word.id) ? current : [...current, word.id]);
    }

    return (
        <section className="overflow-hidden rounded-[24px] border border-border bg-card shadow-[0_12px_36px_-28px_rgba(29,39,71,0.35)]">
            <div className="relative overflow-hidden border-b border-border bg-gradient-to-br from-primary/[0.08] via-card to-card px-5 py-6 sm:px-7 sm:py-7">
                <div className="pointer-events-none absolute -right-8 -top-16 h-44 w-44 rounded-full bg-primary/[0.07] blur-2xl" />
                <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <div className="max-w-xl">
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3 py-1 text-xs font-semibold text-primary">
                            <Sparkles className="size-3.5" aria-hidden="true" />
                            {t("BUILD YOUR VOCABULARY")}
                        </div>
                        <h2 className="text-[22px] leading-7 font-bold tracking-[-0.03em] sm:text-[26px]">{t("Words from this reading")}</h2>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {t("Save useful words from the passage and review them later with spaced practice.")}
                        </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-border bg-card/85 px-4 py-3">
                        <BookOpen className="size-4 text-primary" aria-hidden="true" />
                        <span className="text-sm font-semibold">{words.length} {words.length === 1 ? t("word") : t("words")}</span>
                        <span className="text-sm text-muted-foreground">mapped</span>
                    </div>
                </div>
            </div>

            <div className="p-4 sm:p-6">
                {cardsQuery.isPending ? (
                    <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground" role="status">
                        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> {t("Loading your word cards…")}
                    </div>
                ) : cardsQuery.isError ? (
                    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-5 py-10 text-center">
                        <CircleHelp className="size-6 text-muted-foreground" aria-hidden="true" />
                        <p className="text-sm font-semibold">{t("Your saved cards couldn’t be loaded")}</p>
                        <Button type="button" variant="outline" size="sm" onClick={() => void cardsQuery.refetch()}>{t("Try again")}</Button>
                    </div>
                ) : words.length === 0 ? (
                    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-5 py-12 text-center">
                        <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-primary/[0.08] text-primary"><BookOpen className="size-5" aria-hidden="true" /></div>
                        <p className="text-base font-bold">{t("No words were linked to this reading")}</p>
                        <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">{t("Words selected by the content team will appear here after you submit a reading attempt.")}</p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {words.map((word, index) => {
                            const savedCard = cardsQuery.data?.find((card) => card.vocabularyId === word.id);
                            const cardId = savedCard?.id ?? word.cardId ?? null;
                            const saved = !removedIds.includes(word.id) && (word.isSaved || savedIds.has(word.id) || Boolean(word.cardId));
                            const busy = addingIds.has(word.id);
                            const removing = deleteCard.isPending && deleteCard.variables === cardId;
                            return (
                                <article key={word.id} className="group flex min-h-[260px] flex-col rounded-[20px] border border-border bg-background p-5 transition duration-200 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_16px_34px_-26px_rgba(29,39,71,0.45)] sm:p-6">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/[0.08] text-sm font-bold text-primary">{String(index + 1).padStart(2, "0")}</span>
                                            <div className="min-w-0">
                                                <h3 dir="ltr" lang="en" className="truncate text-[23px] leading-7 font-bold tracking-[-0.03em]">{word.word}</h3>
                                                {word.paraphrase && <p dir="ltr" lang="en" className="mt-0.5 truncate text-sm text-primary">{word.paraphrase}</p>}
                                            </div>
                                        </div>
                                        <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">Q{word.questionNumber}</span>
                                    </div>

                                    <div className="mt-5 flex-1 rounded-2xl bg-muted/55 px-4 py-3.5">
                                        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{t("In context")}</p>
                                        <p dir="ltr" lang="en" className="mt-1.5 text-sm leading-6">{word.contextSentence}</p>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-3">
                                        <span className="text-xs text-muted-foreground">{t("From question")} {word.questionNumber}</span>
                                        {saved ? (
                                            <div className="flex items-center gap-2">
                                                <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-500/10 px-3.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300"><Check className="size-4" aria-hidden="true" /> {t("Added")}</span>
                                                {cardId && <Button type="button" size="sm" variant="outline" disabled={deleteCard.isPending} className="rounded-full text-muted-foreground hover:border-destructive/40 hover:text-destructive" aria-label={t("Delete {0} card", word.word)} onClick={() => void remove(word, cardId).catch(() => undefined)}>{removing ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />} {t("Remove")}</Button>}
                                            </div>
                                        ) : !word.isActive ? (
                                            <span className="inline-flex h-9 items-center rounded-full bg-muted px-3.5 text-xs font-semibold text-muted-foreground">Unavailable</span>
                                        ) : (
                                            <Button type="button" size="sm" variant="gradient" disabled={busy} onClick={() => void save(word).catch(() => undefined)}>
                                                {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
                                                {t("Add card")}
                                            </Button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
                {addCard.isError && <p className="mt-4 text-sm text-destructive" role="alert">{t("That word couldn’t be added. Please try again.")}</p>}
                {deleteCard.isError && <p className="mt-4 text-sm text-destructive" role="alert">{t("That card couldn’t be deleted. Please try again.")}</p>}
                {cardsQuery.data && <p className="mt-5 text-center text-xs text-muted-foreground">{t("Saved cards start at Level 1 and are due the next day.")}</p>}
            </div>
        </section>
    );
}
