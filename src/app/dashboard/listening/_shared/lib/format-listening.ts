export function formatListeningDuration(durationMs: number) {
    const minutes = Math.floor(Math.max(0, durationMs) / 60_000);
    const seconds = Math.floor((Math.max(0, durationMs) % 60_000) / 1_000);
    return seconds ? `${minutes} min ${seconds} sec` : `${minutes} min`;
}

export function formatListeningDate(value: string | null) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function formatListeningClock(totalSeconds: number) {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
