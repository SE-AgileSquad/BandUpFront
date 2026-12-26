import type { Metadata } from "next";
import {
    BookOpenCheck,
    BookOpen,
    GraduationCap,
    Headphones,
    History,
    Wallet,
    House,
    Languages,
    Layers,
    PenLine,
    type LucideIcon,
} from "lucide-react";
import { DASHBOARD_ROUTES } from "./routes";

export type NavItem = { label: string; href: string; icon: LucideIcon };

export type MobileTab =
    | { kind: "link"; label: string; href: string; icon: LucideIcon }
    | { kind: "practice"; label: string; icon: LucideIcon };

export const DASHBOARD_PAGE_TITLES = {
    home: "Dashboard",
    lessons: "Lessons",
    reading: "Reading tests",
    listening: "Listening",
    mistakes: "My Mistakes",
    paraphrase: "Paraphrase trainer",
    wordCards: "Word cards",
    writing: "Writing",
    assistant: "Assistant",
    search: "Search",
    history: "Test history",
    billing: "Billing",
} as const;

const T = DASHBOARD_PAGE_TITLES;
const R = DASHBOARD_ROUTES;

export const SIDEBAR_ITEMS: NavItem[] = [
    { label: T.home, href: R.HOME, icon: House },
    { label: T.lessons, href: R.LESSONS, icon: GraduationCap },
    { label: T.reading, href: R.READING, icon: BookOpenCheck },
    { label: T.listening, href: R.LISTENING, icon: Headphones },
    { label: T.paraphrase, href: R.PARAPHRASE, icon: Languages },
    { label: T.wordCards, href: R.WORD_CARDS, icon: Layers },
    { label: T.writing, href: R.WRITING, icon: PenLine },
];

export const PRACTICE_ITEMS: NavItem[] = [
    { label: T.lessons, href: R.LESSONS, icon: GraduationCap },
    { label: T.reading, href: R.READING, icon: BookOpenCheck },
    { label: T.listening, href: R.LISTENING, icon: Headphones },
    { label: T.paraphrase, href: R.PARAPHRASE, icon: Languages },
    { label: T.wordCards, href: R.WORD_CARDS, icon: Layers },
    { label: T.writing, href: R.WRITING, icon: PenLine },
];

export const MOBILE_TABS: MobileTab[] = [
    { kind: "link", label: "Home", href: R.HOME, icon: House },
    { kind: "practice", label: "Practice", icon: BookOpen },
    { kind: "link", label: "Credits", href: R.BILLING, icon: Wallet },
];

export const DASHBOARD_COPY = {
    skipLink: "Skip to content",
    mainNavLabel: "Main",
    primaryNavLabel: "Primary",
    practiceNavLabel: "Practice",
    loading: "Loading",
    credits: {
        title: "Credit balance",
        unavailable: "Credits unavailable",
        none: "0 credits left",
        remaining: (count: number) =>
            count === 1 ? "1 Credit left" : `${count} Credits left`,
    },
    userMenu: {
        label: "Account menu",
        logOut: "Log out",
        loggingOut: "Logging out…",
    },
    practice: {
        title: "Practice",
        description: "Choose a practice area",
    },
} as const;

export function isRouteActive(pathname: string, href: string) {
    const normalizedPath = pathname.replace(/\/+$/, "") || "/";
    const normalizedHref = href.replace(/\/+$/, "") || "/";

    if (normalizedHref === DASHBOARD_ROUTES.HOME) return normalizedPath === normalizedHref;
    return normalizedPath === normalizedHref || normalizedPath.startsWith(`${normalizedHref}/`);
}

export function isPracticeActive(pathname: string) {
    return PRACTICE_ITEMS.some((item) => isRouteActive(pathname, item.href));
}

export function pageMetadata(title: string): Metadata {
    return { title: { absolute: `${title} · BandUp` } };
}

export const FOCUS_ROUTE_PATTERNS: RegExp[] = [
  /^\/dashboard\/reading\/[^/]+\/test$/,
  /^\/dashboard\/listening\/attempts\/[^/]+$/,
];

export function isFocusRoute(pathname: string) {
  return FOCUS_ROUTE_PATTERNS.some((pattern) => pattern.test(pathname));
}
