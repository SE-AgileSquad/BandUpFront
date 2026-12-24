import type { Translate } from "@/i18n/format";

export function formatListeningDuration(durationMs: number, t: Translate) {
    const minutes = Math.floor(Math.max(0, durationMs) / 60_000);
    const seconds = Math.floor((Math.max(0, durationMs) % 60_000) / 1_000);
    const minuteLabel = t(minutes === 1 ? "minute" : "minutes");
    return seconds ? `${minutes} ${minuteLabel} ${seconds} ${t(seconds === 1 ? "second" : "seconds")}` : `${minutes} ${minuteLabel}`;
}

export function formatListeningDate(value: string | null, locale?: string) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function formatListeningClock(totalSeconds: number) {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
