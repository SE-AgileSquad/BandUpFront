"use client";

import { useId } from "react";
import { Button } from "@/components/ui/button";
import { EDITOR_COPY } from "../constants/editor";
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
    const counterId = useId();

    return (
        <form
            aria-busy={locked}
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
            className="flex min-w-0 flex-col gap-4 rounded-[28px] border border-border bg-card p-[25px]"
        >
            <span className="inline-flex h-[30px] items-center self-start whitespace-nowrap rounded-pill bg-primary-soft px-3 text-[12px] leading-[15px] font-semibold text-primary">
                {EDITOR_COPY.pill}
            </span>

            <p className="text-[16px] leading-[24px] font-semibold text-foreground">{promptText}</p>

            <EssayTextarea value={text} onChange={onChange} readOnly={locked} describedBy={counterId} />
            <WordCounter id={counterId} count={wordCount} />

            {noCredits && (
                <Notice tone="danger" title={EDITOR_COPY.noCredits.title}>
                    {EDITOR_COPY.noCredits.body}
                </Notice>
            )}

            <Button type="submit" variant="gradient" className="h-[50px] w-full" disabled={!canSubmit}>
                {locked ? EDITOR_COPY.submitting : EDITOR_COPY.submit}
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