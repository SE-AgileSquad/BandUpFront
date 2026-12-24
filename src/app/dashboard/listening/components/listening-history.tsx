"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Headphones } from "lucide-react";
import { usePersian, useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useListeningHistoryQuery } from "../_shared/api/listening.queries";
import { LISTENING_HISTORY_PAGE_SIZE, LISTENING_PATHS } from "../_shared/constants/listening";
import { formatListeningDate } from "../_shared/lib/format-listening";

export function ListeningHistory() {
    const t = useTranslate();
    const isPersian = usePersian();
    const [page, setPage] = useState(1);
    const history = useListeningHistoryQuery(page);
    const pageCount = history.data ? Math.max(1, Math.ceil(history.data.totalCount / LISTENING_HISTORY_PAGE_SIZE)) : 1;

    if (history.isPending) {
        return <div aria-busy="true" className="flex flex-col gap-3">{[1, 2, 3].map((item) => <div key={item} aria-hidden className="h-24 animate-pulse rounded-card bg-muted" />)}</div>;
    }
    if (history.isError) {
        return (
            <div role="alert" className="rounded-card border border-border bg-card p-6">
                <p className="font-semibold">{t("Listening history could not be loaded.")}</p>
                <Button className="mt-4" variant="outline" onClick={() => void history.refetch()}>{t("Try again")}</Button>
            </div>
        );
    }
    if (!history.data.items.length) {
        return <div className="rounded-card border border-dashed border-border bg-card p-8 text-center text-muted-foreground">{t("Your Listening attempts will appear here.")}</div>;
    }

    return (
        <div className="flex flex-col gap-3">
            {history.data.items.map((item) => {
                const href = item.status === "Submitted"
                    ? LISTENING_PATHS.result(item.attemptId)
                    : LISTENING_PATHS.attempt(item.attemptId);
                const stateLabel = item.status === "Submitted"
                    ? t("Submitted")
                    : item.status === "InProgress" ? t("In progress") : t("Ready to start");
                return (
                    <Card key={item.attemptId} className="flex flex-col gap-3 rounded-card bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3">
                            <span className="grid size-10 shrink-0 place-items-center rounded-nav bg-primary-soft text-primary"><Headphones aria-hidden className="size-5" /></span>
                            <div className="min-w-0">
                                <h2 className="truncate font-semibold text-foreground">{item.title}</h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t("Part {0}", item.part)} · {stateLabel} · {item.answeredCount}/{item.totalQuestions} {t("answered")}
                                    {item.submittedAt && ` · ${formatListeningDate(item.submittedAt, isPersian ? "fa-IR" : "en-US")}`}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 sm:justify-end">
                            {item.rawScore !== null && <span className="text-sm font-bold text-foreground">{item.rawScore}/{item.totalQuestions}</span>}
                            {item.isExpired && item.status !== "Submitted" && <span className="text-xs font-medium text-destructive">{t("Time expired")}</span>}
                            <Button asChild variant="outline" size="sm"><Link href={href}>{item.status === "Submitted" ? t("View result") : t("Continue")}</Link></Button>
                            {item.status === "Submitted" && <Button asChild variant="ghost" size="sm"><Link href={LISTENING_PATHS.review(item.attemptId)}>{t("Review")}</Link></Button>}
                        </div>
                    </Card>
                );
            })}
            {pageCount > 1 && (
                <nav aria-label={t("History pages")} className="mt-2 flex items-center justify-between">
                    <Button variant="outline" disabled={page <= 1 || history.isFetching} onClick={() => setPage((value) => value - 1)}><ArrowLeft aria-hidden />{t("Previous")}</Button>
                    <span className="text-sm text-muted-foreground">{t("Page {0} of {1}", page, pageCount)}</span>
                    <Button variant="outline" disabled={page >= pageCount || history.isFetching} onClick={() => setPage((value) => value + 1)}>{t("Next")}<ArrowRight aria-hidden /></Button>
                </nav>
            )}
            <Link href={LISTENING_PATHS.list} className="mt-2 self-start text-sm font-semibold text-primary underline-offset-4 hover:underline">{t("Back to Listening tests")}</Link>
        </div>
    );
}
