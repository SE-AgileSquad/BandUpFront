"use client";

import { useTranslate } from "@/i18n/language";

import { useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { LanguageToggle } from "@/i18n/language";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DASHBOARD_COPY, SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { cn } from "@/lib/utils";
import { CreditsCard } from "./credits-card";
import { SidebarNavItem } from "./sidebar-nav-item";
import { UserMenu } from "./user-menu";
import { AdminNavLink } from "./admin-nav-link";

export function Sidebar() {
    const t = useTranslate();
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside
            className={cn(
                "sticky top-0 hidden h-dvh shrink-0 flex-col gap-1.5 overflow-x-hidden overflow-y-auto border-e border-border/70 bg-card/65 py-6 shadow-[8px_0_32px_-24px_rgba(70,50,130,0.28)] backdrop-blur-xl transition-[width,padding] duration-200 ease-out motion-reduce:transition-none lg:flex",
                collapsed ? "w-[76px] px-3" : "w-65 px-5",
            )}
        >
            <div className={cn("flex items-center", collapsed ? "flex-col gap-3" : "justify-between")}>
                <Logo iconOnly={collapsed} className={collapsed ? "self-center" : "self-start"} />
                <button
                    type="button"
                    aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
                    aria-expanded={!collapsed}
                    title={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
                    onClick={() => setCollapsed((value) => !value)}
                    className="grid size-10 shrink-0 place-items-center rounded-nav text-muted-foreground outline-none transition-colors hover:bg-primary-soft/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {collapsed ? (
                        <PanelLeftOpen aria-hidden className="size-5" />
                    ) : (
                        <PanelLeftClose aria-hidden className="size-5" />
                    )}
                </button>
            </div>
            <div aria-hidden className={cn("shrink-0", collapsed ? "h-2" : "h-4")} />
            <nav aria-label={t(DASHBOARD_COPY.mainNavLabel)}>
                <ul className="flex flex-col gap-1.5">
                    {SIDEBAR_ITEMS.map((item) => (
                        <li key={item.href}>
                            <SidebarNavItem {...item} collapsed={collapsed} />
                        </li>
                    ))}
                </ul>
                <AdminNavLink compact={collapsed} />
            </nav>
            <div className="flex-1" />
            {!collapsed && <CreditsCard />}
            <div className={cn("mt-2 flex items-center gap-2", collapsed && "flex-col")}>
                <LanguageToggle variant={collapsed ? "icon" : "wide"} />
                <ThemeToggle className="size-10" />
            </div>
            <div className="flex min-w-0 border-t border-border/70 pt-2">
                <UserMenu variant="sidebar" compact={collapsed} />
            </div>
        </aside>
    );
}
