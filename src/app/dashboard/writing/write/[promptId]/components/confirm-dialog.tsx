"use client";

import { useCopy } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { Coins } from "lucide-react";
import { createEditorCopy } from "../constants/editor";
import { EditorDialog } from "./editor-dialog";

type ConfirmDialogProps = {
    open: boolean;
    wordCount: number;
    remaining: number | null;
    onConfirm: () => void;
    onClose: () => void;
};

export function ConfirmDialog({
    open,
    wordCount,
    remaining,
    onConfirm,
    onClose,
}: ConfirmDialogProps) {
    const EDITOR_COPY = useCopy(createEditorCopy);
    const copy = EDITOR_COPY.confirm;

    return (
        <EditorDialog
            open={open}
            onClose={onClose}
            title={copy.title}
            description={copy.body(remaining ?? 0)}
        >
            <span className="inline-flex h-[30px] items-center self-start whitespace-nowrap rounded-pill bg-warning-soft px-3 text-[12px] leading-[15px] font-semibold text-warning-soft-foreground">
                {copy.pill(wordCount)}
            </span>
            <Button type="button" variant="gradient" className="h-[50px] w-full" onClick={onConfirm}>
                <Coins className="size-[17px] text-amber-200" aria-hidden="true" />
                {copy.submit}
            </Button>
            <Button
                type="button"
                variant="brand-outline"
                className="h-[50px] w-full"
                onClick={onClose}
            >
                {copy.back}
            </Button>
        </EditorDialog>
    );
}
