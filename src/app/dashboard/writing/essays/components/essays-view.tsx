"use client";

import { Button } from "@/components/ui/button";
import { useSubmissionsQuery } from "../../_shared/api/writing.queries";
import { Decorations } from "../../_shared/components/decorations";
import { ESSAYS_COPY } from "./essays";
import { EssayRow } from "./essay-row";
import { EssaysEmpty } from "./essays-empty";
import { EssaysSkeleton } from "./essays-skeleton";

export function EssaysView() {
    const { data, isPending, isError, refetch } = useSubmissionsQuery();
    const showDecor = !isPending && !isError && data.length > 0;

    return (
        <div className="relative flex flex-1 flex-col lg:-mx-10 lg:-my-9 lg:px-10 lg:py-9">
            {showDecor && <Decorations variant="books" />}

            <div className="relative z-10 flex flex-col gap-[14px] lg:gap-5">
                <h1 className="text-page-title text-foreground">{ESSAYS_COPY.title}</h1>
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
                    <div className="rounded-card border border-border bg-card p-2">
                        <ul aria-label={ESSAYS_COPY.listLabel} className="flex flex-col">
                            {data.map((item) => (
                                <EssayRow key={item.submissionId} item={item} />
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}