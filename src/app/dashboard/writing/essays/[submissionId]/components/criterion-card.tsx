import type { CriterionFeedback } from "@/app/dashboard/writing/_shared/types";
import { FEEDBACK_COPY } from "../constants/feedback";

type CriterionCardProps = { name: string; feedback: CriterionFeedback };

export function CriterionCard({ name, feedback }: CriterionCardProps) {
    const strength = feedback.strengths[0];
    const improve = feedback.areasForImprovement[0];
    const width = Math.min(100, Math.max(0, (feedback.score / 9) * 100));

    return (
        <article className="flex flex-col gap-2 rounded-card border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] leading-[24px] font-bold text-foreground">{name}</h2>
                <p className="text-[16px] leading-[24px] font-bold text-primary tabular-nums">
                    {feedback.score.toFixed(1)}
                </p>
            </div>
            <div
                role="progressbar"
                aria-label={name}
                aria-valuemin={0}
                aria-valuemax={9}
                aria-valuenow={feedback.score}
                className="h-2 overflow-hidden rounded-pill bg-primary-soft"
            >
                <div className="h-full rounded-pill bg-primary" style={{ width: `${width}%` }} />
            </div>
            {strength && (
                <p className="text-[13px] leading-[20px] text-success">
                    {FEEDBACK_COPY.strength} {strength}
                </p>
            )}
            {improve && (
                <p className="-mt-1 text-[13px] leading-[20px] text-muted-foreground">
                    {FEEDBACK_COPY.improve} {improve}
                </p>
            )}
        </article>
    );
}