"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import {
    useListeningHistoryQuery,
    useListeningRecordingsQuery,
} from "../_shared/api/listening.queries";
import { LISTENING_PATHS } from "../_shared/constants/listening";
import type { ListeningHistoryItem } from "../_shared/types";
import { RecordingCard } from "./recording-card";

function CatalogSkeleton() {
    return (
        <div aria-busy="true" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
                <div key={index} aria-hidden className="h-52 animate-pulse rounded-card border border-border bg-muted" />
            ))}
        </div>
    );
}

export function ListeningCatalog() {
    const t = useTranslate();
    const [page, setPage] = useState(1);
    const [part, setPart] = useState<number | undefined>();
    const recordings = useListeningRecordingsQuery(page, part);
    const history = useListeningHistoryQuery(1);
    const latestByVersion = useMemo(() => {
        const items = history.data?.items ?? [];
        const map = new Map<string, ListeningHistoryItem>();
        for (const item of items) {
            if (!map.has(item.recordingVersionId)) map.set(item.recordingVersionId, item);
        }
        return map;
    }, [history.data]);
    const pageCount = recordings.data
        ? Math.max(1, Math.ceil(recordings.data.totalCount / recordings.data.pageSize))
        : 1;

    return (
        <section aria-label={t("Published listening tests")} className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <p className="max-w-2xl text-[15px] leading-[22px] text-muted-foreground">
                    {t("Choose a published recording. Each Listening test has ten scored questions and one forward playback.")}
                </p>
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                    {t("Part")}
                    <select
                        value={part ?? "all"}
                        onChange={(event) => {
                            const nextPart = event.target.value === "all" ? undefined : Number(event.target.value);
                            setPart(nextPart);
                            setPage(1);
                        }}
                        className="h-10 rounded-field border border-border bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <option value="all">{t("All parts")}</option>
                        {[1, 2, 3, 4].map((value) => <option key={value} value={value}>{t("Part {0}", value)}</option>)}
                    </select>
                </label>
            </div>

            {recordings.isPending ? <CatalogSkeleton /> : recordings.isError ? (
                <div role="alert" className="flex flex-col items-start gap-3 rounded-card border border-border bg-card p-6">
                    <p className="font-semibold text-foreground">{t("Listening tests could not be loaded.")}</p>
                    <p className="text-sm text-muted-foreground">{t("Check your connection and try again.")}</p>
                    <Button type="button" variant="outline" onClick={() => void recordings.refetch()}>{t("Try again")}</Button>
                </div>
            ) : recordings.data.items.length === 0 ? (
                <div className="rounded-card border border-dashed border-border bg-card p-8 text-center">
                    <p className="font-semibold text-foreground">{t("No published Listening tests yet")}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{t("Published recordings will appear here when they are available.")}</p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {recordings.data.items.map((recording) => (
                        <RecordingCard
                            key={recording.recordingVersionId}
                            recording={recording}
                            latestAttempt={latestByVersion.get(recording.recordingVersionId)}
                        />
                    ))}
                </div>
            )}

            {!recordings.isError && recordings.data && pageCount > 1 && (
                <nav aria-label={t("Listening test pages")} className="flex items-center justify-between gap-3">
                    <Button variant="outline" disabled={page <= 1 || recordings.isFetching} onClick={() => setPage((value) => value - 1)}>
                        <ArrowLeft aria-hidden />{t("Previous")}
                    </Button>
                    <span className="text-sm text-muted-foreground">{t("Page {0} of {1}", page, pageCount)}</span>
                    <Button variant="outline" disabled={page >= pageCount || recordings.isFetching} onClick={() => setPage((value) => value + 1)}>
                        {t("Next")}<ArrowRight aria-hidden />
                    </Button>
                </nav>
            )}
            <div className="flex justify-end">
                <Link href={LISTENING_PATHS.history} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                    {t("View Listening history")}
                </Link>
            </div>
        </section>
    );
}
