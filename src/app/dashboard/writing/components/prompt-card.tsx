import Link from "next/link";
import { Button } from "@/components/ui/button";
import { WRITING_PATHS } from "../_shared/constants/writing";

import { WRITING_COPY } from "../constants/writing";
import { PromptSummary } from "../_shared/types";

export function PromptCard({ prompt }: { prompt: PromptSummary }) {
  return (
    <article className="flex flex-col items-start gap-[14px] rounded-card border border-border bg-card p-6">
      <span className="inline-flex h-[23px] shrink-0 items-center whitespace-nowrap rounded-pill bg-primary-soft px-[10px] py-1 text-[12px] leading-[15px] font-semibold text-primary">
        {WRITING_COPY.pill}
      </span>
      <h2 className="text-[18px] leading-[22px] font-bold text-foreground">
        {prompt.title}
      </h2>
      <p className="text-[14px] leading-[21px] text-muted-foreground">
        {prompt.promptText}
      </p>
      <Button asChild variant="gradient">
        <Link href={WRITING_PATHS.editor(prompt.id)}>{WRITING_COPY.action}</Link>
      </Button>
    </article>
  );
}