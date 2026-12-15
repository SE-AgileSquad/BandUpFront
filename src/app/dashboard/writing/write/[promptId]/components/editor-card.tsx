"use client";

import { useTranslate } from "@/i18n/language";

import { useCopy } from "@/i18n/language";
import { useId } from "react";
import { Coins } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { createEditorCopy } from "../constants/editor";
import { EssayTextarea } from "./essay-textarea";
import { Notice } from "./notice";
import { WordCounter } from "./word-counter";

type EditorCardProps = {
    promptText: string;
    text: string;
    onChange: (value: string) => void;
    wordCount: number;
    locked: boolean;
    noCredits: boolean;
    canSubmit: boolean;
    onSubmit: () => void;
};

export function EditorCard({
    promptText,
    text,
    onChange,
    wordCount,
    locked,
    noCredits,
    canSubmit,
    onSubmit,
}: EditorCardProps) {
    const t = useTranslate();
    const EDITOR_COPY = useCopy(createEditorCopy);
    const counterId = useId();

    return (
        <form
            aria-busy={locked}
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
            className="flex min-w-0 flex-col gap-4 rounded-[28px] border border-border bg-card p-5 shadow-sm sm:p-[25px]"
        >
            <span className="inline-flex h-[30px] items-center self-start whitespace-nowrap rounded-pill bg-primary-soft px-3 text-[12px] leading-[15px] font-semibold text-primary">
                {EDITOR_COPY.pill}
            </span>

            <p dir="ltr" lang="en" className="text-[16px] leading-[24px] font-semibold text-foreground">{promptText}</p>

            <EssayTextarea value={text} onChange={onChange} readOnly={locked} describedBy={counterId} />
            <WordCounter id={counterId} count={wordCount} />

            {noCredits && (
                <Notice tone="danger" title={EDITOR_COPY.noCredits.title}>
                    {EDITOR_COPY.noCredits.body}
                    {" "}<Link href={DASHBOARD_ROUTES.BILLING} className="font-semibold text-accent-foreground underline underline-offset-4">{t("Open Billing")}</Link>
                </Notice>
            )}

            <Button
                type="submit"
                variant="gradient"
                className="h-[50px] w-full bg-[length:200%_200%] bg-[position:0%_50%] shadow-lg shadow-primary/25 transition-[background-position,box-shadow] duration-500 hover:bg-[position:100%_50%] hover:shadow-xl hover:shadow-primary/30 motion-reduce:transition-none"
                disabled={!canSubmit}
            >
                <span className="inline-flex items-center gap-2">
                    {locked ? EDITOR_COPY.submitting : EDITOR_COPY.submit}
                </span>
                <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-2.5 text-[13px] font-semibold">
                    <Coins className="size-[17px] text-amber-200" aria-hidden="true" />
                    1×
                </span>
            </Button>

            {locked && (
                <div className="flex flex-col gap-4">
                    <div
                        role="progressbar"
                        aria-label={EDITOR_COPY.progressLabel}
                        className="h-2 overflow-hidden rounded-pill bg-primary-soft"
                    >
                        <div className="h-full w-[17%] rounded-pill bg-primary motion-safe:animate-writing-slide" />
                    </div>
                    <p role="status" className="text-[13px] leading-[20px] text-muted-foreground">
                        {EDITOR_COPY.submittingHelper}
                    </p>
                </div>
            )}
        </form>
    );
}
