"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CircleHelp, Play, X } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listeningAudioUrl } from "../_shared/api/listening.api";
import { useListeningReviewQuery } from "../_shared/api/listening.queries";
import { LISTENING_PATHS } from "../_shared/constants/listening";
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
    const audioRef = useRef<HTMLAudioElement>(null);
    const stopAtMs = useRef<number | null>(null);
    const [audioError, setAudioError] = useState(false);

    if (query.isPending) return <div role="status" aria-busy="true" className="mx-auto h-96 w-full max-w-4xl animate-pulse rounded-card bg-muted" />;
    if (query.isError || !query.data) {
        return (
            <Card className="mx-auto max-w-lg gap-4 rounded-card bg-card p-6">
                <p className="font-semibold">{t("Review could not be loaded.")}</p>
                <Button variant="outline" onClick={() => void query.refetch()}>{t("Try again")}</Button>
                <Button asChild variant="ghost"><Link href={LISTENING_PATHS.history}>{t("Back to history")}</Link></Button>
            </Card>
        );
    }

    const review = query.data;
    const transcriptIds = new Set(review.transcript.map((segment) => segment.id));
    async function playEvidence(startMs: number, endMs: number) {
        const audio = audioRef.current;
        if (!audio) return;
        stopAtMs.current = endMs;
        audio.currentTime = startMs / 1_000;
        try {
            await audio.play();
        } catch {
            setAudioError(true);
        }
    }

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
            <header>
                <p className="text-sm font-semibold text-primary">{t("Part {0}", review.part)}</p>
                <h1 className="mt-1 text-2xl font-bold text-foreground">{review.recordingTitle}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{t("Score {0} of {1}", review.rawScore, review.totalQuestions)} · {review.correctCount} {t("correct")}, {review.incorrectCount} {t("incorrect")}, {review.unansweredCount} {t("unanswered")}</p>
            </header>
            <Card className="gap-3 rounded-card bg-card p-5">
                <h2 className="font-semibold text-foreground">{t("Replay and transcript")}</h2>
                <audio
                    ref={audioRef}
                    controls
                    preload="metadata"
                    crossOrigin="use-credentials"
                    src={listeningAudioUrl(attemptId)}
                    onTimeUpdate={(event) => {
                        if (stopAtMs.current !== null && event.currentTarget.currentTime * 1_000 >= stopAtMs.current) {
                            event.currentTarget.pause();
                            stopAtMs.current = null;
                        }
                    }}
                    onError={() => setAudioError(true)}
                    className="w-full"
                />
                {audioError && <p role="alert" className="text-sm text-destructive">{t("Audio could not be loaded.")}</p>}
                <div className="flex flex-col gap-2">
                    {review.transcript.map((segment) => {
                        const isEvidence = review.questions.some((question) => question.evidence.transcriptSegmentIds.includes(segment.id));
                        return (
                            <p key={segment.id} className={`rounded-nav px-3 py-2 text-sm leading-6 ${isEvidence ? "bg-primary-soft text-foreground" : "text-muted-foreground"}`}>
                                <span dir="ltr" className="me-2 text-xs font-semibold text-primary">{formatListeningClock(segment.startMs / 1_000)}</span>
                                {segment.text}
                            </p>
                        );
                    })}
                    {review.transcript.length === 0 && <p className="text-sm text-muted-foreground">{t("Transcript unavailable.")}</p>}
                </div>
            </Card>
            <div className="flex flex-col gap-4">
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
                                <p className="rounded-nav bg-success-bg p-3"><span className="block text-xs text-muted-foreground">{t("Accepted answer")}</span>{question.acceptedAnswers[0] ?? "—"}</p>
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
            </div>
            <Button asChild variant="outline" className="self-start"><Link href={LISTENING_PATHS.result(attemptId)}><ArrowLeft aria-hidden />{t("Back to result")}</Link></Button>
        </div>
    );
}
