"use client";

import { useRef, useState } from "react";
import { Headphones, Play } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { listeningAudioUrl } from "../_shared/api";
import { useListeningAudioReadinessQuery } from "../_shared/api/listening.queries";
import { formatListeningClock } from "../_shared/lib/format-listening";

type ListeningAudioPlayerProps = {
    attemptId: string;
    durationMs: number;
};

const WAVEFORM_PEAKS = Array.from({ length: 64 }, (_, index) => {
    const shape = Math.abs(Math.sin(index * 0.47) * Math.cos(index * 0.19));
    return 0.14 + shape * 0.78;
});

export function ListeningAudioPlayer({ attemptId, durationMs }: ListeningAudioPlayerProps) {
    const t = useTranslate();
    const audioRef = useRef<HTMLAudioElement>(null);
    const startedRef = useRef(false);
    const endedRef = useRef(false);
    const [started, setStarted] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [ended, setEnded] = useState(false);
    const [currentMs, setCurrentMs] = useState(0);
    const [actualDurationMs, setActualDurationMs] = useState<number | null>(null);
    const [playError, setPlayError] = useState(false);
    const readiness = useListeningAudioReadinessQuery(attemptId);
    const checking = readiness.isPending || readiness.isFetching;
    const audioReady = readiness.isSuccess;
    const totalDurationMs = actualDurationMs ?? durationMs;
    const totalSeconds = Math.ceil(totalDurationMs / 1_000);
    const currentSeconds = Math.floor(currentMs / 1_000);
    const progress = totalDurationMs > 0 ? Math.min(1, Math.max(0, currentMs / totalDurationMs)) : 0;
    const activeBarCount = Math.round(progress * WAVEFORM_PEAKS.length);

    async function startOrResumePlayback() {
        const audio = audioRef.current;
        if (!audio || !audioReady || endedRef.current) return;
        setPlayError(false);
        try {
            await audio.play();
            startedRef.current = true;
            setStarted(true);
        } catch {
            setPlayError(true);
        }
    }

    function handlePause() {
        setPlaying(false);
        const audio = audioRef.current;
        if (!audio || !startedRef.current || endedRef.current || audio.ended) return;
        window.setTimeout(() => {
            const currentAudio = audioRef.current;
            if (!currentAudio || !currentAudio.paused || currentAudio.ended || endedRef.current) return;
            void currentAudio.play().catch(() => setPlayError(true));
        }, 0);
    }

    async function retryAudio() {
        setPlayError(false);
        if (!startedRef.current) {
            const result = await readiness.refetch();
            if (result.isSuccess) audioRef.current?.load();
            return;
        }
        await startOrResumePlayback();
    }

    const playButtonLabel = playError
        ? t("Resume recording")
        : started
            ? t("Recording is playing")
            : t("Play recording once");

    return (
        <section aria-label={t("Listening recording player")} className="flex flex-col gap-3 rounded-card border border-border bg-card p-4">
            <audio
                ref={audioRef}
                src={listeningAudioUrl(attemptId)}
                preload="metadata"
                crossOrigin="use-credentials"
                onLoadedMetadata={(event) => {
                    const actualMs = event.currentTarget.duration * 1_000;
                    if (Number.isFinite(actualMs) && actualMs > 0) setActualDurationMs(actualMs);
                }}
                onPlay={() => { setPlaying(true); setPlayError(false); }}
                onPause={handlePause}
                onEnded={() => {
                    endedRef.current = true;
                    setPlaying(false);
                    setEnded(true);
                }}
                onTimeUpdate={(event) => setCurrentMs(event.currentTarget.currentTime * 1_000)}
                onError={() => setPlayError(true)}
            />
            <div className="flex items-center gap-3">
                <Button
                    type="button"
                    size="icon"
                    className="size-11 shrink-0 rounded-full"
                    disabled={checking || !audioReady || ended || (started && !playError)}
                    aria-label={playButtonLabel}
                    onClick={() => void startOrResumePlayback()}
                >
                    {started && !ended && !playError ? <Headphones aria-hidden /> : <Play aria-hidden />}
                </Button>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
                        <span>{checking ? t("Checking audio…") : ended ? t("Playback complete") : playing ? t("Listening") : started ? t("Playback interrupted") : t("Ready to play")}</span>
                        <span dir="ltr" className="tabular-nums">{formatListeningClock(currentSeconds)} / {formatListeningClock(totalSeconds)}</span>
                    </div>
                    <div
                        dir="ltr"
                        role="progressbar"
                        aria-label={t("Recording playback progress")}
                        aria-valuemin={0}
                        aria-valuemax={Math.max(totalDurationMs, 1)}
                        aria-valuenow={Math.min(currentMs, totalDurationMs)}
                        className="mt-2 flex h-10 w-full items-end gap-[3px] overflow-hidden rounded-sm"
                    >
                        {WAVEFORM_PEAKS.map((peak, index) => (
                            <span
                                key={index}
                                aria-hidden="true"
                                className={`min-w-0 flex-1 rounded-full transition-colors duration-150 ${index < activeBarCount ? "bg-primary" : "bg-muted-foreground/30"}`}
                                style={{ height: `${Math.max(14, peak * 100)}%` }}
                            />
                        ))}
                    </div>
                </div>
            </div>
            <p className="text-xs text-muted-foreground">
                {t("Playback starts once and continues to the end. You cannot pause, replay, or seek during the test.")}
            </p>
            {(playError || readiness.isError) && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-destructive">
                    <span>{t("Audio could not be played. Check your connection and resume the recording.")}</span>
                    <Button type="button" variant="outline" size="sm" onClick={() => void retryAudio()}>{t("Resume audio")}</Button>
                </div>
            )}
        </section>
    );
}
