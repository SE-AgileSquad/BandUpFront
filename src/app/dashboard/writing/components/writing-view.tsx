"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ImageSlot } from "@/components/shared/image-slot";
import { WRITING_PATHS } from "../_shared/constants/writing";
import { createWritingCopy } from "../constants/writing";

export function WritingView() {
    const WRITING_COPY = useCopy(createWritingCopy);
    const OPTIONS = [
        { ...WRITING_COPY.options.essays, href: WRITING_PATHS.ESSAYS },
        { ...WRITING_COPY.options.topics, href: WRITING_PATHS.TOPICS },
    ];
    return (
        <div className="flex flex-1 flex-col gap-5 lg:-mx-10 lg:-my-9 lg:px-10 lg:py-9">
            <header className="flex flex-col gap-2">
                <h1 className="text-page-title text-foreground">{WRITING_COPY.title}</h1>
                <p className="text-[15px] leading-[22px] text-muted-foreground">
                    {WRITING_COPY.subtitle}
                </p>
            </header>

            <div className="grid grid-cols-1 gap-14 pt-12 md:grid-cols-2 md:gap-16 md:px-4 lg:gap-20 lg:px-8">
                {OPTIONS.map((option) => (
                    <Link
                        key={option.title}
                        href={option.href}
                        className="group relative isolate flex min-h-[410px] flex-col items-center rounded-card border-2 border-border bg-card px-6 pb-7 pt-0 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary hover:shadow-xl hover:shadow-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:min-h-[450px] md:px-10 md:pb-9"
                    >
                        <span aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] motion-reduce:hidden">
                            <span className="absolute inset-y-0 -left-1/3 w-1/3 bg-linear-to-r from-transparent via-violet-500/55 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-hover:animate-shine group-focus-visible:opacity-100 group-focus-visible:animate-shine dark:via-white/15" />
                        </span>
                        <div className="relative z-10 -mt-12 mb-3 h-[205px] w-full max-w-[350px] md:-mt-16 md:mb-4 md:h-[235px]">
                            <ImageSlot
                                src={option.image}
                                alt={option.imageAlt}
                                sizes="(min-width: 768px) 350px, 300px"
                                className="scale-[1.1] grayscale transition duration-300 group-hover:scale-[1.18] group-hover:grayscale-0 group-hover:opacity-100 group-focus-visible:scale-[1.18] group-focus-visible:grayscale-0 group-focus-visible:opacity-100"
                            />
                        </div>
                        <h2 className="relative z-10 text-[25px] leading-[34px] font-bold text-foreground/65 transition-colors group-hover:text-foreground group-focus-visible:text-foreground md:text-[28px]">
                            {option.title}
                        </h2>
                        <p className="relative z-10 mt-3 max-w-[340px] text-[16px] leading-7 text-muted-foreground">
                            {option.description}
                        </p>
                        <span className="relative z-10 mt-auto inline-flex min-h-[54px] w-full max-w-[290px] items-center justify-center gap-2 rounded-full bg-muted px-6 text-[16px] font-semibold text-muted-foreground transition-all group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/25 group-focus-visible:bg-primary group-focus-visible:text-primary-foreground md:mt-7">
                            {option.action}
                            <ArrowRight aria-hidden className="size-5" />
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    );
}
