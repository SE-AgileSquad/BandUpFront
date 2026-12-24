"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { usePrepareListeningAttemptMutation } from "../_shared/api/listening.queries";
import { LISTENING_PATHS } from "../_shared/constants/listening";

type RecordingPreparationProps = { versionId: string };

export function RecordingPreparation({ versionId }: RecordingPreparationProps) {
    const t = useTranslate();
    const router = useRouter();
    const { mutateAsync: prepareAttempt, isPending } = usePrepareListeningAttemptMutation();
    const [failed, setFailed] = useState(false);
    const requested = useRef(false);

    useEffect(() => {
        if (requested.current) return;
        requested.current = true;
        let cancelled = false;
        void prepareAttempt(versionId)
            .then(({ attemptId }) => {
                if (!cancelled) router.replace(LISTENING_PATHS.attempt(attemptId));
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });
        return () => {
            cancelled = true;
            requested.current = false;
        };
    }, [prepareAttempt, router, versionId]);

    function retry() {
        setFailed(false);
        requested.current = true;
        void prepareAttempt(versionId)
            .then(({ attemptId }) => router.replace(LISTENING_PATHS.attempt(attemptId)))
            .catch(() => setFailed(true));
    }

    if (failed) {
        return (
            <Card role="alert" className="w-full gap-4 rounded-card bg-card p-6">
                <p className="font-semibold text-foreground">{t("The Listening test could not be prepared.")}</p>
                <p className="text-sm text-muted-foreground">{t("Check your connection and try again.")}</p>
                <Button type="button" variant="outline" className="self-start" disabled={isPending} onClick={retry}>{t("Try again")}</Button>
            </Card>
        );
    }

    return (
        <div role="status" aria-busy="true" className="flex min-h-72 w-full flex-col gap-4">
            <div aria-hidden className="h-32 animate-pulse rounded-card bg-muted" />
            <div aria-hidden className="h-64 animate-pulse rounded-card bg-muted" />
            <span className="sr-only">{t("Preparing listening test…")}</span>
        </div>
    );
}
