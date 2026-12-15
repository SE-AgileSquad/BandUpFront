"use client";

import { useTranslate } from "@/i18n/language";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Layers3, LoaderCircle, RotateCcw, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeleteVocabularyCardMutation, useVocabularyCardsQuery } from "@/app/dashboard/vocabulary/api/vocabulary.queries";
import { SeededPattern } from "@/components/seeded-pattern";

export function WordCardsLibrary() {
    const t = useTranslate();
    const query = useVocabularyCardsQuery();
    const deleteCard = useDeleteVocabularyCardMutation();
    const [revealed, setRevealed] = useState<string[]>([]);
    const [search, setSearch] = useState("");

    if (query.isPending) {
        return <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground" role="status"><LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> {t("Loading your cards…")}</div>;
    }

    if (query.isError) {
        return (
            <section className="flex flex-col items-center rounded-[24px] border border-border bg-card px-6 py-14 text-center">
                <p className="text-lg font-bold">{t("Your word cards couldn’t be loaded")}</p>
                <p className="mt-2 text-sm text-muted-foreground">{t("Check your connection and try again.")}</p>
                <Button type="button" variant="outline" className="mt-5" onClick={() => void query.refetch()}>{t("Try again")}</Button>
            </section>
        );
    }

    const cards = query.data ?? [];

    if (cards.length === 0) {
        return (
            <section className="relative overflow-hidden rounded-[26px] border border-border bg-card px-6 py-14 text-center sm:px-10">
                <div className="pointer-events-none absolute -right-10 -top-20 size-56 rounded-full bg-primary/[0.07] blur-3xl" />
                <div className="relative mx-auto grid size-14 place-items-center rounded-[20px] bg-primary/[0.09] text-primary"><Layers3 className="size-6" aria-hidden="true" /></div>
                <h2 className="relative mt-5 text-xl font-bold">{t("Your word library is ready when you are")}</h2>
                <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{t("Save words while reviewing a Reading attempt. They’ll appear here with their meaning, context and review level.")}</p>
                <Button asChild variant="gradient" className="relative mt-6"><Link href="/dashboard/reading">{t("Explore Reading")} <ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
            </section>
        );
    }

    const term = search.trim().toLocaleLowerCase();
    const filteredCards = term ? cards.filter((card) => [
        card.word,
        card.meaning,
        card.paraphrase,
        card.contextSentence,
        card.mockSource?.title,
    ].some((value) => value?.toLocaleLowerCase().includes(term))) : cards;

    return (
        <div className="flex flex-col gap-5">
            <div className="relative w-full max-w-xl">
                <label htmlFor="word-card-search" className="sr-only">{t("Search word cards")}</label>
                <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                    id="word-card-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t("Search words, meanings, or context")}
                    className="h-12 w-full rounded-2xl border border-border bg-card pl-11 pr-11 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                />
            </div>

            {filteredCards.length === 0 ? (
                <div className="rounded-[22px] border border-dashed border-border bg-card px-6 py-12 text-center">
                    <p className="font-semibold">{t("No matching word cards")}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{t("Try another word, meaning, or phrase.")}</p>
                    <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setSearch("")}>{t("Clear search")}</Button>
                </div>
            ) : <ul aria-label={t("Your word cards")} className="flex flex-wrap justify-start gap-4">
                {filteredCards.map((card, index) => {
                    const isRevealed = revealed.includes(card.id);
                    const meaning = card.meaning?.trim();
                    const flipCard = () => setRevealed((current) => isRevealed ? current.filter((id) => id !== card.id) : [...current, card.id]);
                    return (
                        <li key={card.id} className="w-full max-w-[250px]">
                            <div className="flex flex-col gap-2">
                            <div className="relative w-full [perspective:1200px]">
                                <div className="relative grid w-full transition-transform duration-700 [transform-style:preserve-3d] motion-reduce:transition-none" style={{ transform: isRevealed ? "rotateY(180deg)" : "rotateY(0deg)" }}>
                                <button type="button" aria-hidden={isRevealed} tabIndex={isRevealed ? -1 : 0} aria-label={t("Reveal meaning for {0}", card.word)} aria-pressed={false} onClick={flipCard} style={{ pointerEvents: isRevealed ? "none" : "auto" }} className="group relative col-start-1 row-start-1 flex min-h-[350px] w-full flex-col overflow-hidden rounded-[24px] border border-border bg-card text-start shadow-[0_12px_34px_-26px_rgba(29,39,71,0.5)] outline-none transition hover:border-primary/25 hover:shadow-[0_18px_38px_-26px_rgba(29,39,71,0.55)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 [backface-visibility:hidden]">
                                            <SeededPattern seed={card.word} id={card.id} />
                                            <div className="relative z-10 flex items-center justify-between bg-gradient-to-r from-card/90 via-card/75 to-card/55 px-5 py-4">
                                                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{t("Card")} {String(index + 1).padStart(2, "0")}</span>
                                                <span className="rounded-full border border-border bg-card/80 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{t("Level")} {card.leitnerBox}</span>
                                            </div>
                                            <div className="relative z-10 flex flex-1 flex-col p-6">
                                                <span className="text-xs font-semibold text-muted-foreground">{t("Reading vocabulary")}</span>
                                                <h2 dir="ltr" lang="en" className="mt-4 break-words text-[32px] leading-9 font-bold tracking-[-0.04em]">{card.word}</h2>
                                                <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                                                    <span>{t("Think of its meaning")}</span>
                                                    <span className="inline-flex items-center gap-1.5 font-semibold text-primary"><RotateCcw className="size-3.5" aria-hidden="true" /> {t("Flip card")}</span>
                                                </div>
                                            </div>
                                </button>
                                <div aria-hidden={!isRevealed} style={{ transform: "rotateY(180deg)", pointerEvents: isRevealed ? "auto" : "none" }} className="col-start-1 row-start-1 flex min-h-[350px] flex-col rounded-[24px] border border-primary/25 bg-card shadow-[0_18px_38px_-26px_rgba(29,39,71,0.55)] [backface-visibility:hidden]">
                                    <div className="flex flex-1 flex-col gap-4 p-5">
                                        <section>
                                            <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{t("Meaning")}</h3>
                                            <p className="mt-1 text-sm leading-5 font-semibold">{meaning || "Meaning not available yet"}</p>
                                        </section>
                                        <section className="rounded-2xl bg-muted/55 px-3.5 py-3">
                                            <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Context sentence</h3>
                                            <p className="mt-1 text-[13px] leading-5" dir="auto">{card.contextSentence || t("No context sentence available.")}</p>
                                        </section>
                                        <button type="button" tabIndex={isRevealed ? 0 : -1} onClick={flipCard} className="mt-auto flex items-center gap-1.5 self-start text-xs font-semibold text-primary outline-none focus-visible:underline">
                                            <RotateCcw className="size-3.5" aria-hidden="true" /> {t("Show the word")}
                                        </button>
                                    </div>
                                </div>
                                </div>
                            </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="self-end rounded-full text-muted-foreground hover:border-destructive/40 hover:text-destructive"
                                    disabled={deleteCard.isPending}
                                    onClick={() => void deleteCard.mutateAsync(card.id).then(() => setRevealed((current) => current.filter((id) => id !== card.id))).catch(() => undefined)}
                                    aria-label={t("Delete {0} card", card.word)}
                                >
                                    {deleteCard.isPending && deleteCard.variables === card.id ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> : <Trash2 className="size-3.5" aria-hidden="true" />}
                                    {t("Delete card")}
                                </Button>
                            </div>
                        </li>
                    );
                })}
            </ul>}
            {deleteCard.isError && <p className="text-center text-sm text-destructive" role="alert">{t("That card couldn’t be deleted. Please try again.")}</p>}
        </div>
    );
}
