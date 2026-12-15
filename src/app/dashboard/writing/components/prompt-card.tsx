"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { NotebookPen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WRITING_PATHS } from "../_shared/constants/writing";
import { createWritingCopy } from "../constants/writing";
import type { PromptSummary } from "../_shared/types";

export function PromptCard({ prompt }: { prompt: PromptSummary }) {
    const WRITING_COPY = useCopy(createWritingCopy);
  return (
    <article className="group relative isolate flex h-full flex-col items-start gap-[14px] overflow-hidden rounded-card border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <span aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] motion-reduce:hidden">
        <span className="absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-violet-500/45 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:animate-shine group-focus-within:opacity-100 group-focus-within:animate-shine dark:via-white/15" />
      </span>

      <div className="relative z-10 flex w-full items-center justify-between gap-3">
        <div className="grid size-16 place-items-center rounded-2xl border border-primary/10 bg-linear-to-br from-primary-soft to-primary/5 text-primary transition-transform duration-200 group-hover:scale-105">
          <NotebookPen aria-hidden className="size-8" strokeWidth={1.7} />
        </div>
        <span className="inline-flex h-[26px] shrink-0 items-center whitespace-nowrap rounded-pill bg-primary-soft px-3 text-[12px] leading-[15px] font-semibold text-primary">
          {WRITING_COPY.pill}
        </span>
      </div>

      <h2 dir="ltr" lang="en" className="relative z-10 text-[18px] leading-[24px] font-bold text-foreground">
        {prompt.title}
      </h2>
      <p dir="ltr" lang="en" className="relative z-10 flex-1 text-[14px] leading-[22px] text-muted-foreground">
        {prompt.promptText}
      </p>
      <div className="relative z-10 pt-1">
        <Button asChild variant="gradient">
          <Link href={WRITING_PATHS.editor(prompt.id)}>{WRITING_COPY.action}</Link>
        </Button>
      </div>
    </article>
  );
}
