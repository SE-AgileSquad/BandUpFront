"use client";

import { useEffect, useId, useRef } from "react";
import { EDITOR_COPY } from "../constants/editor";

type EssayTextareaProps = {
    value: string;
    onChange: (value: string) => void;
    readOnly: boolean;
    describedBy: string;
};

export function EssayTextarea({ value, onChange, readOnly, describedBy }: EssayTextareaProps) {
    const id = useId();
    const ref = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        const fit = () => {
            const element = ref.current;
            if (!element) return;
            element.style.height = "auto";
            element.style.height = `${element.scrollHeight}px`;
        };
        fit();
        window.addEventListener("resize", fit);
        return () => window.removeEventListener("resize", fit);
    }, [value]);

    return (
        <>
            <label htmlFor={id} className="sr-only">
                {EDITOR_COPY.textareaLabel}
            </label>
            <textarea
                id={id}
                ref={ref}
                value={value}
                readOnly={readOnly}
                placeholder={EDITOR_COPY.placeholder}
                aria-describedby={describedBy}
                onChange={(event) => onChange(event.target.value)}
                className="min-h-[240px] w-full resize-none overflow-hidden rounded-[22px] bg-primary-soft p-[21px] text-[16px] leading-[27px] text-foreground outline-none placeholder:text-muted-foreground read-only:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
            />
        </>
    );
}