"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { listeningApi } from "../_shared/api";
import {
    useListeningAttemptQuery,
    useStartListeningAttemptMutation,
    useSubmitListeningAttemptMutation,
} from "../_shared/api/listening.queries";
import { ANSWER_SAVE_DEBOUNCE_MS, LISTENING_PATHS, TIMER_TICK_MS } from "../_shared/constants/listening";
import { computeOffset, remainingMs } from "@/app/dashboard/reading/_shared/lib/clock";
import { formatListeningClock } from "../_shared/lib/format-listening";
import type { ListeningAttempt, ListeningSavedAnswer } from "../_shared/types";
import { ListeningAudioPlayer } from "./listening-audio-player";
import { ListeningBeforeStart } from "./listening-before-start";
import { ListeningQuestionCard } from "./listening-question";

type AnswerDraft = { selectedOptionId: string | null; text: string | null };

function answerMap(answers: ListeningSavedAnswer[]) {
    return Object.fromEntries(answers.map((answer) => [answer.answerSlotId, {
        selectedOptionId: answer.selectedOptionId,
        text: answer.text,
    }])) as Record<string, AnswerDraft>;
}

function ActiveAttempt({ attempt }: { attempt: ListeningAttempt }) {
    const t = useTranslate();
    const router = useRouter();
    const submit = useSubmitListeningAttemptMutation(attempt.attemptId);
    const [answers, setAnswers] = useState<Record<string, AnswerDraft>>(() => answerMap(attempt.answers));
    const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
    const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
    const [submitError, setSubmitError] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const timerIds = useRef(new Map<string, ReturnType<typeof setTimeout>>());
    const queuedAnswers = useRef(new Map<string, AnswerDraft>());
    const submitting = useRef(false);
    const autoSubmitted = useRef(false);
    const [offsetMs] = useState(() => computeOffset(attempt.serverNow));

    const persistAnswer = useCallback(async (slotId: string, answer: AnswerDraft) => {
        try {
            await listeningApi.updateAnswer(attempt.attemptId, slotId, answer);
            if (queuedAnswers.current.get(slotId) === answer) queuedAnswers.current.delete(slotId);
            setSaveState(queuedAnswers.current.size ? "saving" : "saved");
        } catch {
            setSaveState("error");
            throw new Error("Listening answer save failed");
        }
    }, [attempt.attemptId]);

    function scheduleAnswer(slotId: string, answer: AnswerDraft) {
        setAnswers((current) => ({ ...current, [slotId]: answer }));
        queuedAnswers.current.set(slotId, answer);
        setSaveState("saving");
        const existing = timerIds.current.get(slotId);
        if (existing) clearTimeout(existing);
        const timer = setTimeout(() => {
            timerIds.current.delete(slotId);
            void persistAnswer(slotId, answer).catch(() => undefined);
        }, ANSWER_SAVE_DEBOUNCE_MS);
        timerIds.current.set(slotId, timer);
    }

    const flushPendingAnswers = useCallback(async () => {
        const queued = [...queuedAnswers.current.entries()];
        for (const [slotId] of queued) {
            const timer = timerIds.current.get(slotId);
            if (timer) clearTimeout(timer);
            timerIds.current.delete(slotId);
        }
        await Promise.all(queued.map(([slotId, answer]) => persistAnswer(slotId, answer)));
        await listeningApi.waitForAnswerWrites(attempt.attemptId);
    }, [attempt.attemptId, persistAnswer]);

    const submitAttempt = useCallback(async (deadlineReached = false) => {
        if (submitting.current) return;
        submitting.current = true;
        setIsSubmitting(true);
        setSubmitError(false);
        setConfirmOpen(false);
        try {
            if (deadlineReached) {
                await flushPendingAnswers().catch(() => undefined);
            } else {
                await flushPendingAnswers();
            }
            const result = await submit.mutateAsync();
            router.replace(LISTENING_PATHS.result(result.attemptId));
        } catch {
            submitting.current = false;
            setIsSubmitting(false);
            setSubmitError(true);
        }
    }, [flushPendingAnswers, router, submit]);

    useEffect(() => {
        if (!attempt.deadlineAt) return;
        let fired = false;
        const tick = () => {
            const milliseconds = remainingMs(attempt.deadlineAt!, offsetMs);
            setRemainingSeconds(Math.max(0, Math.ceil(milliseconds / 1_000)));
            if (milliseconds <= 0 && !fired && !autoSubmitted.current) {
                fired = true;
                autoSubmitted.current = true;
                void submitAttempt(true);
            }
        };
        tick();
        const timer = window.setInterval(tick, TIMER_TICK_MS);
        window.addEventListener("focus", tick);
        document.addEventListener("visibilitychange", tick);
        return () => {
            window.clearInterval(timer);
            window.removeEventListener("focus", tick);
            document.removeEventListener("visibilitychange", tick);
        };
    }, [attempt.deadlineAt, offsetMs, submitAttempt]);

    useEffect(() => () => {
        for (const timer of timerIds.current.values()) clearTimeout(timer);
    }, []);

    const answeredCount = attempt.questions.filter((question) => {
        const answer = answers[question.answerSlotId];
        return Boolean(answer?.selectedOptionId || answer?.text?.trim());
    }).length;
    const locked = submit.isPending || isSubmitting;

    async function leaveAttempt() {
        try {
            await flushPendingAnswers();
            router.push(LISTENING_PATHS.history);
        } catch {
            setSaveState("error");
        }
    }

    function scrollToQuestion(event: ReactMouseEvent<HTMLAnchorElement>, questionNumber: number) {
        event.preventDefault();
        const target = document.getElementById(`question-${questionNumber}`);
        if (!target) return;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }

    return (
        <div className="-mt-5 flex w-full flex-col gap-5 pb-8 lg:-mt-9">
            <header className="sticky top-0 z-20 -mx-4 flex h-[68px] shrink-0 flex-nowrap items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur lg:-mx-10 lg:px-10">
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{attempt.title}</p>
                    <p className="text-xs text-muted-foreground">{answeredCount}/{attempt.questions.length} {t("answered")}</p>
                </div>
                <div className="flex items-center gap-3">
                    <span aria-live="polite" className="rounded-pill border border-border bg-card px-3 py-1.5 text-sm font-bold tabular-nums text-foreground">
                        {remainingSeconds === null ? "--:--" : formatListeningClock(remainingSeconds)}
                    </span>
                    <Button type="button" variant="outline" disabled={locked} onClick={() => setConfirmOpen(true)}>{t("Submit test")}</Button>
                </div>
            </header>
            <section aria-labelledby="listening-audio-heading" className="flex flex-col gap-3">
                <div>
                    <h1 id="listening-audio-heading" className="text-xl font-bold text-foreground">{t("Listening test")}</h1>
                    <p className="mt-1 text-sm text-muted-foreground">{t("Listen once and answer each question. The attempt clock continues while the audio is paused.")}</p>
                </div>
                <ListeningAudioPlayer
                    attemptId={attempt.attemptId}
                    durationMs={attempt.durationMs}
                    playbackPositionMs={attempt.playbackPositionMs ?? 0}
                />
            </section>
            {saveState === "error" && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-nav border border-destructive/40 bg-card p-3 text-sm text-destructive">
                    <span>{t("An answer could not be saved. Retry before submitting.")}</span>
                    <Button type="button" size="sm" variant="outline" onClick={() => void flushPendingAnswers().catch(() => undefined)}>{t("Retry save")}</Button>
                </div>
            )}
            {submitError && <p role="alert" className="rounded-nav border border-destructive/40 p-3 text-sm text-destructive">{t("Submission failed. Your saved answers are still on the attempt. Try submitting again.")}</p>}
            <p aria-live="polite" className="text-xs text-muted-foreground">
                {saveState === "saving" ? t("Saving answers…") : saveState === "error" ? t("Save needs attention") : t("Answers saved to your attempt")}
            </p>
            <nav aria-label={t("Question navigation")} className="sticky top-[68px] z-10 flex flex-wrap gap-2 rounded-card border border-border bg-background/95 p-3 shadow-sm backdrop-blur">
                {attempt.questions.map((question) => {
                    const answer = answers[question.answerSlotId];
                    const hasAnswer = Boolean(answer?.selectedOptionId || answer?.text?.trim());
                    return <a key={question.answerSlotId} href={`#question-${question.number}`} onClick={(event) => scrollToQuestion(event, question.number)} aria-label={t("Go to question {0}{1}", question.number, hasAnswer ? `, ${t("answered")}` : "")} className={`grid size-9 place-items-center rounded-nav border text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring ${hasAnswer ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground"}`}>{question.number}</a>;
                })}
            </nav>
            <div className="flex flex-col gap-4">
                {attempt.questions.map((question) => (
                    <ListeningQuestionCard
                        key={question.answerSlotId}
                        question={question}
                        value={answers[question.answerSlotId] ?? { selectedOptionId: null, text: null }}
                        disabled={locked}
                        onChange={(answer) => scheduleAnswer(question.answerSlotId, answer)}
                    />
                ))}
            </div>
            <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button type="button" variant="ghost" disabled={locked} onClick={() => void leaveAttempt()}><ArrowLeft aria-hidden className="size-4" />{t("Exit to history")}</Button>
                <Button type="button" disabled={locked} onClick={() => setConfirmOpen(true)}>{t("Submit test")}</Button>
            </div>
            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t("Submit this Listening test?")}</DialogTitle>
                        <DialogDescription>{t("You have answered {0} of {1} questions. Unanswered questions will be submitted as unanswered. You cannot change answers after submission.", answeredCount, attempt.questions.length)}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)}>{t("Keep working")}</Button>
                        <Button type="button" onClick={() => void submitAttempt()}>{t("Submit test")}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export function ListeningAttemptView({ attemptId }: { attemptId: string }) {
    const t = useTranslate();
    const router = useRouter();
    const attempt = useListeningAttemptQuery(attemptId);
    const start = useStartListeningAttemptMutation(attemptId);
    const [startError, setStartError] = useState(false);

    if (attempt.isPending) return <div role="status" aria-busy="true" className="h-96 w-full animate-pulse rounded-card bg-muted" />;
    if (attempt.isError || !attempt.data) {
        return (
            <Card className="w-full gap-4 rounded-card bg-card p-6">
                <p className="font-semibold">{t("This attempt could not be loaded.")}</p>
                <Button variant="outline" onClick={() => void attempt.refetch()}>{t("Try again")}</Button>
                <Button variant="ghost" onClick={() => router.push(LISTENING_PATHS.list)}>{t("Back to Listening")}</Button>
            </Card>
        );
    }

    if (attempt.data.status === "InProgress") return <ActiveAttempt attempt={attempt.data} />;
    if (attempt.data.status === "Submitted") {
        return (
            <Card className="w-full gap-4 rounded-card bg-card p-6">
                <p className="text-sm font-semibold text-primary">{t("Listening test submitted")}</p>
                <h1 className="text-xl font-bold">{attempt.data.title}</h1>
                <p className="text-sm text-muted-foreground">{t("Your result and evidence review are ready.")}</p>
                <div className="flex gap-3"><Button asChild><Link href={LISTENING_PATHS.result(attemptId)}>{t("View result")}</Link></Button><Button asChild variant="outline"><Link href={LISTENING_PATHS.review(attemptId)}>{t("Review answers")}</Link></Button></div>
            </Card>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            <Button type="button" variant="outline" className="self-start" onClick={() => router.push(LISTENING_PATHS.list)}><ArrowLeft aria-hidden />{t("Back to Listening tests")}</Button>
            <ListeningBeforeStart
                attempt={attempt.data}
                starting={start.isPending}
                startError={startError}
                onStart={() => {
                    setStartError(false);
                    void start.mutateAsync().catch(() => setStartError(true));
                }}
            />
        </div>
    );
}
