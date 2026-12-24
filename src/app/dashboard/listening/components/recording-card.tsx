"use client";

import Link from "next/link";
import { ArrowRight, Headphones } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Card } from "@/components/ui/card";
import { LISTENING_PATHS } from "../_shared/constants/listening";
import { formatListeningDuration } from "../_shared/lib/format-listening";
import type { ListeningHistoryItem, ListeningRecordingSummary } from "../_shared/types";

type RecordingCardProps = {
    recording: ListeningRecordingSummary;
    latestAttempt?: ListeningHistoryItem;
};

export function RecordingCard({ recording, latestAttempt }: RecordingCardProps) {
    const t = useTranslate();
    const openAttempt = latestAttempt && latestAttempt.status !== "Submitted";
    const href = openAttempt
        ? LISTENING_PATHS.attempt(latestAttempt.attemptId)
        : LISTENING_PATHS.recording(recording.recordingVersionId);
    const status = openAttempt
        ? latestAttempt.status === "Ready" ? t("Ready to start") : t("In progress")
        : latestAttempt?.status === "Submitted" ? t("Completed") : t("New");
    const action = openAttempt ? t("Continue listening test") : t("View listening test");

    return (
        <Card className="gap-4 rounded-card bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-nav bg-primary-soft text-primary">
                    <Headphones aria-hidden className="size-5" />
                </span>
                <span className="rounded-pill bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                    {t("Part {0}", recording.part)}
                </span>
            </div>
            <div className="min-w-0">
                <h2 className="text-lg leading-6 font-semibold text-foreground">{recording.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    {formatListeningDuration(recording.durationMs)} · {t("{0} questions", recording.questionCount)}
                </p>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                <span className="text-xs font-medium text-muted-foreground">{status}</span>
                <Link
                    href={href}
                    aria-label={`${action}: ${recording.title}`}
                    className="inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {action}<ArrowRight aria-hidden className="size-4" />
                </Link>
            </div>
            {latestAttempt?.status === "Submitted" && latestAttempt.rawScore !== null && (
                <p className="text-xs text-muted-foreground">
                    {t("Latest score")}: <span className="font-semibold text-foreground">{latestAttempt.rawScore}/{latestAttempt.totalQuestions}</span>
                </p>
            )}
        </Card>
    );
}
