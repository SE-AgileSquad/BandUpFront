"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSubmissionsQuery } from "../../_shared/api/writing.queries";
import { Decorations } from "../../_shared/components/decorations";
import { WRITING_PATHS } from "../../_shared/constants/writing";
import { ESSAYS_COPY } from "./essays";
import { EssayCard } from "./essay-row";
import { EssaysEmpty } from "./essays-empty";
import { EssaysSkeleton } from "./essays-skeleton";

export function EssaysView() {
    const { data, isPending, isError, refetch } = useSubmissionsQuery();
    const showDecor = !isPending && !isError && data.length > 0;

    return (
        <div className="relative flex flex-1 flex-col lg:-mx-10 lg:-my-9 lg:px-10 lg:py-9">
            {showDecor && <Decorations variant="books" />}

            <div className="relative z-10 flex flex-col gap-[14px] lg:gap-5">
                <div className="flex items-center gap-3">
                    <Link
                        href={WRITING_PATHS.HOME}
                        aria-label="Back to Writing options"
                        className="grid size-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    >
                        <ArrowLeft aria-hidden className="size-5" />
                    </Link>
                    <h1 className="text-page-title text-foreground">{ESSAYS_COPY.title}</h1>
                </div>
                <p className="text-[15px] leading-[18px] text-muted-foreground">
                    {ESSAYS_COPY.subtitle}
                </p>

                {isPending ? (
                    <EssaysSkeleton />
                ) : isError ? (
                    <div className="flex flex-col items-start gap-3 rounded-card border border-border bg-card p-6">
                        <h2 className="text-[18px] leading-[22px] font-bold">
                            {ESSAYS_COPY.error.title}
                        </h2>
                        <p className="text-[14px] leading-[21px] text-muted-foreground">
                            {ESSAYS_COPY.error.text}
                        </p>
                        <Button type="button" variant="brand-outline" onClick={() => void refetch()}>
                            {ESSAYS_COPY.error.retry}
                        </Button>
                    </div>
                ) : data.length === 0 ? (
                    <EssaysEmpty />
                ) : (
                    <div>
                        <ul aria-label={ESSAYS_COPY.listLabel} className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {data.map((item) => (
                                <EssayCard key={item.submissionId} item={item} />
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}
