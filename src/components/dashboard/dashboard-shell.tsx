"use client";

import { WorkspaceScroll } from "@/components/layout/workspace-scroll";
import { useTranslate } from "@/i18n/language";

import { usePathname } from "next/navigation";
import { DASHBOARD_COPY, isFocusRoute } from "@/constants/dashboard-nav";
import { MobileBottomNav } from "./mobile-bottom-nav";
import { MobileTopBar } from "./mobile-top-bar";
import { Sidebar } from "./sidebar";
import { DashboardWaves } from "./dashboard-waves";

export function DashboardShell({ children }: { children: React.ReactNode }) {
    const t = useTranslate();
    const pathname = usePathname();

    if (isFocusRoute(pathname)) return <>{children}</>;

    return (
        <WorkspaceScroll>
          <div className="relative isolate min-h-dvh bg-background lg:flex">
              <DashboardWaves pathname={pathname} />
              <a
                  href="#main-content"
                  className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-btn focus:bg-card focus:px-4 focus:py-2 focus:text-[15px] focus:font-semibold focus:text-primary focus:ring-2 focus:ring-ring focus:outline-none"
              >
                  {t(DASHBOARD_COPY.skipLink)}
              </a>
              <div className="relative z-10 flex min-w-0 flex-1 flex-col lg:min-h-dvh lg:flex-row">
                  <Sidebar />
                  <div className="flex min-w-0 flex-1 flex-col">
                      <MobileTopBar />
                      <main
                          id="main-content"
                          tabIndex={-1}
                          className="flex min-w-0 flex-1 flex-col px-4 py-5 pb-[calc(68px+24px+env(safe-area-inset-bottom))] outline-none lg:px-10 lg:py-9"
                      >
                          <div className="flex min-w-0 flex-1 flex-col gap-5">
                              {children}
                          </div>
                      </main>
                  </div>
              </div>
              <MobileBottomNav />
          </div>
        </WorkspaceScroll>
    );
}
