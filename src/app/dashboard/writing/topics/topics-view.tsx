"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePromptsQuery } from "../_shared/api/writing.queries";
import { Decorations } from "../_shared/components/decorations";
import { WRITING_PATHS } from "../_shared/constants/writing";
import { WRITING_COPY } from "../constants/writing";
import { PromptCard } from "../components/prompt-card";
import { PromptSkeleton } from "../components/prompt-skeleton";

export function TopicsView() {
    const { data, isPending, isError, refetch } = usePromptsQuery();

    return (
        <div className="relative flex flex-1 flex-col lg:-mx-10 lg:-my-9 lg:px-10 lg:py-9">
            <Decorations variant="pencil" />
            <div className="relative z-10 flex flex-col gap-[14px] lg:gap-5">
                <div className="flex items-center gap-3">
                    <Link
                        href={WRITING_PATHS.HOME}
                        aria-label="Back to Writing options"
                        className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <ArrowLeft aria-hidden className="size-5" />
                    </Link>
                    <h1 className="text-page-title text-foreground">Writing Topics</h1>
                </div>
                <p className="text-[15px] leading-[22px] text-muted-foreground">
                    Choose a Task 2 prompt. Each feedback check uses 1 credit.
                </p>

                {isPending ? (
                    <PromptSkeleton />
                ) : isError ? (
                    <div className="flex flex-col items-start gap-3 rounded-card border border-border bg-card p-6">
                        <h2 className="text-[18px] leading-[22px] font-bold">
                            {WRITING_COPY.error.title}
                        </h2>
                        <p className="text-[14px] leading-[21px] text-muted-foreground">
                            {WRITING_COPY.error.text}
                        </p>
                        <Button type="button" variant="brand-outline" onClick={() => void refetch()}>
                            {WRITING_COPY.error.retry}
                        </Button>
                    </div>
                ) : data.length === 0 ? (
                    <p className="text-[14px] leading-[21px] text-muted-foreground">
                        {WRITING_COPY.empty}
                    </p>
                ) : (
                    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {data.map((prompt) => (
                            <PromptCard key={prompt.id} prompt={prompt} />
                        ))}
                    </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] leading-[21px] text-muted-foreground">
                        {WRITING_COPY.footer.prompt}
                    </span>
                    <Link
                        href={WRITING_PATHS.ESSAYS}
                        className="rounded-sm text-[14px] leading-[21px] font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        {WRITING_COPY.footer.link}
                    </Link>
                </div>
            </div>
        </div>
    );
}
