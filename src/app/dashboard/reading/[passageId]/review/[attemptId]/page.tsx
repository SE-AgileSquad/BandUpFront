import type { Metadata } from "next";
import { ReviewView } from "./components/review-view";
import { REVIEW_COPY } from "./constants/review";

export const metadata: Metadata = {
    title: { absolute: REVIEW_COPY.metadata },
};

export default async function ReadingReviewPage({
    params,
}: {
    params: Promise<{ passageId: string; attemptId: string }>;
}) {
    const { attemptId } = await params;
    return <ReviewView attemptId={attemptId} />;
}