"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePersian } from "@/i18n/language";

// A nested scrollport follows dir even when the browser keeps its viewport scrollbar on the right.
export function WorkspaceScroll({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const rtl = usePersian();

  useLayoutEffect(() => {
    if (!window.location.hash) ref.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div ref={ref} dir={rtl ? "rtl" : "ltr"} className="h-dvh overflow-x-hidden overflow-y-auto">
      {children}
    </div>
  );
}
