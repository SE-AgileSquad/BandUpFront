"use client";

import { useEffect, useState } from "react";

export function useElapsedSeconds(startIso: string | null, active: boolean) {
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!active) return;
        const id = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(id);
    }, [active]);

    if (!startIso) return 0;
    return Math.max(0, Math.floor((now - Date.parse(startIso)) / 1000));
}
