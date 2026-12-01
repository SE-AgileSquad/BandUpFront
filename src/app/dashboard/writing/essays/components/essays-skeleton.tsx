import { ESSAYS_COPY } from "./essays";

export function EssaysSkeleton() {
    return (
        <div
            role="status"
            aria-busy="true"
            className="flex flex-col rounded-card border border-border bg-card p-2"
        >
            <span className="sr-only">{ESSAYS_COPY.loading}</span>
            {Array.from({ length: 4 }, (_, index) => (
                <div key={index} aria-hidden className="flex items-center gap-3 p-4">
                    <div className="flex flex-1 flex-col gap-1.5">
                        <div className="h-[18px] w-1/2 animate-pulse rounded-pill bg-muted" />
                        <div className="h-[15px] w-16 animate-pulse rounded-pill bg-muted" />
                    </div>
                    <div className="h-[23px] w-28 animate-pulse rounded-pill bg-muted" />
                </div>
            ))}
        </div>
    );
}