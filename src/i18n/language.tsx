"use client";

import { english, type Translate } from "./format";
import { useMemo, createContext, useContext, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Direction } from "radix-ui";
import { Languages } from "lucide-react";
import { cn } from "@/lib/utils";
import fa from "./fa.json";

type Language = "en" | "fa";
const LanguageContext = createContext({ language: "en" as Language, toggle: () => {} });

export function LanguageProvider({ initial, children }: { initial: Language; children: ReactNode }) {
  const [language, setLanguage] = useState(initial);
  function toggle() {
    const next = language === "en" ? "fa" : "en";
    const root = document.documentElement;
    const applyLanguage = () => {
      document.cookie = "bandup-lang=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax";
      root.lang = next;
      root.dir = next === "fa" ? "rtl" : "ltr";
      setLanguage(next);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      applyLanguage();
      return;
    }

    if (!document.startViewTransition) {
      applyLanguage();
      document.body.animate?.([{ opacity: 0.65 }, { opacity: 1 }], {
        duration: 240,
        easing: "ease-out",
      });
      return;
    }

    // Snapshot the translated labels and mirrored layout together, without remounting forms.
    const transition = document.startViewTransition(() => flushSync(applyLanguage));
    void transition.ready.then(() => {
      const edge = next === "fa" ? "100%" : "0%";
      const radius = Math.hypot(window.innerWidth, window.innerHeight / 2);
      root.animate(
        [
          { clipPath: `circle(0px at ${edge} 50%)`, opacity: 0.65 },
          { clipPath: `circle(${radius}px at ${edge} 50%)`, opacity: 1 },
        ],
        {
          pseudoElement: "::view-transition-new(root)",
          duration: 560,
          easing: "cubic-bezier(0.4, 0, 0.15, 1)",
        },
      );
    }).catch(() => {
      // The browser may skip the snapshot when another transition starts.
    });
  }
  return (
    <LanguageContext.Provider value={{ language, toggle }}>
      <Direction.Provider dir={language === "fa" ? "rtl" : "ltr"}>
        {children}
      </Direction.Provider>
    </LanguageContext.Provider>
  );
}

const messages: Record<string, string> = fa;
const persian: Translate = (text, ...values) =>
  english(Object.hasOwn(messages, text) ? messages[text] : text, ...values);

export function useCopy<T>(create: (translate: Translate) => T) {
  const translate = useTranslate();
  return useMemo(() => create(translate), [create, translate]);
}

export function useTranslate() {
  return useContext(LanguageContext).language === "fa" ? persian : english;
}

export function usePersian() {
  return useContext(LanguageContext).language === "fa";
}

export function LanguageToggle({ variant = "default" }: { variant?: "default" | "wide" | "icon" }) {
  const { language, toggle } = useContext(LanguageContext);
  const isFa = language === "fa";
  const label = isFa ? "تغییر زبان به انگلیسی" : "Switch to Persian";
  return (
    <button type="button" onClick={toggle} title={label} aria-label={label}
      className={cn("inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-btn border border-border bg-card px-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring",
        variant === "wide" && "min-w-0 flex-1", variant === "icon" && "w-10")}>
      <Languages className={variant === "icon" ? "size-5" : "hidden size-4 sm:block"} aria-hidden />
      {variant !== "icon" && <span lang={isFa ? "en" : "fa"}>{isFa ? (variant === "wide" ? "English" : "EN") : "فارسی"}</span>}
    </button>
  );
}
