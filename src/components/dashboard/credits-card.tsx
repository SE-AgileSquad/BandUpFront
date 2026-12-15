"use client";

import { usePersian, useTranslate } from "@/i18n/language";

import { DASHBOARD_COPY } from "@/constants/dashboard-nav";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useWritingCredits } from "@/hooks/use-writing-credits";
import { useBillingQuery } from "@/lib/billing";
import { Coins } from "lucide-react";
import Link from "next/link";

const { credits } = DASHBOARD_COPY;

export function CreditsCard() {
    const isFa = usePersian();
    const t = useTranslate();
    const account = useWritingCredits();
    const balance = useBillingQuery<{ balance: number }>("credits");
    const data = balance.dataUpdatedAt >= account.dataUpdatedAt ? balance.data?.balance ?? account.data : account.data;
    const isPending = account.isPending && data == null;

    return (
        <Link href={DASHBOARD_ROUTES.BILLING}
            aria-busy={isPending}
            className="group relative flex flex-col gap-2 overflow-hidden rounded-btn border border-border bg-linear-to-br from-primary-soft to-card/60 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/20 motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
        >
            {/* glass shine sweep */}
            <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-white/70 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:animate-shine motion-reduce:hidden dark:via-white/15"
            />

            <p className="relative flex items-center gap-2 text-[13px] leading-[1.4] font-medium text-muted-foreground">
                <Coins aria-hidden className="size-4 shrink-0 text-primary" />
                {t(credits.title)}
            </p>

            {isPending ? (
                <div aria-hidden className="relative flex flex-col gap-2">
                    <div className="h-4 w-28 animate-pulse rounded-pill bg-card" />
                    <div className="h-2 w-full animate-pulse rounded-pill bg-card" />
                </div>
            ) : data === null || data === undefined ? (
                <p className="relative text-[16px] leading-[24px] font-bold text-muted-foreground">
                    {t(credits.unavailable)}
                </p>
            ) : data > 0 ? (
                <p className="relative text-[16px] leading-[24px] font-bold text-rainbow">
                    {isFa ? `${data.toLocaleString("fa-IR")} اعتبار باقی مانده` : credits.remaining(data)}
                </p>
            ) : (
                <p className="relative text-[16px] leading-[24px] font-bold text-foreground">
                    {t(credits.none)}
                </p>
            )}
        </Link>
    );
}
