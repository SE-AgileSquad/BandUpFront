"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { WRITING_PATHS } from "@/app/dashboard/writing/_shared/constants/writing";
import { createEditorCopy } from "../constants/editor";
import { Notice } from "./notice";

export function UncertainView({ promptTitle }: { promptTitle: string }) {
    const EDITOR_COPY = useCopy(createEditorCopy);
    const copy = EDITOR_COPY.uncertain;

    return (
        <div className="flex flex-col gap-4 lg:gap-5">
            <h1 className="text-page-title text-foreground">{copy.title}</h1>
            <p className="text-[15px] leading-[18px] text-muted-foreground">{promptTitle}</p>

            <div className="rounded-card border border-border bg-card p-6 md:p-8">
                <div className="mx-auto flex max-w-[560px] flex-col items-center gap-4 text-center">
                    <span className="inline-flex h-[23px] items-center whitespace-nowrap rounded-pill bg-warning-soft px-[10px] py-1 text-[12px] leading-[15px] font-semibold text-warning-soft-foreground">
                        {copy.pill}
                    </span>
                    <div aria-live="polite" className="flex flex-col items-center gap-4">
                        <h2 className="text-[28px] leading-[34px] font-semibold text-foreground">
                            {copy.heading}
                        </h2>
                        <p className="text-[15px] leading-[23px] text-muted-foreground">{copy.body}</p>
                    </div>
                    <Notice
                        tone="warning"
                        className="w-full text-start"
                        title={
                            <Link
                                href={WRITING_PATHS.ESSAYS}
                                className="rounded-sm underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-primary"
                            >
                                {copy.noticeTitle}
                            </Link>
                        }
                    >
                        {copy.noticeBody}
                    </Notice>
                </div>
            </div>
        </div>
    );
}