"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CircleHelp, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listeningAudioUrl } from "../_shared/api/listening.api";
import { useListeningReviewQuery } from "../_shared/api/listening.queries";
import { LISTENING_PATHS } from "../_shared/constants/listening";
import { useListeningReviewAudio } from "../_shared/hooks/use-listening-review-audio";
import { formatListeningClock } from "../_shared/lib/format-listening";
import type { ListeningReviewQuestion } from "../_shared/types";

function outcomeLabel(outcome: ListeningReviewQuestion["outcome"], t: ReturnType<typeof useTranslate>) {
    if (outcome === "Correct") return t("Correct");
    if (outcome === "Incorrect") return t("Incorrect");
    return t("Unanswered");
}

export function ListeningReviewView({ attemptId }: { attemptId: string }) {
    const t = useTranslate();
    const query = useListeningReviewQuery(attemptId);
    const {
        audioRef,
        currentTime,
        duration,
        isPlaying,
        playbackRate,
        volume,
        muted,
        hasError,
        seek,
        play,
        pause,
        setPlaybackRate,
        setVolume,
        toggleMuted,
    } = useListeningReviewAudio();
    const stopAtMs = useRef<number | null>(null);
    const transcriptListRef = useRef<HTMLDivElement>(null);
    const currentTimeMs = currentTime * 1_000;
    const activeTranscriptId = query.data?.transcript.find((segment) => currentTimeMs >= segment.startMs && currentTimeMs <= segment.endMs)?.id;

    useEffect(() => {
        const list = transcriptListRef.current;
        const activeSegment = list?.querySelector<HTMLElement>("[data-active-transcript='true']");
        if (!list || !activeSegment) return;

        const listBounds = list.getBoundingClientRect();
        const segmentBounds = activeSegment.getBoundingClientRect();
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
        if (segmentBounds.top < listBounds.top) {
            list.scrollBy({ top: segmentBounds.top - listBounds.top, behavior });
        } else if (segmentBounds.bottom > listBounds.bottom) {
            list.scrollBy({ top: segmentBounds.bottom - listBounds.bottom, behavior });
        }
    }, [activeTranscriptId]);

    if (query.isPending) return <div role="status" aria-busy="true" className="h-96 w-full animate-pulse rounded-card bg-muted" />;
    if (query.isError || !query.data) {
        return (
            <Card className="w-full gap-4 rounded-card bg-card p-6">
                <p className="font-semibold">{t("Review could not be loaded.")}</p>
                <Button variant="outline" onClick={() => void query.refetch()}>{t("Try again")}</Button>
                <Button asChild variant="ghost"><Link href={LISTENING_PATHS.history}>{t("Back to history")}</Link></Button>
            </Card>
        );
    }

    const review = query.data;
    const transcriptIds = new Set(review.transcript.map((segment) => segment.id));
    const totalSeconds = duration || review.durationMs / 1_000;
    const progressPercent = totalSeconds > 0 ? Math.min(100, (currentTime / totalSeconds) * 100) : 0;
    async function playEvidence(startMs: number, endMs: number) {
        stopAtMs.current = endMs;
        seek(startMs / 1_000);
        await play();
    }

    function seekToTranscriptSegment(startMs: number) {
        stopAtMs.current = null;
        seek(startMs / 1_000);
    }

    return (
        <div className="flex w-full flex-col gap-5">
            <header>
                <p className="text-sm font-semibold text-primary">{t("Part {0}", review.part)}</p>
                <h1 className="mt-1 text-2xl font-bold text-foreground">{review.recordingTitle}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{t("Score {0} of {1}", review.rawScore, review.totalQuestions)} · {review.correctCount} {t("correct")}, {review.incorrectCount} {t("incorrect")}, {review.unansweredCount} {t("unanswered")}</p>
            </header>
            <div className="flex min-w-0 flex-col gap-5 xl:flex-row-reverse rtl:xl:flex-row xl:items-start">
            <Card className="min-w-0 gap-3 rounded-card bg-card p-5 xl:sticky xl:top-4 xl:h-[calc(100dvh-8rem)] xl:min-h-0 xl:w-[46%] xl:shrink-0">
                <h2 className="font-semibold text-foreground">{t("Replay and transcript")}</h2>
                <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
                <div className="flex shrink-0 flex-col gap-3">
                <audio
                    ref={audioRef}
                    preload="metadata"
                    crossOrigin="use-credentials"
                    src={listeningAudioUrl(attemptId)}
                    onTimeUpdate={(event) => {
                        if (stopAtMs.current !== null && event.currentTarget.currentTime * 1_000 >= stopAtMs.current) {
                            event.currentTarget.pause();
                            stopAtMs.current = null;
                        }
                    }}
                    className="hidden"
                />
                <div className="flex min-w-0 items-center gap-3">
                    <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        aria-label={isPlaying ? t("Pause audio") : t("Play audio")}
                        onClick={() => isPlaying ? pause() : void play()}
                    >
                        {isPlaying ? <Pause aria-hidden /> : <Play aria-hidden />}
                    </Button>
                    <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-2 text-xs tabular-nums text-muted-foreground" dir="ltr">
                            <span>{formatListeningClock(currentTime)}</span>
                            <span>{formatListeningClock(totalSeconds)}</span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={Math.max(totalSeconds, 1)}
                            step={0.1}
                            value={Math.min(currentTime, totalSeconds)}
                            aria-label={t("Audio position")}
                            dir="ltr"
                            onChange={(event) => seek(Number(event.currentTarget.value))}
                            style={{ background: `linear-gradient(to right, var(--primary) ${progressPercent}%, var(--muted) ${progressPercent}%)` }}
                            className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full accent-primary"
                        />
                    </div>
                    <select
                        aria-label={t("Playback speed")}
                        value={playbackRate}
                        onChange={(event) => setPlaybackRate(Number(event.currentTarget.value))}
                        className="h-9 rounded-field border border-border bg-card px-2 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {[0.75, 1, 1.25, 1.5, 2].map((rate) => <option key={rate} value={rate}>{rate}×</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2">
                    <Button type="button" size="icon" variant="ghost" aria-label={muted ? t("Unmute audio") : t("Mute audio")} onClick={toggleMuted}>
                        {muted || volume === 0 ? <VolumeX aria-hidden /> : <Volume2 aria-hidden />}
                    </Button>
                    <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.01}
                        value={muted ? 0 : volume}
                        aria-label={t("Volume")}
                        dir="ltr"
                        onChange={(event) => setVolume(Number(event.currentTarget.value))}
                        className="h-2 w-28 cursor-pointer accent-primary"
                    />
                </div>
                {hasError && <p role="alert" className="text-sm text-destructive">{t("Audio could not be loaded.")}</p>}
                </div>
                <div ref={transcriptListRef} className="flex max-h-72 min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-2 xl:max-h-none">
                    {review.transcript.map((segment) => {
                        const isEvidence = review.questions.some((question) => question.evidence.transcriptSegmentIds.includes(segment.id));
                        const isActive = activeTranscriptId === segment.id;
                        return (
                                            <button
                                                key={segment.id}
                                                type="button"
                                                aria-current={isActive ? "time" : undefined}
                                                data-active-transcript={isActive ? "true" : undefined}
                                                onClick={() => seekToTranscriptSegment(segment.startMs)}
                                                className={`w-full rounded-nav px-3 py-2 text-start text-sm leading-6 outline-none transition-colors hover:bg-primary-soft/70 focus-visible:ring-2 focus-visible:ring-ring ${isActive ? "bg-primary/15 font-semibold text-foreground ring-1 ring-primary/50" : isEvidence ? "bg-primary-soft text-foreground" : "text-muted-foreground"}`}
                                            >
                                <span dir="ltr" className="me-2 text-xs font-semibold text-primary">{formatListeningClock(segment.startMs / 1_000)}</span>
                                {segment.text}
                                            </button>
                        );
                    })}
                    {review.transcript.length === 0 && <p className="text-sm text-muted-foreground">{t("Transcript unavailable.")}</p>}
                </div>
                </div>
            </Card>
            <div className="flex min-w-0 flex-1 flex-col gap-4">
                {review.questions.map((question) => (
                    <Card key={question.answerSlotId} className="gap-4 rounded-card bg-card p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold text-primary">{t("Question {0}", question.number)}</p>
                                <h2 className="mt-1 font-semibold text-foreground">{question.prompt}</h2>
                            </div>
                            <span className={`rounded-pill px-3 py-1 text-xs font-semibold ${question.outcome === "Correct" ? "bg-success-bg text-success" : question.outcome === "Incorrect" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>
                                {question.outcome === "Correct" ? <Check aria-hidden className="me-1 inline size-3" /> : question.outcome === "Incorrect" ? <X aria-hidden className="me-1 inline size-3" /> : <CircleHelp aria-hidden className="me-1 inline size-3" />}
                                {outcomeLabel(question.outcome, t)}
                            </span>
                        </div>
                        {question.type === "SingleChoice" ? (
                            <div className="flex flex-col gap-2">
                                {question.options.map((option) => (
                                    <p key={option.id} className={`rounded-nav border px-3 py-2 text-sm ${option.id === question.correctOptionId ? "border-success bg-success-bg text-foreground" : option.id === question.selectedOptionId ? "border-destructive bg-destructive/5 text-foreground" : "border-border text-muted-foreground"}`}>
                                        {option.text}{option.id === question.selectedOptionId && ` · ${t("Your answer")}`}{option.id === question.correctOptionId && ` · ${t("Correct answer")}`}
                                    </p>
                                ))}
                            </div>
                        ) : (
                            <div className="grid gap-2 text-sm sm:grid-cols-2">
                                <p className="rounded-nav bg-muted p-3"><span className="block text-xs text-muted-foreground">{t("Your answer")}</span>{question.submittedText?.trim() || t("Unanswered")}</p>
                                <p className="rounded-nav bg-success-bg p-3"><span className="block text-xs text-muted-foreground">{t("Accepted answer")}</span>{question.canonicalAnswer ?? question.acceptedAnswers[0] ?? "—"}</p>
                            </div>
                        )}
                        <p className="text-sm leading-6 text-muted-foreground">{question.explanation}</p>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                            <span dir="ltr" className="text-xs text-muted-foreground">{formatListeningClock(question.evidence.startMs / 1_000)} – {formatListeningClock(question.evidence.endMs / 1_000)}</span>
                            <Button type="button" variant="outline" size="sm" disabled={!question.evidence.endMs || question.evidence.endMs <= question.evidence.startMs || !question.evidence.transcriptSegmentIds.some((id) => transcriptIds.has(id))} onClick={() => void playEvidence(question.evidence.startMs, question.evidence.endMs)}>
                                <Play aria-hidden className="size-4" />{t("Play evidence")}
                            </Button>
                        </div>
                    </Card>
                ))}
                <Button asChild variant="outline" className="self-start"><Link href={LISTENING_PATHS.result(attemptId)}><ArrowLeft aria-hidden />{t("Back to result")}</Link></Button>
            </div>
            </div>
        </div>
    );
}
