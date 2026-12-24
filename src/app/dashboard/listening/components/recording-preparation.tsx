"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock3, Headphones, ListChecks } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useListeningRecordingQuery, usePrepareListeningAttemptMutation } from "../_shared/api/listening.queries";
import { LISTENING_PATHS } from "../_shared/constants/listening";
import { formatListeningDuration } from "../_shared/lib/format-listening";

type RecordingPreparationProps = { versionId: string };

export function RecordingPreparation({ versionId }: RecordingPreparationProps) {
    const t = useTranslate();
    const router = useRouter();
    const recording = useListeningRecordingQuery(versionId);
    const prepare = usePrepareListeningAttemptMutation();
    const [actionError, setActionError] = useState(false);

    if (recording.isPending) {
        return <div role="status" aria-busy="true" className="h-72 animate-pulse rounded-card bg-muted" />;
    }
    if (recording.isError || !recording.data) {
        return (
            <div role="alert" className="rounded-card border border-border bg-card p-6">
                <p className="font-semibold">{t("This Listening test is unavailable.")}</p>
                <p className="mt-2 text-sm text-muted-foreground">{t("It may have been archived or could not be loaded.")}</p>
                <div className="mt-4 flex gap-3">
                    <Button variant="outline" onClick={() => router.push(LISTENING_PATHS.list)}><ArrowLeft aria-hidden />{t("Back to Listening")}</Button>
                    <Button variant="outline" onClick={() => void recording.refetch()}>{t("Try again")}</Button>
                </div>
            </div>
        );
    }

    const item = recording.data;
    async function handlePrepare() {
        setActionError(false);
        try {
            const result = await prepare.mutateAsync(item.recordingVersionId);
            router.push(LISTENING_PATHS.attempt(result.attemptId));
        } catch {
            setActionError(true);
        }
    }

    return (
        <div className="flex flex-col gap-5">
            <Button type="button" variant="outline" className="self-start" onClick={() => router.push(LISTENING_PATHS.list)}>
                <ArrowLeft aria-hidden />{t("All Listening tests")}
            </Button>
            <Card className="gap-5 rounded-card bg-card p-6 sm:p-8">
                <div className="flex items-start gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-nav bg-primary-soft text-primary">
                        <Headphones aria-hidden className="size-6" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-primary">{t("Part {0}", item.part)} · {t("Version {0}", item.version)}</p>
                        <h2 className="mt-1 text-2xl leading-8 font-bold text-foreground">{item.title}</h2>
                    </div>
                </div>
                {item.context && <p className="max-w-3xl text-[15px] leading-6 text-muted-foreground">{item.context}</p>}
                <div className="grid gap-3 sm:grid-cols-3">
                    <div className="flex items-center gap-3 rounded-nav bg-muted p-4">
                        <Clock3 aria-hidden className="size-5 text-primary" />
                        <div><p className="text-xs text-muted-foreground">{t("Recording length")}</p><p className="font-semibold">{formatListeningDuration(item.durationMs)}</p></div>
                    </div>
                    <div className="flex items-center gap-3 rounded-nav bg-muted p-4">
                        <ListChecks aria-hidden className="size-5 text-primary" />
                        <div><p className="text-xs text-muted-foreground">{t("Scored questions")}</p><p className="font-semibold">{item.questionCount}</p></div>
                    </div>
                    <div className="flex items-center gap-3 rounded-nav bg-muted p-4">
                        <Headphones aria-hidden className="size-5 text-primary" />
                        <div><p className="text-xs text-muted-foreground">{t("Playback")}</p><p className="font-semibold">{t("One forward playback")}</p></div>
                    </div>
                </div>
                <div className="border-t border-border pt-5">
                    <p className="text-sm leading-6 text-muted-foreground">
                        {t("Preparing is untimed. The attempt timer starts only when you select Start. Your answers save as you work, and the test submits when the deadline is reached.")}
                    </p>
                    {actionError && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{t("The attempt could not be prepared. Please try again.")}</p>}
                    <Button type="button" className="mt-5" disabled={prepare.isPending} onClick={() => void handlePrepare()}>
                        {prepare.isPending ? t("Preparing…") : t("Prepare listening test")}
                    </Button>
                </div>
            </Card>
        </div>
    );
}
