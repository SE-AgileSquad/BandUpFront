"use client";

import { useCopy } from "@/i18n/language";
import { cn } from "@/lib/utils";
import { createStatusCopy } from "../constants/status";

export function StatusSteps({ current }: { current: "queued" | "reviewing" }) {
    const STATUS_COPY = useCopy(createStatusCopy);
    const currentIndex = current === "queued" ? 1 : 2;
    const progress = (currentIndex / (STATUS_COPY.steps.length - 1)) * 100;

    return (
        <div className="relative w-full max-w-[560px]">
            <div aria-hidden className="pointer-events-none absolute inset-x-[12.5%] top-4 h-0.5 rounded-full bg-border">
                <span
                    className="block h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>
            <ol aria-label={STATUS_COPY.stepsLabel} className="relative grid grid-cols-4">
                {STATUS_COPY.steps.map((label, index) => {
                    const done = index < currentIndex;
                    const active = index === currentIndex;

                    return (
                        <li
                            key={label}
                            aria-current={active ? "step" : undefined}
                            className="relative z-10 flex min-w-0 flex-col items-center gap-2 text-center"
                        >
                            <span
                                aria-hidden
                                className={cn(
                                    "flex size-8 items-center justify-center rounded-full border-2 bg-card text-xs font-semibold transition-colors",
                                    done && "border-primary bg-primary text-primary-foreground",
                                    active && "border-primary bg-primary-soft text-primary ring-4 ring-primary/10",
                                    !done && !active && "border-border text-muted-foreground",
                                )}
                            >
                                {done ? (
                                    <svg viewBox="0 0 16 16" fill="none" className="size-4" focusable="false">
                                        <path d="m3.5 8.25 3 3 6-6.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                ) : (
                                    index + 1
                                )}
                            </span>
                            <span
                                className={cn(
                                    "max-w-full text-[11px] leading-4 sm:text-[13px] sm:leading-5",
                                    done && "font-medium text-foreground",
                                    active && "font-semibold text-primary",
                                    !done && !active && "text-muted-foreground",
                                )}
                            >
                                {label}
                                {done && <span className="sr-only"> {STATUS_COPY.doneLabel}</span>}
                            </span>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
