"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight, BookOpen, Check, Layers3, LoaderCircle, RotateCcw, Search, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeleteVocabularyCardMutation, useVocabularyCardsQuery } from "@/app/dashboard/vocabulary/api/vocabulary.queries";

function displayDate(value?: string | null) {
    if (!value) return "—";
    const date = new Date(value.length === 10 ? `${value}T00:00:00` : value);
    return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
}

export function WordCardsLibrary() {
    const query = useVocabularyCardsQuery();
    const deleteCard = useDeleteVocabularyCardMutation();
    const [revealed, setRevealed] = useState<string[]>([]);
    const [search, setSearch] = useState("");

    if (query.isPending) {
        return <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground" role="status"><LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Loading your cards…</div>;
    }

    if (query.isError) {
        return (
            <section className="flex flex-col items-center rounded-[24px] border border-border bg-card px-6 py-14 text-center">
                <p className="text-lg font-bold">Your word cards couldn’t be loaded</p>
                <p className="mt-2 text-sm text-muted-foreground">Check your connection and try again.</p>
                <Button type="button" variant="outline" className="mt-5" onClick={() => void query.refetch()}>Try again</Button>
            </section>
        );
    }

    const cards = query.data ?? [];

    if (cards.length === 0) {
        return (
            <section className="relative overflow-hidden rounded-[26px] border border-border bg-card px-6 py-14 text-center sm:px-10">
                <div className="pointer-events-none absolute -right-10 -top-20 size-56 rounded-full bg-primary/[0.07] blur-3xl" />
                <div className="relative mx-auto grid size-14 place-items-center rounded-[20px] bg-primary/[0.09] text-primary"><Layers3 className="size-6" aria-hidden="true" /></div>
                <h2 className="relative mt-5 text-xl font-bold">Your word library is ready when you are</h2>
                <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Save words while reviewing a Reading attempt. They’ll appear here with their meaning, context and review level.</p>
                <Button asChild variant="gradient" className="relative mt-6"><Link href="/dashboard/reading">Explore Reading <ArrowRight className="size-4" aria-hidden="true" /></Link></Button>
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-border bg-card px-5 py-4">
                <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-2xl bg-primary/[0.08] text-primary"><BookOpen className="size-5" aria-hidden="true" /></span>
                    <div><p className="text-sm font-bold">Your collection</p><p className="text-xs text-muted-foreground">{cards.length} {cards.length === 1 ? "card" : "cards"} saved</p></div>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full bg-primary/[0.07] px-3 py-1.5 text-xs font-semibold text-primary"><Sparkles className="size-3.5" aria-hidden="true" /> Click a card to reveal its meaning</div>
            </div>

            <div className="relative w-full max-w-xl">
                <label htmlFor="word-card-search" className="sr-only">Search word cards</label>
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                    id="word-card-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search words, meanings, or context…"
                    className="h-12 w-full rounded-2xl border border-border bg-card pl-11 pr-11 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
                />
            </div>

            {filteredCards.length === 0 ? (
                <div className="rounded-[22px] border border-dashed border-border bg-card px-6 py-12 text-center">
                    <p className="font-semibold">No matching word cards</p>
                    <p className="mt-1 text-sm text-muted-foreground">Try another word, meaning, or phrase.</p>
                    <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => setSearch("")}>Clear search</Button>
                </div>
            ) : <ul aria-label="Your word cards" className="flex flex-wrap justify-center gap-4">
                {filteredCards.map((card, index) => {
                    const isRevealed = revealed.includes(card.id);
                    const meaning = card.meaning?.trim();
                    const paraphrase = card.paraphrase?.trim();
                    const flipCard = () => setRevealed((current) => isRevealed ? current.filter((id) => id !== card.id) : [...current, card.id]);
                    return (
                        <li key={card.id} className="w-full max-w-[300px]">
                            <div className="flex flex-col gap-2">
                            <div className="relative h-[360px] w-full [perspective:1200px]">
                                <div className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] motion-reduce:transition-none" style={{ transform: isRevealed ? "rotateY(180deg)" : "rotateY(0deg)" }}>
                                <button type="button" aria-hidden={isRevealed} tabIndex={isRevealed ? -1 : 0} aria-label={`Reveal meaning for ${card.word}`} aria-pressed={false} onClick={flipCard} style={{ pointerEvents: isRevealed ? "none" : "auto" }} className="group absolute inset-0 flex h-full w-full flex-col overflow-hidden rounded-[24px] border border-border bg-card text-left shadow-[0_12px_34px_-26px_rgba(29,39,71,0.5)] outline-none transition hover:border-primary/25 hover:shadow-[0_18px_38px_-26px_rgba(29,39,71,0.55)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 [backface-visibility:hidden]">
                                            {card.mockSource?.imageUrl && (
                                                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                                                    <Image
                                                        src={card.mockSource.imageUrl}
                                                        alt=""
                                                        fill
                                                        sizes="300px"
                                                        className="scale-[1.14] object-cover object-[68%_34%] opacity-40"
                                                        style={{
                                                            maskImage: "radial-gradient(ellipse 72% 66% at 68% 36%, #000 12%, transparent 100%)",
                                                            WebkitMaskImage: "radial-gradient(ellipse 72% 66% at 68% 36%, #000 12%, transparent 100%)",
                                                        }}
                                                    />
                                                </div>
                                            )}
                                            <div className="relative z-10 flex items-center justify-between bg-gradient-to-r from-card/90 via-card/75 to-card/55 px-5 py-4">
                                                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Card {String(index + 1).padStart(2, "0")}</span>
                                                <span className="rounded-full border border-border bg-card/80 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">Level {card.leitnerBox}</span>
                                            </div>
                                            <div className="relative z-10 flex flex-1 flex-col p-6">
                                                <span className="text-xs font-semibold text-muted-foreground">Reading vocabulary</span>
                                                <h2 className="mt-4 break-words text-[32px] leading-9 font-bold tracking-[-0.04em]">{card.word}</h2>
                                                <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
                                                    <span>Think of its meaning</span>
                                                    <span className="inline-flex items-center gap-1.5 font-semibold text-primary"><RotateCcw className="size-3.5" aria-hidden="true" /> Flip card</span>
                                                </div>
                                            </div>
                                </button>
                                <div aria-hidden={!isRevealed} style={{ transform: "rotateY(180deg)", pointerEvents: isRevealed ? "auto" : "none", WebkitOverflowScrolling: "touch" }} className="absolute inset-0 flex h-full flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain touch-pan-y rounded-[24px] border border-primary/25 bg-card shadow-[0_18px_38px_-26px_rgba(29,39,71,0.55)] [backface-visibility:hidden] [scrollbar-gutter:stable]">
                                            <div className="flex shrink-0 items-center justify-between bg-primary/[0.08] px-5 py-4">
                                                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-primary"><Check className="size-3.5" aria-hidden="true" /> Meaning & details</span>
                                                <span className="rounded-full border border-border bg-card/80 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">Level {card.leitnerBox}</span>
                                            </div>
                                            <div className="flex shrink-0 flex-col p-5">
                                                <h2 className="text-xl font-bold tracking-[-0.02em]">{card.word}</h2>
                                                <div className="mt-3 space-y-3">
                                                    <div>
                                                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Meaning</p>
                                                        <p className="mt-1 text-sm leading-5 font-semibold">{meaning || paraphrase || "Meaning not available yet"}</p>
                                                    </div>
                                                    {paraphrase && meaning && paraphrase.toLocaleLowerCase() !== meaning.toLocaleLowerCase() && (
                                                        <div>
                                                            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Paraphrase</p>
                                                            <p className="mt-1 text-sm leading-5">{paraphrase}</p>
                                                        </div>
                                                    )}
                                                    <div className="rounded-2xl bg-muted/55 px-3.5 py-3">
                                                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">Context sentence</p>
                                                        <p className="mt-1 text-[13px] leading-5">{card.contextSentence || "No context sentence available."}</p>
                                                    </div>
                                                </div>
                                                <div className="mt-auto grid grid-cols-2 gap-2 pt-3 text-[11px]">
                                                    <div className="rounded-xl border border-border px-3 py-2"><p className="text-muted-foreground">Next review</p><p className="mt-0.5 font-semibold">{displayDate(card.dueDate)}</p></div>
                                                    <div className="rounded-xl border border-border px-3 py-2"><p className="text-muted-foreground">Correct streak</p><p className="mt-0.5 font-semibold">{card.streakCorrect}</p></div>
                                                    <div className="rounded-xl border border-border px-3 py-2"><p className="text-muted-foreground">Added</p><p className="mt-0.5 font-semibold">{displayDate(card.createdAt)}</p></div>
                                                    <div className="rounded-xl border border-border px-3 py-2"><p className="text-muted-foreground">Source</p><p className="mt-0.5 font-semibold">{card.sourceQuestionId ? "Reading question" : "Word library"}</p></div>
                                                </div>
                                                <button type="button" tabIndex={isRevealed ? 0 : -1} onClick={flipCard} className="mt-3 flex items-center gap-1.5 self-start text-xs font-semibold text-primary outline-none focus-visible:underline"><RotateCcw className="size-3.5" aria-hidden="true" /> Show the word</button>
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
                                    aria-label={`Delete ${card.word} card`}
                                >
                                    {deleteCard.isPending && deleteCard.variables === card.id ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> : <Trash2 className="size-3.5" aria-hidden="true" />}
                                    Delete card
                                </Button>
                            </div>
                        </li>
                    );
                })}
            </ul>}
            {deleteCard.isError && <p className="text-center text-sm text-destructive" role="alert">That card couldn’t be deleted. Please try again.</p>}
        </div>
    );
}
