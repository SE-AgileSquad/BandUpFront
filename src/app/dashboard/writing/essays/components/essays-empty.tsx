"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { ImageSlot } from "@/components/shared/image-slot";
import { Button } from "@/components/ui/button";
import { useWritingCredits } from "@/hooks/use-writing-credits";
import { WRITING_PATHS } from "../../_shared/constants/writing";
import { createEssaysCopy } from "./essays";

export function EssaysEmpty() {
    const ESSAYS_COPY = useCopy(createEssaysCopy);
    const { data: credits } = useWritingCredits();
    const copy = ESSAYS_COPY.empty;

    return (
        <div className="rounded-card border border-border bg-card p-6">
            <div className="flex flex-col items-center gap-[18px] py-6 md:px-[140px]">
                <div className="relative size-[180px] md:size-[220px]">
                    <ImageSlot
                        src="/images/Writing/img_no_writing.png"
                        alt={copy.imageAlt}
                        sizes="(min-width: 768px) 220px, 180px"
                        className="rounded-frame"
                    />
                </div>
                <h2 className="text-center text-[25px] leading-[38px] font-semibold text-foreground md:text-[30px] md:leading-[45px]">
                    {copy.title}
                </h2>
                <p className="text-center text-[15px] leading-[23px] text-muted-foreground">
                    {copy.description(credits ?? null)}
                </p>
                <Button asChild variant="gradient" className="h-[50px] w-full">
                    <Link href={WRITING_PATHS.TOPICS}>{copy.cta}</Link>
                </Button>
            </div>
        </div>
    );
}
