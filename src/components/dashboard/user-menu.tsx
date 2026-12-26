"use client";

import { ProfilePhoto } from "./profile-photo";

import { usePersian, useTranslate } from "@/i18n/language";

import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DASHBOARD_COPY } from "@/constants/dashboard-nav";
import { DASHBOARD_ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/utils";

const { userMenu } = DASHBOARD_COPY;

export function UserMenu({
    variant = "avatar",
    compact = false,
    mobileTab = false,
}: {
    variant?: "sidebar" | "avatar";
    compact?: boolean;
    mobileTab?: boolean;
}) {
    const isFa = usePersian();
    const t = useTranslate();
    const { user } = useAuth();
    const logout = useLogout();
    const sidebar = variant === "sidebar";

    if (!user) {
        return (
            <div
                aria-hidden
                className={cn(
                    "animate-pulse bg-muted",
                    sidebar
                        ? compact
                            ? "mx-auto size-10 rounded-full"
                            : "h-12 flex-1 rounded-nav"
                        : mobileTab
                            ? "mx-auto size-6 rounded-full"
                            : "size-9 rounded-full",
                )}
            />
        );
    }

    const fullName = user.displayName;
    const initial = Array.from(fullName.trim())[0]?.toUpperCase() ?? "?";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label={t(userMenu.label)}
                    className={cn(
                        "flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        sidebar
                            ? compact
                                ? "mx-auto size-12 justify-center rounded-nav hover:bg-primary-soft/60"
                                : "min-h-12 min-w-0 flex-1 rounded-nav px-2 hover:bg-primary-soft/60"
                            : mobileTab
                                ? "flex h-16 w-16 flex-col justify-center gap-1 rounded-nav text-muted-foreground"
                                : "rounded-full",
                    )}
                    title={fullName}
                >
                    <span
                        aria-hidden
                        className={cn(
                            "grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary-soft text-[14px] font-semibold text-primary",
                            mobileTab ? "size-7 text-xs" : "size-9",
                        )}
                    >
                        <ProfilePhoto fallback={initial} />
                    </span>
                    {mobileTab && <span className="text-[11px] leading-[14px] font-medium">{t("Profile")}</span>}
                    {sidebar && !compact && (
                        <>
                            <span className="min-w-0 flex-1 wrap-anywhere text-start text-[14px] leading-[21px] font-semibold text-foreground">
                                <bdi>{fullName}</bdi>
                            </span>
                            <ChevronsUpDown
                                aria-hidden
                                className="size-4 shrink-0 text-muted-foreground"
                            />
                        </>
                    )}
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align={sidebar ? "start" : mobileTab ? "center" : "end"}
                side={mobileTab ? "top" : compact ? (isFa ? "left" : "right") : sidebar ? "top" : "bottom"}
                className="min-w-52"
            >
                <DropdownMenuItem asChild>
                    <Link href={DASHBOARD_ROUTES.PROFILE}><UserRound aria-hidden />{t("Profile")}</Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                    disabled={logout.isPending}
                    onSelect={() => logout.mutate()}
                >
                    <LogOut aria-hidden className="size-4" />
                    {t(logout.isPending ? userMenu.loggingOut : userMenu.logOut)}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
