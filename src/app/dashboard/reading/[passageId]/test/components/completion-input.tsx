"use client";

import { useCopy } from "@/i18n/language";
import { useId } from "react";
import { createTestCopy } from "../constants/test";

type CompletionInputProps = {
    value: string;
    disabled: boolean;
    onChange: (value: string) => void;
    wordLimit?: { maxWords: number; maxNumbers: number } | null;
};

function countTokens(value: string) {
    const tokens = value.trim().split(/\s+/).filter(Boolean);
    const numbers = tokens.filter((token) => /^\d+(?:[.:/]\d+)*$/.test(token)).length;
    return { words: tokens.length - numbers, numbers };
}

export function CompletionInput({ value, disabled, onChange, wordLimit }: CompletionInputProps) {
    const TEST_COPY = useCopy(createTestCopy);
    const id = useId();
    const count = countTokens(value);
    const overLimit = Boolean(wordLimit && (count.words > wordLimit.maxWords || count.numbers > wordLimit.maxNumbers));

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-[14px] leading-[21px] font-medium">
                {TEST_COPY.completion.label}
            </label>
            <input dir="ltr" lang="en"
                id={id}
                type="text"
                value={value}
                maxLength={500}
                disabled={disabled}
                autoComplete="off"
                onChange={(event) => onChange(event.target.value)}
                onBlur={() => {
                    if (value !== value.trim()) onChange(value.trim());
                }}
                className="h-[52px] w-full rounded-field border border-field-border bg-field px-4 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-60"
            />
            {wordLimit && <p className={overLimit ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
                No more than {wordLimit.maxWords} {wordLimit.maxWords === 1 ? "word" : "words"} and/or {wordLimit.maxNumbers} {wordLimit.maxNumbers === 1 ? "number" : "numbers"}.{overLimit ? ` Current answer: ${count.words} words and ${count.numbers} numbers.` : ""}
            </p>}
        </div>
    );
}
