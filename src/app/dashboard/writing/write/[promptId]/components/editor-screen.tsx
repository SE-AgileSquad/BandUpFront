"use client";

import { useTranslate } from "@/i18n/language";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WRITING_PATHS } from "@/app/dashboard/writing/_shared/constants/writing";
import { Button } from "@/components/ui/button";
import { createEditorCopy } from "../constants/editor";
import { useEssayEditor } from "../hooks/use-essay-editor";
import { ConfirmDialog } from "./confirm-dialog";
import { EditorAside } from "./editor-aside";
import { EditorCard } from "./editor-card";
import { EditorSkeleton } from "./editor-skeleton";
import { SessionExpiredDialog } from "./session-expired-dialog";
import { UncertainView } from "./uncertain-view";

function PromptError({ onRetry }: { onRetry: () => void }) {
    const t = useTranslate();
    const EDITOR_COPY = useCopy(createEditorCopy);
    const copy = EDITOR_COPY.promptError;
    return (
        <div className="flex flex-col items-start gap-3 rounded-card border border-border bg-card p-6">
            <h1 className="text-[18px] leading-[22px] font-bold">{copy.title}</h1>
            <p className="text-[14px] leading-[21px] text-muted-foreground">{copy.text}</p>
            <div className="flex flex-wrap gap-2.5">
                <Button type="button" variant="brand-outline" onClick={onRetry}>
                    {copy.retry}
                </Button>
                <Button asChild variant="brand-outline">
                    <Link href={WRITING_PATHS.HOME}>{t("Writing")}</Link>
                </Button>
            </div>
        </div>
    );
}

export function EditorScreen({ promptId }: { promptId: string }) {
    const t = useTranslate();
    const EDITOR_COPY = useCopy(createEditorCopy);
    const editor = useEssayEditor(promptId);
    const { prompt } = editor;

    if (editor.promptState === "pending") return <EditorSkeleton />;
    if (editor.promptState === "missing" || !prompt) {
        return <PromptError onRetry={editor.retryPrompts} />;
    }
    if (editor.phase === "uncertain") return <UncertainView promptTitle={prompt.title} />;

    return (
        <div className="flex flex-col gap-4 lg:gap-5">
            <div className="flex items-center gap-3">
                <Link
                    href={WRITING_PATHS.HOME}
                    aria-label={t("Back to Writing options")}
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                    <ArrowLeft aria-hidden className="size-5" />
                </Link>
                <h1 className="text-page-title text-foreground">{EDITOR_COPY.title}</h1>
            </div>
            <p dir="ltr" lang="en" className="text-[15px] leading-[18px] text-muted-foreground">{prompt.title}</p>

            <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6">
                <EditorCard
                    promptText={prompt.promptText}
                    text={editor.text}
                    onChange={editor.setText}
                    wordCount={editor.wordCount}
                    locked={editor.locked}
                    noCredits={editor.noCredits}
                    canSubmit={editor.canOpenConfirm}
                    onSubmit={editor.openConfirm}
                />
                <EditorAside remaining={editor.remaining} creditsError={editor.creditsError} />
            </div>

            <ConfirmDialog
                open={editor.phase === "confirming"}
                wordCount={editor.wordCount}
                remaining={editor.remaining}
                onConfirm={editor.confirmSubmit}
                onClose={editor.closeDialog}
            />
            <SessionExpiredDialog
                open={editor.phase === "sessionExpired"}
                onSignIn={editor.signIn}
            />
        </div>
    );
}
