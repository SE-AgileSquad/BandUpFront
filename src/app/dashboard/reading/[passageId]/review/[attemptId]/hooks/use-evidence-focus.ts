"use client";

import { useCallback, useEffect, useState } from "react";

type FocusState = { id: string | null; tick: number };

export function useEvidenceFocus() {
    const [state, setState] = useState<FocusState>({ id: null, tick: 0 });

    useEffect(() => {
        if (!state.id) return;
        const target = document.querySelector("[data-evidence-target]");
        if (!target) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }, [state]);

    const show = useCallback(
        (id: string) => setState((previous) => ({ id, tick: previous.tick + 1 })),
        [],
    );

    return { activeId: state.id, focusTick: state.tick, show };
}
