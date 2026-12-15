"use client";

import { english, type Translate } from "./format";
import { useMemo, createContext, useContext, useState, type ReactNode } from "react";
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
    document.cookie = "bandup-lang=" + next + "; Path=/; Max-Age=31536000; SameSite=Lax";
    document.documentElement.lang = next;
    document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
    setLanguage(next);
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
