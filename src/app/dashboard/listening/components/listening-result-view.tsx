"use client";

import Link from "next/link";
import { ArrowLeft, Check, CircleHelp, X } from "lucide-react";
import { useTranslate } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useListeningResultQuery } from "../_shared/api/listening.queries";
import { LISTENING_PATHS } from "../_shared/constants/listening";

export function ListeningResultView({ attemptId }: { attemptId: string }) {
    const t = useTranslate();
    const result = useListeningResultQuery(attemptId);

    if (result.isPending) return <div role="status" aria-busy="true" className="mx-auto h-80 w-full max-w-3xl animate-pulse rounded-card bg-muted" />;
    if (result.isError || !result.data) {
        return (
            <Card className="mx-auto max-w-lg gap-4 rounded-card bg-card p-6">
                <p className="font-semibold">{t("Your Listening result could not be loaded.")}</p>
                <Button variant="outline" onClick={() => void result.refetch()}>{t("Try again")}</Button>
                <Button asChild variant="ghost"><Link href={LISTENING_PATHS.history}>{t("Back to history")}</Link></Button>
            </Card>
        );
    }

    const item = result.data;
    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
            <header className="text-center">
                <p className="text-sm font-semibold text-primary">{t("Listening test complete")}</p>
                <h1 className="mt-1 text-3xl font-bold text-foreground">{item.rawScore}/{item.totalQuestions}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{t("Raw score")}</p>
            </header>
            <Card className="grid gap-3 rounded-card bg-card p-5 sm:grid-cols-3">
                <div className="flex items-center gap-3 rounded-nav bg-muted p-4"><Check aria-hidden className="size-5 text-success" /><div><p className="text-xs text-muted-foreground">{t("Correct")}</p><p className="text-xl font-bold">{item.correctCount}</p></div></div>
                <div className="flex items-center gap-3 rounded-nav bg-muted p-4"><X aria-hidden className="size-5 text-destructive" /><div><p className="text-xs text-muted-foreground">{t("Incorrect")}</p><p className="text-xl font-bold">{item.incorrectCount}</p></div></div>
                <div className="flex items-center gap-3 rounded-nav bg-muted p-4"><CircleHelp aria-hidden className="size-5 text-muted-foreground" /><div><p className="text-xs text-muted-foreground">{t("Unanswered")}</p><p className="text-xl font-bold">{item.unansweredCount}</p></div></div>
            </Card>
            {item.questionTypeBreakdown && (
                <Card className="gap-3 rounded-card bg-card p-5">
                    <h2 className="font-semibold text-foreground">{t("By question type")}</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-nav border border-border p-4"><p className="text-sm text-muted-foreground">{t("Multiple choice")}</p><p className="mt-1 font-semibold">{item.questionTypeBreakdown.singleChoice.correctCount}/{item.questionTypeBreakdown.singleChoice.totalQuestions} {t("correct")}</p></div>
                        <div className="rounded-nav border border-border p-4"><p className="text-sm text-muted-foreground">{t("Sentence completion")}</p><p className="mt-1 font-semibold">{item.questionTypeBreakdown.sentenceCompletion.correctCount}/{item.questionTypeBreakdown.sentenceCompletion.totalQuestions} {t("correct")}</p></div>
                    </div>
                </Card>
            )}
            <div className="flex flex-wrap justify-center gap-3">
                <Button asChild><Link href={LISTENING_PATHS.review(attemptId)}>{t("Review answers and evidence")}</Link></Button>
                <Button asChild variant="outline"><Link href={LISTENING_PATHS.list}>{t("Back to Listening tests")}</Link></Button>
                <Button asChild variant="ghost"><Link href={LISTENING_PATHS.history}><ArrowLeft aria-hidden />{t("History")}</Link></Button>
            </div>
        </div>
    );
}
