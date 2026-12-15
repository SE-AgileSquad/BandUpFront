"use client";

import { useTranslate } from "@/i18n/language";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isRouteActive, type NavItem } from "@/constants/dashboard-nav";
import { cn } from "@/lib/utils";

export function SidebarNavItem({
    label,
    href,
    icon: Icon,
    collapsed = false,
}: NavItem & { collapsed?: boolean }) {
    const t = useTranslate();
    const pathname = usePathname();
    const active = isRouteActive(pathname, href);

    return (
        <Link
            href={href}
            aria-current={active ? "page" : undefined}
            aria-label={t(label)}
            title={collapsed ? t(label) : undefined}
            className={cn(
                "flex w-full items-center rounded-nav text-[15px] leading-[22px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                collapsed ? "justify-center p-3" : "gap-2.5 px-3.5 py-[11px]",
                active
                    ? "bg-primary-soft font-semibold text-primary"
                    : "font-medium text-muted-foreground hover:bg-primary-soft/60",
            )}
        >
            <Icon aria-hidden className="size-[18px] shrink-0" strokeWidth={1.8} />
            {collapsed ? <span className="sr-only">{t(label)}</span> : t(label)}
        </Link>
    );
}
