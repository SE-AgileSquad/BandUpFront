import { cn } from "@/lib/utils";
import { STATUS_COPY } from "../constants/status";

export function StatusSteps({ current }: { current: "queued" | "reviewing" }) {
    const currentIndex = current === "queued" ? 1 : 2;

    return (
        <ol
            aria-label={STATUS_COPY.stepsLabel}
            className="flex flex-wrap items-center justify-center gap-2 text-[14px] leading-[21px] font-medium"
        >
            {STATUS_COPY.steps.map((label, index) => {
                const done = index < currentIndex;
                const active = index === currentIndex;
                const last = index === STATUS_COPY.steps.length - 1;

                return (
                    <li key={label} className="flex items-center gap-2">
                        <span
                            aria-current={active ? "step" : undefined}
                            className={cn(
                                done && "text-success",
                                active && "rounded-pill bg-primary-soft px-3 py-1 text-primary",
                                !done && !active && "text-muted-foreground",
                            )}
                        >
                            {label}
                            {done && (
                                <>
                                    <span aria-hidden> ✓</span>
                                    <span className="sr-only"> {STATUS_COPY.doneLabel}</span>
                                </>
                            )}
                        </span>
                        {!last && (
                            <span aria-hidden className="text-muted-foreground">
                                →
                            </span>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}