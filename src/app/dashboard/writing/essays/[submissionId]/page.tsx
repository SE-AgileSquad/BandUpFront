import type { Metadata } from "next";
import { Suspense } from "react";
import { EssayPage } from "./components/essay-page";
import { EssaySkeleton } from "./components/essay-skeleton";
import { STATUS_COPY } from "./constants/status";

export const metadata: Metadata = {
    title: { absolute: STATUS_COPY.metadata },
};

export default async function WritingEssayPage({
    params,
}: {
    params: Promise<{ submissionId: string }>;
}) {
    const { submissionId } = await params;

    return (
        <Suspense fallback={<EssaySkeleton />}>
            <EssayPage submissionId={submissionId} />
        </Suspense>
    );
}