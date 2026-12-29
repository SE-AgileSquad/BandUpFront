"use client";

import { WorkspaceScroll } from "@/components/layout/workspace-scroll";
import { useTranslate } from "@/i18n/language";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Headphones, CreditCard, Activity, ArrowLeft, BookOpen, FileText, History, House, Languages, Layers, Menu, PenLine, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { authKeys, fetchMe } from "@/lib/auth-api";
import { canAccessAdmin, roleLabel } from "@/lib/admin-access";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { LanguageToggle } from "@/i18n/language";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ErrorScreen } from "@/components/layout/error-screen";
import { Pending, QueryError } from "./ui";

const navigation = [
  { title: "Workspace", items: [
    { href: "/admin", label: "Home", Icon: House },
    { href: "/admin/activity", label: "Activity", Icon: History },
    { href: "/admin/monitoring", label: "Monitoring", Icon: Activity },
  ] },
  { title: "Reading", items: [
    { href: "/admin/passages", label: "Passages", Icon: BookOpen },
    { href: "/admin/lessons", label: "Lessons", Icon: FileText },
    { href: "/admin/vocabulary", label: "Vocabulary", Icon: Layers },
    { href: "/admin/paraphrase", label: "Paraphrase exercises", Icon: Languages },
  ] },
  { title: "Listening", items: [{ href: "/admin/listening", label: "Recordings", Icon: Headphones }] },
  { title: "Writing", items: [{ href: "/admin/prompts", label: "Writing Prompts", Icon: PenLine }] },
  { title: "Accounts", items: [{ href: "/admin/users", label: "Users", Icon: Users }, { href: "/admin/billing", label: "Billing", Icon: CreditCard }], superAdmin: true },
];

export function AdminGate({ children }: { children: React.ReactNode }) {
  const t = useTranslate();
  const pathname = usePathname();
  const router = useRouter();
  const session = useQuery({
    queryKey: authKeys.me,
    queryFn: fetchMe,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    retry: false,
  });
  const signedOut = session.isSuccess && session.isFetchedAfterMount && !session.data;

  useEffect(() => {
    if (!signedOut) return;
    const next = pathname + window.location.search;
    router.replace(`${ROUTES.LOGIN}?next=${encodeURIComponent(next)}`);
  }, [signedOut, pathname, router]);

  const usersOnly = /^\/admin\/(?:users|billing)(?:\/|$)/.test(pathname);
  let state: React.ReactNode;
  if (session.isError) state = <QueryError error={session.error} retry={() => void session.refetch()} />;
  else if (!session.isFetchedAfterMount || signedOut) state = <Pending label="Checking your access…" />;
  else if (canAccessAdmin(session.data?.role, usersOnly)) return children;
  else {
    const admin = canAccessAdmin(session.data?.role);
    return <main><ErrorScreen
      code="403"
      title="You don't have access to this page"
      description={admin ? "Only a Super Admin can manage accounts." : undefined}
      action={{ href: admin ? ROUTES.ADMIN : ROUTES.DASHBOARD, label: admin ? "Back to admin home" : t("Back to dashboard") }}
    /></main>;
  }

  return <main className="mx-auto mt-16 max-w-lg px-5">{state}</main>;
}

function AdminNavigation({ role, close }: { role?: string; close?: () => void }) {
  const t = useTranslate();
  const pathname = usePathname().replace(/\/$/, "");
  return (
    <nav aria-label={t("Admin navigation")} className="grid gap-4">
      {navigation.filter((group) => !group.superAdmin || canAccessAdmin(role, true)).map(({ title, items }) => <section key={title} aria-label={t(title)} className="grid gap-0.5">
        <h2 className="px-3 pb-1 text-xs font-semibold text-muted-foreground">{t(title)}</h2>
        {items.map(({ href, label, Icon }) => {
          const active = href === pathname || (href !== "/admin" && pathname.startsWith(`${href}/`));
          return <Link key={href} href={href} onClick={close} aria-current={active ? "page" : undefined}
            className={cn("flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "bg-primary-soft text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
            <Icon className="size-4 shrink-0" aria-hidden />{t(label)}
          </Link>;
        })}
      </section>)}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const t = useTranslate();
  const { user } = useAuth();
  const { resolvedTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const back = <Button asChild variant="ghost" className="justify-start text-muted-foreground"><Link href={ROUTES.DASHBOARD}><ArrowLeft aria-hidden /> {t("Back to dashboard")}</Link></Button>;
  return (
    <WorkspaceScroll>
      <div className="min-h-dvh lg:grid lg:grid-cols-[244px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)]">
        <a href="#admin-main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:rounded-md focus:bg-card focus:p-3">{t("Skip to content")}</a>
        <aside className="sticky top-0 hidden h-dvh min-w-0 flex-col gap-6 overflow-x-hidden overflow-y-auto border-e bg-card p-5 lg:flex">
          <div className="grid justify-items-start gap-2 px-1"><Logo /><p className="text-xs font-medium text-muted-foreground">{t("Admin workspace")}</p></div>
          <AdminNavigation role={user?.role} />
          <div className="mt-auto grid min-w-0 grid-cols-1 gap-2">
            {back}
            <div className="flex items-center gap-2">
              <LanguageToggle variant="wide" />
              <ThemeToggle className="size-10" />
            </div>
            <div className="flex min-w-0 rounded-xl bg-primary-soft p-1">
              <UserMenu variant="sidebar" />
            </div>
          </div>
        </aside>
        <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b bg-card px-4 py-2 lg:hidden">
          <Logo />
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild><Button variant="outline" size="icon" aria-label={t("Open admin navigation")}><Menu aria-hidden /></Button></SheetTrigger>
              <SheetContent className="gap-4 overflow-y-auto bg-card p-5">
                <SheetHeader className="p-0"><SheetTitle>{t("Admin workspace")}</SheetTitle><SheetDescription>{user && `${user.displayName} · ${roleLabel(user.role)}`}</SheetDescription></SheetHeader>
                <AdminNavigation role={user?.role} close={() => setOpen(false)} />
                {back}
                <UserMenu variant="sidebar" />
              </SheetContent>
            </Sheet>
          </div>
        </header>
        <main id="admin-main" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-7xl space-y-6 px-4 py-6 sm:px-7 lg:px-10 lg:py-10">{children}</main>
        <Toaster theme={resolvedTheme === "dark" ? "dark" : "light"} position="bottom-right" richColors />
      </div>
    </WorkspaceScroll>
  );
}
