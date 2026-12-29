"use client";

import { useTranslate } from "@/i18n/language";

import Link from "next/link";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import { canAccessAdmin } from "@/lib/admin-access";
import { cn } from "@/lib/utils";

export function AdminNavLink({
    mobile = false,
    compact = false,
}: {
    mobile?: boolean;
    compact?: boolean;
}) {
    const t = useTranslate();
    const { user } = useAuth();
    if (!canAccessAdmin(user?.role)) return null;

    return (
        <Button
            asChild
            variant="outline"
            size={mobile || compact ? "icon" : "lg"}
            className={cn(
                "rounded-xl",
                compact
                    ? "mx-auto mt-2 flex size-10"
                    : mobile
                      ? "size-10"
                      : "mt-3 w-full justify-start px-3",
            )}
        >
            <Link
                href={ROUTES.ADMIN}
                aria-label={t("Admin Panel")}
                title={mobile || compact ? t("Admin Panel") : undefined}
            >
                <Shield aria-hidden className="size-[18px] shrink-0" strokeWidth={1.8} />
                {!mobile && !compact && t("Admin Panel")}
            </Link>
        </Button>
    );
}
