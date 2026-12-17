"use client";

import { useTranslate } from "@/i18n/language";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, Layers3, LoaderCircle, RotateCcw, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDeleteVocabularyCardMutation, useVocabularyCardsQuery } from "@/app/dashboard/vocabulary/api/vocabulary.queries";
import { SeededPattern } from "@/components/seeded-pattern";
import { cn } from "@/lib/utils";

const MAX_SCALE = 1.6;

/** Where the card started, and where it is going. Measured once, at click time. */
type FocusedCard = {
    id: string;
    index: number;
    width: number; // size in the grid
    height: number;
    scale: number; // grid size -> focused size
    left: number; // final position in the viewport
    top: number;
    dx: number; // offset from final center back to the grid slot
    dy: number;
};

export function WordCardsLibrary() {
    const t = useTranslate();
    const query = useVocabularyCardsQuery();
    const deleteCard = useDeleteVocabularyCardMutation();
    const reduceMotion = useReducedMotion();
    const [focused, setFocused] = useState<FocusedCard | null>(null);
    const [hiddenIds, setHiddenIds] = useState<string[]>([]);
    const [mounted, setMounted] = useState(false);
    const [search, setSearch] = useState("");
    const slotRefs = useRef(new Map<string, HTMLButtonElement>());
    const backButtonRef = useRef<HTMLButtonElement>(null);
    const lastOpenedId = useRef<string | null>(null);

    const cards = query.data ?? [];
    const activeCard = focused ? cards.find((card) => card.id === focused.id) : undefined;
    const isOpen = Boolean(activeCard);
    const wasRemoved = hiddenIds.some((id) => !cards.some((card) => card.id === id));

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (!isOpen) return;
        const { overflow, paddingRight } = document.body.style;
        const scrollbar = window.innerWidth - document.documentElement.clientWidth;
        const openWidth = window.innerWidth;
        document.body.style.overflow = "hidden";
        document.body.style.paddingRight = `${scrollbar}px`;
        backButtonRef.current?.focus({ preventScroll: true });

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setFocused(null);
        };
        const onResize = () => {
            if (window.innerWidth !== openWidth) setFocused(null);
        };
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("resize", onResize);
        return () => {
            document.body.style.overflow = overflow;
            document.body.style.paddingRight = paddingRight;
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("resize", onResize);
        };
    }, [isOpen]);

    const openCard = (id: string, index: number) => {
        const slot = slotRefs.current.get(id);
        if (!slot) return;
        const rect = slot.getBoundingClientRect();
        const vw = document.documentElement.clientWidth;
        const vh = window.innerHeight;
        const scale = Math.min(MAX_SCALE, (vw - 32) / rect.width, (vh - 96) / rect.height);
        const width = rect.width * scale;
        const height = rect.height * scale;
        const left = (vw - width) / 2;
        const top = (vh - height - 48) / 2; // leave room for the delete button
        lastOpenedId.current = id;
        setHiddenIds((current) => [...current, id]);
        setFocused({
            id,
            index,
            width: rect.width,
            height: rect.height,
            scale,
            left,
            top,
            dx: rect.left + rect.width / 2 - (left + width / 2),
            dy: rect.top + rect.height / 2 - (top + height / 2),
        });
    };

    const removeCard = (id: string) => void deleteCard.mutateAsync(id).catch(() => undefined);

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

    const renderFront = (card: (typeof cards)[number], index: number) => (
        <>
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
        </>
    );

    const renderDelete = (card: (typeof cards)[number]) => (
        <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full bg-card text-muted-foreground hover:border-destructive/40 hover:text-destructive"
            disabled={deleteCard.isPending}
            onClick={() => removeCard(card.id)}
            aria-label={t("Delete {0} card", card.word)}
        >
            {deleteCard.isPending && deleteCard.variables === card.id ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> : <Trash2 className="size-3.5" aria-hidden="true" />}
            {t("Delete card")}
        </Button>
    );

    // One transition drives position, scale and rotation, so they stay in step.
    const transition = reduceMotion ? { duration: 0 } : { duration: 0.6, ease: [0.4, 0, 0.2, 1] as const };

    const cardVariants: Variants = focused ? {
        closed: (removed: boolean) => removed
            ? { opacity: 0, x: 0, y: 0, scale: 0.92, rotateY: 180, transition }
            : { opacity: 1, x: focused.dx, y: focused.dy, scale: 1 / focused.scale, rotateY: 0, transition },
        open: { opacity: 1, x: 0, y: 0, scale: 1, rotateY: 180, transition },
    } : {};
    const fadeVariants: Variants = { closed: { opacity: 0, transition }, open: { opacity: 1, transition } };

    // Faces are laid out at grid size and zoomed, so text stays sharp and never re-wraps.
    const faceStyle = focused ? { width: focused.width, height: focused.height, zoom: focused.scale } : undefined;
    const faceClass = "absolute left-0 top-0 flex flex-col rounded-[24px] border bg-card [backface-visibility:hidden] [-webkit-backface-visibility:hidden]";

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
                    // The slot keeps its space while its card is in the overlay, so the grid never jumps.
                    const isAway = focused?.id === card.id || hiddenIds.includes(card.id);
                    return (
                        <li key={card.id} className={cn("flex w-full max-w-[250px] flex-col gap-2", isAway && "invisible")}>
                            <button
                                ref={(node) => {
                                    if (node) slotRefs.current.set(card.id, node);
                                    else slotRefs.current.delete(card.id);
                                }}
                                type="button"
                                aria-label={t("Reveal meaning for {0}", card.word)}
                                aria-haspopup="dialog"
                                onClick={() => openCard(card.id, index)}
                                className="relative flex min-h-[350px] w-full flex-1 flex-col overflow-hidden rounded-[24px] border border-border bg-card text-start shadow-[0_12px_34px_-26px_rgba(29,39,71,0.5)] outline-none transition-[border-color,box-shadow] hover:border-primary/25 hover:shadow-[0_18px_38px_-26px_rgba(29,39,71,0.55)] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                            >
                                {renderFront(card, index)}
                            </button>
                            <div className="self-end">{renderDelete(card)}</div>
                        </li>
                    );
                })}
            </ul>}
            {deleteCard.isError && <p className="text-center text-sm text-destructive" role="alert">{t("That card couldn’t be deleted. Please try again.")}</p>}

            {mounted && createPortal(
                <AnimatePresence
                    custom={wasRemoved}
                    onExitComplete={() => {
                        setHiddenIds([]);
                        const id = lastOpenedId.current;
                        // Wait for the slot to be visible again before focusing it.
                        requestAnimationFrame(() => {
                            if (id) slotRefs.current.get(id)?.focus({ preventScroll: true });
                        });
                    }}
                >
                    {focused && activeCard && (
                        <motion.div
                            key={focused.id}
                            role="dialog"
                            aria-modal="true"
                            aria-label={activeCard.word}
                            className="fixed inset-0 z-[60]"
                            initial="closed"
                            animate="open"
                            exit="closed"
                            variants={{ closed: { pointerEvents: "none" }, open: { pointerEvents: "auto" } }}
                        >
                            <motion.div variants={fadeVariants} className="absolute inset-0 bg-black/35 backdrop-blur-[2px]" onClick={() => setFocused(null)} />

                            <motion.div
                                custom={wasRemoved}
                                variants={cardVariants}
                                className="absolute will-change-transform [transform-style:preserve-3d]"
                                style={{ left: focused.left, top: focused.top, width: focused.width * focused.scale, height: focused.height * focused.scale, transformPerspective: 1200 }}
                            >
                                <div aria-hidden="true" style={faceStyle} className={cn(faceClass, "overflow-hidden border-border text-start")}>
                                    {renderFront(activeCard, focused.index)}
                                </div>
                                <div style={{ ...faceStyle, transform: "rotateY(180deg)" }} className={cn(faceClass, "gap-4 overflow-y-auto border-primary/25 p-5 text-start")}>
                                    <section>
                                        <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{t("Meaning")}</h3>
                                        <p className="mt-1 text-sm leading-5 font-semibold">{activeCard.meaning?.trim() || t("Meaning not available yet")}</p>
                                    </section>
                                    <section className="rounded-2xl bg-muted/55 px-3.5 py-3">
                                        <h3 className="text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">{t("Context sentence")}</h3>
                                        <p className="mt-1 text-[13px] leading-5" dir="auto">{activeCard.contextSentence || t("No context sentence available.")}</p>
                                    </section>
                                    <button ref={backButtonRef} type="button" onClick={() => setFocused(null)} className="mt-auto flex items-center gap-1.5 self-start text-xs font-semibold text-primary outline-none focus-visible:underline">
                                        <RotateCcw className="size-3.5" aria-hidden="true" /> {t("Show the word")}
                                    </button>
                                </div>
                            </motion.div>

                            <motion.div
                                variants={fadeVariants}
                                className="absolute flex flex-col items-end gap-2"
                                style={{ left: focused.left, top: focused.top + focused.height * focused.scale + 12, width: focused.width * focused.scale }}
                            >
                                {renderDelete(activeCard)}
                                {deleteCard.isError && <p className="rounded-full bg-card px-3 py-1 text-sm text-destructive" role="alert">{t("That card couldn’t be deleted. Please try again.")}</p>}
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body,
            )}
        </div>
    );
}