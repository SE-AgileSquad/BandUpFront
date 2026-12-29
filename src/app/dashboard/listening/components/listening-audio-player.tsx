"use client";

import { useEffect, useRef, useState } from "react";
import { Headphones, Play } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { listeningAudioUrl } from "../_shared/api";
import { useListeningAudioReadinessQuery } from "../_shared/api/listening.queries";
import { formatListeningClock } from "../_shared/lib/format-listening";

type ListeningAudioPlayerProps = {
    attemptId: string;
    durationMs: number;
    playbackPositionMs: number;
};

const WAVEFORM_BAR_COUNT = 240;
const INITIAL_WAVEFORM = Array.from({ length: WAVEFORM_BAR_COUNT }, () => 0.1);
const waveformCache = new Map<string, Promise<number[]>>();

async function loadWaveformPeaks(source: string) {
    const response = await fetch(source, { credentials: "include" });
    if (!response.ok) throw new Error("Audio waveform could not be loaded");

    const context = new AudioContext();
    try {
        const buffer = await context.decodeAudioData(await response.arrayBuffer());
        const channels = Array.from({ length: buffer.numberOfChannels }, (_, index) => buffer.getChannelData(index));
        const peaks = Array.from({ length: WAVEFORM_BAR_COUNT }, (_, barIndex) => {
            const start = Math.floor((barIndex * buffer.length) / WAVEFORM_BAR_COUNT);
            const end = Math.max(start + 1, Math.floor(((barIndex + 1) * buffer.length) / WAVEFORM_BAR_COUNT));
            let peak = 0;
            for (const channel of channels) {
                for (let index = start; index < Math.min(end, channel.length); index += 1) {
                    peak = Math.max(peak, Math.abs(channel[index]));
                }
            }
            return peak;
        });
        const highestPeak = Math.max(...peaks, 0.001);
        return peaks.map((peak) => Math.max(0.1, Math.pow(peak / highestPeak, 0.72) * 0.96));
    } finally {
        await context.close();
    }
}

export function ListeningAudioPlayer({ attemptId, durationMs, playbackPositionMs }: ListeningAudioPlayerProps) {
    const t = useTranslate();
    const audioRef = useRef<HTMLAudioElement>(null);
    const startedRef = useRef(false);
    const endedRef = useRef(false);
    const playbackPositionAppliedRef = useRef(false);
    const [started, setStarted] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [ended, setEnded] = useState(false);
    const [currentMs, setCurrentMs] = useState(0);
    const [waveformPeaks, setWaveformPeaks] = useState([...INITIAL_WAVEFORM]);
    const [actualDurationMs, setActualDurationMs] = useState<number | null>(null);
    const [waveformStatus, setWaveformStatus] = useState<"loading" | "ready" | "error">("loading");
    const [playError, setPlayError] = useState(false);
    const readiness = useListeningAudioReadinessQuery(attemptId);
    const checking = readiness.isPending || readiness.isFetching;
    const audioReady = readiness.isSuccess;
    const waveformLoading = audioReady && waveformStatus === "loading";
    const totalDurationMs = actualDurationMs ?? durationMs;
    const totalSeconds = Math.ceil(totalDurationMs / 1_000);
    const currentSeconds = Math.floor(currentMs / 1_000);
    const progress = totalDurationMs > 0 ? Math.min(1, Math.max(0, currentMs / totalDurationMs)) : 0;
    const activeBarCount = Math.round(progress * WAVEFORM_BAR_COUNT);

    useEffect(() => {
        if (!audioReady) return;
        let cancelled = false;
        const source = listeningAudioUrl(attemptId);
        let waveformRequest = waveformCache.get(source);
        if (!waveformRequest) {
            waveformRequest = loadWaveformPeaks(source);
            waveformCache.set(source, waveformRequest);
        }
        void waveformRequest
            .then((peaks) => {
                if (cancelled) return;
                setWaveformPeaks(peaks);
                setWaveformStatus("ready");
            })
            .catch(() => {
                waveformCache.delete(source);
                if (!cancelled) setWaveformStatus("error");
            });
        return () => { cancelled = true; };
    }, [attemptId, audioReady]);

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
                    if (!playbackPositionAppliedRef.current) {
                        const resumeMs = Number.isFinite(playbackPositionMs) ? Math.max(0, playbackPositionMs) : 0;
                        const durationSeconds = event.currentTarget.duration;
                        const resumeSeconds = resumeMs / 1_000;
                        if (resumeSeconds > 0) {
                            if (Number.isFinite(durationSeconds) && resumeSeconds >= durationSeconds) {
                                event.currentTarget.currentTime = durationSeconds;
                                setCurrentMs(durationSeconds * 1_000);
                                endedRef.current = true;
                                setEnded(true);
                            } else {
                                event.currentTarget.currentTime = resumeSeconds;
                                setCurrentMs(resumeMs);
                            }
                        }
                        playbackPositionAppliedRef.current = true;
                    }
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
                    disabled={checking || !audioReady || waveformLoading || ended || (started && !playError)}
                    aria-label={playButtonLabel}
                    onClick={() => void startOrResumePlayback()}
                >
                    {started && !ended && !playError ? <Headphones aria-hidden /> : <Play aria-hidden />}
                </Button>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
                        <span>{checking ? t("Checking audio…") : waveformLoading ? t("Preparing waveform…") : ended ? t("Playback complete") : playing ? t("Listening") : started ? t("Playback interrupted") : t("Ready to play")}</span>
                        <span dir="ltr" className="tabular-nums">{formatListeningClock(currentSeconds)} / {formatListeningClock(totalSeconds)}</span>
                    </div>
                    <div
                        dir="ltr"
                        role="progressbar"
                        aria-label={t("Recording playback progress")}
                        aria-valuemin={0}
                        aria-valuemax={Math.max(totalDurationMs, 1)}
                        aria-valuenow={Math.min(currentMs, totalDurationMs)}
                        className="mt-2 flex h-16 w-full items-end gap-px overflow-hidden"
                    >
                    {waveformPeaks.map((peak, index) => (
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
