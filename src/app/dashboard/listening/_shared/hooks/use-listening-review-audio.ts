"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useListeningReviewAudio() {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackRate, setPlaybackRateState] = useState(1);
    const [volume, setVolumeState] = useState(1);
    const [muted, setMuted] = useState(false);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const syncTime = () => {
            setCurrentTime(audio.currentTime || 0);
            if (Number.isFinite(audio.duration)) setDuration(audio.duration);
        };
        const syncPlaying = () => setIsPlaying(!audio.paused && !audio.ended);
        const syncVolume = () => {
            setVolumeState(audio.volume);
            setMuted(audio.muted);
        };
        const markError = () => setHasError(true);

        audio.addEventListener("loadedmetadata", syncTime);
        audio.addEventListener("durationchange", syncTime);
        audio.addEventListener("timeupdate", syncTime);
        audio.addEventListener("seeking", syncTime);
        audio.addEventListener("play", syncPlaying);
        audio.addEventListener("pause", syncPlaying);
        audio.addEventListener("ended", syncPlaying);
        audio.addEventListener("volumechange", syncVolume);
        audio.addEventListener("error", markError);
        syncTime();
        syncPlaying();
        syncVolume();

        return () => {
            audio.removeEventListener("loadedmetadata", syncTime);
            audio.removeEventListener("durationchange", syncTime);
            audio.removeEventListener("timeupdate", syncTime);
            audio.removeEventListener("seeking", syncTime);
            audio.removeEventListener("play", syncPlaying);
            audio.removeEventListener("pause", syncPlaying);
            audio.removeEventListener("ended", syncPlaying);
            audio.removeEventListener("volumechange", syncVolume);
            audio.removeEventListener("error", markError);
        };
    }, []);

    const seek = useCallback((seconds: number) => {
        const audio = audioRef.current;
        if (!audio || !Number.isFinite(seconds)) return;
        const nextTime = Math.max(0, Math.min(seconds, Number.isFinite(audio.duration) ? audio.duration : seconds));
        audio.currentTime = nextTime;
        setCurrentTime(nextTime);
    }, []);

    const play = useCallback(async () => {
        const audio = audioRef.current;
        if (!audio) return false;
        setHasError(false);
        try {
            await audio.play();
            return true;
        } catch {
            setHasError(true);
            return false;
        }
    }, []);

    const pause = useCallback(() => audioRef.current?.pause(), []);

    const setPlaybackRate = useCallback((rate: number) => {
        const audio = audioRef.current;
        if (!audio || !Number.isFinite(rate)) return;
        audio.playbackRate = rate;
        setPlaybackRateState(rate);
    }, []);

    const setVolume = useCallback((nextVolume: number) => {
        const audio = audioRef.current;
        if (!audio || !Number.isFinite(nextVolume)) return;
        audio.volume = Math.max(0, Math.min(1, nextVolume));
        audio.muted = false;
    }, []);

    const toggleMuted = useCallback(() => {
        const audio = audioRef.current;
        if (audio) audio.muted = !audio.muted;
    }, []);

    return {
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
    };
}
