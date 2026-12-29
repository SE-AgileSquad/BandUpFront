"use client";

import { useCopy } from "@/i18n/language";
import { Button } from "@/components/ui/button";
import { createEditorCopy } from "../constants/editor";
import { EditorDialog } from "./editor-dialog";

type SessionExpiredDialogProps = { open: boolean; onSignIn: () => void };

export function SessionExpiredDialog({ open, onSignIn }: SessionExpiredDialogProps) {
    const EDITOR_COPY = useCopy(createEditorCopy);
    const copy = EDITOR_COPY.expired;

    return (
        <EditorDialog
            open={open}
            dismissible={false}
            title={copy.title}
            description={copy.body}
            extra={
                <p className="text-[14px] leading-[21px] font-semibold text-foreground">
                    {copy.emphasis}
                </p>
            }
        >
            <Button type="button" variant="gradient" className="h-[50px] w-full" onClick={onSignIn}>
                {copy.action}
            </Button>
        </EditorDialog>
    );
}