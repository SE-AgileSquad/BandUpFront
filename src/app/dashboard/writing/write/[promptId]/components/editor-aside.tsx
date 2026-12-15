"use client";

import { useTranslate } from "@/i18n/language";

import { useCopy } from "@/i18n/language";
import { Check, FileText, Sparkles, Star, Coins } from "lucide-react";
import { createEditorCopy } from "../constants/editor";

type EditorAsideProps = { remaining: number | null; creditsError: boolean };

export function EditorAside({ remaining, creditsError }: EditorAsideProps) {
    const t = useTranslate();
    const EDITOR_COPY = useCopy(createEditorCopy);
    const copy = EDITOR_COPY.aside;

    return (
        <aside className="flex flex-col gap-5 rounded-[26px] border border-border bg-card p-6 shadow-sm lg:sticky lg:top-9">
            <div className="flex items-center justify-between">
                <h2 className="text-[20px] leading-[26px] font-bold text-foreground">{copy.title}</h2>
                <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-primary" aria-hidden="true"><Sparkles className="size-[18px]" /></span>
            </div>

            <ul className="flex flex-col gap-4" aria-label={t("Essay checklist")}>
                <li className="flex items-start gap-3 text-[14px] leading-[21px] text-foreground">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"><FileText className="size-[18px]" aria-hidden="true" /></span>
                    <span>{t("Write a clear opinion and support it with reasons.")}</span>
                </li>
                <li className="flex items-start gap-3 text-[14px] leading-[21px] text-foreground">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"><Check className="size-[20px]" aria-hidden="true" /></span>
                    <span>{t("Use a variety of vocabulary and grammar structures.")}</span>
                </li>
                <li className="flex items-start gap-3 text-[14px] leading-[21px] text-foreground">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary"><Star className="size-[18px]" aria-hidden="true" /></span>
                    <span>{t("Aim for a cohesive and well-organized essay.")}</span>
                </li>
            </ul>

            <p className="text-[12px] leading-[18px] text-muted-foreground">{copy.body}</p>

            <div className="border-t border-border pt-4">
                {remaining !== null ? (
                    <span className="inline-flex h-9 items-center gap-2 self-start rounded-pill border border-border px-[14px] text-[14px] leading-[21px] font-medium text-foreground">
                        <Coins className="size-[18px] text-warning-soft-foreground" aria-hidden="true" />
                        {copy.credits(remaining)}
                    </span>
                ) : creditsError ? (
                    <span className="inline-flex h-9 items-center self-start rounded-pill border border-border px-[14px] text-[14px] leading-[21px] font-medium text-muted-foreground">
                        {copy.unavailable}
                    </span>
                ) : (
                    <div aria-hidden className="h-9 w-24 animate-pulse rounded-pill bg-muted" />
                )}

                <p className="mt-2 text-[12px] leading-[18px] text-muted-foreground">{copy.caption}</p>
            </div>
        </aside>
    );
}
