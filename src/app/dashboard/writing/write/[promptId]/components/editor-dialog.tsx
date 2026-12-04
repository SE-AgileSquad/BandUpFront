"use client";

import type { ReactNode } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from "@/components/ui/dialog";

type EditorDialogProps = {
    open: boolean;
    title: string;
    description: string;
    dismissible?: boolean;
    onClose?: () => void;
    extra?: ReactNode;
    children: ReactNode;
};

export function EditorDialog({
    open,
    title,
    description,
    dismissible = true,
    onClose,
    extra,
    children,
}: EditorDialogProps) {
    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next && dismissible) onClose?.();
            }}
        >
            <DialogContent
                onEscapeKeyDown={(event) => {
                    if (!dismissible) event.preventDefault();
                }}
                onInteractOutside={(event) => {
                    if (!dismissible) event.preventDefault();
                }}
                className="w-[min(520px,calc(100%-2rem))] max-w-none gap-0 rounded-[32px] p-7 sm:max-w-[520px] [&>button:last-child]:hidden"
            >
                <div className="flex flex-col gap-[18px]">
                    <div className="flex flex-col gap-2 rounded-card border border-border p-6">
                        <DialogTitle className="text-[20px] leading-[28px] font-semibold text-foreground">
                            {title}
                        </DialogTitle>
                        <DialogDescription className="text-[14px] leading-[23px] text-muted-foreground">
                            {description}
                        </DialogDescription>
                        {extra}
                    </div>
                    {children}
                </div>
            </DialogContent>
        </Dialog>
    );
}