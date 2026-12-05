import { CircleAlert, CircleCheck } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const profileButtonClass = "h-11 self-start rounded-nav px-6 font-semibold";
export const profileOutlineClass = "text-foreground";
export const profileSubmitClass = "disabled:bg-primary-disabled disabled:opacity-100";

export function ProfileCard({ title, children }: { title: string; children: ReactNode }) {
    const titleId = useId();

    return (
        <section aria-labelledby={titleId} className="flex flex-col gap-4 rounded-card border border-border bg-card p-6">
            <h2 id={titleId} className="text-lg/tight font-semibold text-foreground">{title}</h2>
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

export function ProfileIdentity({ fullName, email }: { fullName: string; email: string }) {
    const initials = fullName.trim().split(/\s+/).slice(0, 2)
        .map((part) => Array.from(part)[0] ?? "").join("").toUpperCase() || "?";

    return (
        <div className="flex items-center gap-4">
            <span aria-hidden className="grid size-[72px] shrink-0 place-items-center rounded-full bg-primary-soft text-lg font-semibold text-accent-foreground">
                {initials}
            </span>
            <div className="min-w-0">
                <p dir="auto" className="text-lg/snug font-semibold wrap-anywhere">{fullName}</p>
                <p className="mt-0.5 text-sm wrap-anywhere text-muted-foreground">{email}</p>
            </div>
        </div>
    );
}

export function ProfileSkeleton() {
    return (
        <div role="status" className="flex flex-col gap-4 lg:gap-6">
            <span className="sr-only">Loading profile</span>
            <div aria-hidden className="h-[324px] rounded-card bg-muted motion-safe:animate-pulse" />
            <div aria-hidden className="h-[136px] rounded-card bg-muted motion-safe:animate-pulse" />
            <div aria-hidden className="h-[152px] rounded-card bg-muted motion-safe:animate-pulse" />
        </div>
    );
}
