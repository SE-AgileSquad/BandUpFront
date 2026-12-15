"use client";

import { useTranslate } from "@/i18n/language";

import { CircleAlert, CircleCheck, type LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const profileButtonClass = "h-11 self-start rounded-nav px-6 font-semibold";
export const profileOutlineClass = "text-foreground";
export const profileSubmitClass = "disabled:bg-primary-disabled disabled:opacity-100";

type ProfileCardProps = {
    title: string;
    icon?: LucideIcon;
    description?: string;
    className?: string;
    children: ReactNode;
};

export function ProfileCard({ title, icon: Icon, description, className, children }: ProfileCardProps) {
    const titleId = useId();

    return (
        <section aria-labelledby={titleId} className={cn("flex min-w-0 flex-col gap-5 rounded-card border border-border/80 bg-card/80 p-5 shadow-sm shadow-primary/5 backdrop-blur-md sm:p-6", className)}>
            <div className="flex items-center gap-3">
                {Icon && (
                    <span className="grid size-10 shrink-0 place-items-center rounded-nav bg-primary-soft text-accent-foreground">
                        <Icon aria-hidden className="size-[18px]" />
                    </span>
                )}
                <div>
                    <h2 id={titleId} className="text-lg/tight font-semibold text-foreground">{title}</h2>
                    {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
                </div>
            </div>
            {children}
        </section>
    );
}

export function ProfileNotice({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
    const success = tone === "success";
    const Icon = success ? CircleCheck : CircleAlert;

    return (
        <p
            role={success ? "status" : "alert"}
            className={cn(
                "flex items-start gap-2.5 rounded-nav border px-4 py-3 text-sm font-medium",
                success ? "border-success/50 bg-success-bg text-success" : "border-destructive/50 bg-destructive-bg text-destructive",
            )}
        >
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
            {children}
        </p>
    );
}

export function ProfileSkeleton() {
    const t = useTranslate();
    return (
        <div role="status" className="grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] xl:gap-6">
            <span className="sr-only">{t("Loading profile")}</span>
            <div aria-hidden className="h-80 rounded-card bg-muted motion-safe:animate-pulse" />
            <div aria-hidden className="h-40 rounded-card bg-muted motion-safe:animate-pulse" />
        </div>
    );
}
