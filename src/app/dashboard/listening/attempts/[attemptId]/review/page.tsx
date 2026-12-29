import { PageTitle } from "@/components/dashboard/page-title";
import { DASHBOARD_PAGE_TITLES, pageMetadata } from "@/constants/dashboard-nav";
import { ListeningReviewView } from "../../../components/listening-review-view";

export const metadata = pageMetadata(`${DASHBOARD_PAGE_TITLES.listening} review`);

export default async function ListeningReviewPage({
    params,
}: {
    params: Promise<{ attemptId: string }>;
}) {
    const { attemptId } = await params;
    return (
        <>
            <PageTitle title={`${DASHBOARD_PAGE_TITLES.listening} review`} />
            <ListeningReviewView attemptId={attemptId} />
        </>
    );
}
