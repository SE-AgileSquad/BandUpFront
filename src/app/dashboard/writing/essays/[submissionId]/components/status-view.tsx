"use client";

import { useCopy } from "@/i18n/language";
import Link from "next/link";
import { WRITING_PATHS } from "@/app/dashboard/writing/_shared/constants/writing";
import { Button } from "@/components/ui/button";
import { useWritingCredits } from "@/hooks/use-writing-credits";
import { createStatusCopy } from "../constants/status";
import { formatElapsed } from "../lib/format-elapsed";
import { StatusCard } from "./status-card";
import { StatusSteps } from "./status-steps";

type StatusViewProps = {
    stage: "queued" | "slow" | "reviewing";
    elapsedSeconds: number;
};

export function StatusView({ stage, elapsedSeconds }: StatusViewProps) {
    const STATUS_COPY = useCopy(createStatusCopy);
    const { data: credits } = useWritingCredits();
    const copy = STATUS_COPY[stage];
    const pill =
        stage === "slow"
            ? STATUS_COPY.slow.pill(formatElapsed(elapsedSeconds))
            : STATUS_COPY[stage].pill;

    return (
        <StatusCard
            tone={stage === "slow" ? "warning" : "primary"}
            pill={pill}
            heading={copy.heading}
            body={copy.body}
        >
            <StatusSteps current={stage === "reviewing" ? "reviewing" : "queued"} />
            {credits && (
                <p className="text-[14px] leading-[21px] font-medium text-foreground">
                    {STATUS_COPY.creditsRemaining(credits)}
                </p>
            )}
            <Button asChild variant="brand-outline" className="w-full md:w-auto">
                <Link href={WRITING_PATHS.ESSAYS}>{STATUS_COPY.back}</Link>
            </Button>
        </StatusCard>
    );
}
