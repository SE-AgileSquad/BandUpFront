import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "warning" | "success";

const PILL: Record<Tone, string> = {
    primary: "bg-primary-soft text-primary",
    warning: "bg-warning-soft text-warning-soft-foreground",
    success: "bg-success-bg text-success",
};

type StatusCardProps = {
    tone: Tone;
    pill: string;
    heading: string;
    body: string;
    children?: ReactNode;
};

export function StatusCard({ tone, pill, heading, body, children }: StatusCardProps) {
    return (
        <div className="rounded-card border border-border bg-card p-6 md:p-8">
            <div className="mx-auto flex max-w-[560px] flex-col items-center gap-4 text-center">
                <span
                    className={cn(
                        "inline-flex h-[23px] shrink-0 items-center whitespace-nowrap rounded-pill px-[10px] py-1 text-[12px] leading-[15px] font-semibold",
                        PILL[tone],
                    )}
                >
                    {pill}
                </span>
                <div aria-live="polite" className="flex flex-col items-center gap-4">
                    <h2 className="text-[28px] leading-[34px] font-semibold text-foreground">{heading}</h2>
                    <p className="text-[15px] leading-[23px] text-muted-foreground">{body}</p>
                </div>
                {children}
            </div>
        </div>
    );
}