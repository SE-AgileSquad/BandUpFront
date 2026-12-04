import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "warning" | "success" | "danger";

const TONE: Record<Tone, string> = {
    warning: "border-warning-soft-foreground/30 bg-warning-soft text-warning-soft-foreground",
    success: "border-success/30 bg-success-bg text-success",
    danger: "border-destructive/30 bg-destructive-bg text-destructive",
};

type NoticeProps = {
    tone: Tone;
    title: ReactNode;
    children: ReactNode;
    className?: string;
};

export function Notice({ tone, title, children, className }: NoticeProps) {
    return (
        <div
            role={tone === "danger" ? "alert" : "status"}
            className={cn("flex flex-col gap-1 rounded-[20px] border px-5 py-4", TONE[tone], className)}
        >
            <p className="text-[15px] leading-[22px] font-semibold">{title}</p>
            <p className="text-[14px] leading-[21px] font-normal text-foreground">{children}</p>
        </div>
    );
}