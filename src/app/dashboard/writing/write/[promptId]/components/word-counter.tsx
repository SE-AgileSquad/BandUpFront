"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { EDITOR_COPY } from "../constants/editor";
import { counterState } from "../lib/counter-state";

const TONE = {
    ok: "text-muted-foreground",
    under: "text-warning-soft-foreground",
    over: "text-destructive",
} as const;

export function WordCounter({ id, count }: { id: string; count: number }) {
    const state = counterState(count);
    const message = EDITOR_COPY.counter[state](count);

    const [prevState, setPrevState] = useState(state);
    const [announcement, setAnnouncement] = useState("");

    if (state !== prevState) {
        setPrevState(state);
        setAnnouncement(message);
    }

    return (
        <>
            <p id={id} className={cn("-mt-1 flex items-center gap-2 rounded-[16px] border border-border bg-primary-soft px-3.5 py-2.5 text-[13px] leading-[20px]", TONE[state])}>
                <Info className="size-[17px] shrink-0 text-primary" aria-hidden="true" />
                <span>{message}</span>
            </p>
            <p aria-live="polite" className="sr-only">
                {announcement}
            </p>
        </>
    );
}
